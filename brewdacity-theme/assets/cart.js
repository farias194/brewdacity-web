(() => {
  'use strict';

  const body = document.body;
  const drawer = document.querySelector('[data-cart-drawer]');
  const panel = drawer ? drawer.querySelector('.cart-drawer__panel') : null;
  const status = document.getElementById('CartStatus');
  const onCartPage = body.classList.contains('template-cart');

  const shopRoot =
    (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  const base = shopRoot.endsWith('/') ? shopRoot : `${shopRoot}/`;

  const messages = {
    updated: body.dataset.cartUpdated || '',
    error: body.dataset.cartError || 'The cart could not be updated.',
    noteSaved: body.dataset.cartNoteSaved || '',
  };

  let lastFocused = null;
  let cartBusy = false;

  const setStatus = (message) => {
    if (status && message) status.textContent = message;
  };

  const updateCount = (count) => {
    document.querySelectorAll('[data-cart-count]').forEach((element) => {
      element.textContent = count;
    });
    document.querySelectorAll('[data-cart-open]').forEach((element) => {
      const template = element.getAttribute('data-cart-aria-template');
      if (template) element.setAttribute('aria-label', template.replace('[[count]]', count));
    });
  };

  const getCart = async () => {
    const response = await fetch(`${base}cart.js`, {
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
    });
    if (!response.ok) throw new Error('Cart request failed');
    return response.json();
  };

  const openDrawer = (trigger) => {
    if (!drawer) return;
    lastFocused = trigger || document.activeElement;
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open');
    body.classList.add('cart-open');

    const closeButton = drawer.querySelector('[data-cart-close]');
    if (closeButton) {
      window.requestAnimationFrame(() => closeButton.focus());
    }
  };

  const closeDrawer = () => {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    body.classList.remove('cart-open');
    if (lastFocused && document.contains(lastFocused)) {
      lastFocused.focus();
    }
  };

  const refreshCart = async (focusLine) => {
    const sectionRequest = drawer
      ? fetch(`${base}?section_id=cart-drawer`, {
          headers: { Accept: 'text/html' },
          credentials: 'same-origin',
        })
          .then((response) => (response.ok ? response.text() : ''))
          .catch(() => '')
      : Promise.resolve('');

    const [cartData, sectionHtml] = await Promise.all([getCart(), sectionRequest]);
    updateCount(cartData.item_count);

    if (drawer && sectionHtml) {
      const parsed = new DOMParser().parseFromString(sectionHtml, 'text/html');
      const nextContents = parsed.querySelector('[data-cart-drawer-contents]');
      const currentContents = drawer.querySelector('[data-cart-drawer-contents]');
      if (nextContents && currentContents) {
        currentContents.replaceWith(document.importNode(nextContents, true));
      }
    }

    if (focusLine !== undefined && drawer) {
      const quantity = drawer.querySelector(
        `[data-cart-qty][data-line="${focusLine}"]`
      );
      if (quantity) quantity.focus({ preventScroll: true });
    }
  };

  const changeLine = async (line, quantity) => {
    if (cartBusy) return;
    cartBusy = true;
    try {
      const response = await fetch(`${base}cart/change.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify({ line: Number(line), quantity: Number(quantity) }),
      });
      if (!response.ok) throw new Error('Cart change failed');
      await refreshCart(quantity > 0 ? line : undefined);
      setStatus(messages.updated);
      if (onCartPage) {
        window.location.reload();
        return;
      }
    } catch (error) {
      setStatus(messages.error);
    } finally {
      cartBusy = false;
    }
  };

  const saveNote = async (note) => {
    try {
      const response = await fetch(`${base}cart/update.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify({ note }),
      });
      if (!response.ok) throw new Error('Cart note failed');
      setStatus(messages.noteSaved);
    } catch (error) {
      setStatus(messages.error);
    }
  };

  /* Add to cart ---------------------------------------------------------- */
  document.addEventListener('submit', (event) => {
    const form =
      event.target.closest('form[data-add-to-cart]') ||
      event.target.closest('form.product-form');
    if (!form) return;

    event.preventDefault();

    const button = form.querySelector('[data-add-button]');
    const label = form.querySelector('[data-add-label]');
    const originalLabel = label ? label.textContent : '';
    const productRoot = form.closest('[data-product-root]');
    const loadingLabel =
      form.dataset.loadingLabel ||
      (productRoot && productRoot.dataset.loadingLabel) ||
      'Adding';
    const addedMessage =
      form.dataset.addedMessage ||
      (productRoot && productRoot.dataset.addedMessage) ||
      'Added to cart.';

    if (button) button.disabled = true;
    if (label) label.textContent = loadingLabel;

    const addToCart = async () => {
      const response = await fetch(`${base}cart/add.js`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        body: new FormData(form),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.description || data.message || messages.error);
      }
      await refreshCart();
      setStatus(addedMessage);
      if (drawer) openDrawer(button || form);
    };

    addToCart()
      .catch(() => {
        setStatus(messages.error);
      })
      .finally(() => {
        if (button) button.disabled = false;
        if (label) {
          label.textContent = originalLabel;
        }
      });
  });

  /* Drawer and line-item interactions ------------------------------------ */
  document.addEventListener('click', (event) => {
    const openTrigger = event.target.closest('[data-cart-open]');
    if (openTrigger) {
      if (!drawer) return;
      event.preventDefault();
      openDrawer(openTrigger);
      return;
    }

    if (event.target.closest('[data-cart-close]')) {
      event.preventDefault();
      closeDrawer();
      return;
    }

    const remove = event.target.closest('[data-cart-remove]');
    if (remove) {
      event.preventDefault();
      changeLine(remove.getAttribute('data-cart-remove'), 0);
      return;
    }

    const quantityButton = event.target.closest('[data-cart-qty-button]');
    if (quantityButton) {
      event.preventDefault();
      const line = quantityButton.getAttribute('data-line');
      const row = quantityButton.closest('[data-cart-line]');
      const input = row ? row.querySelector('[data-cart-qty]') : null;
      const current = input ? Number.parseInt(input.value, 10) || 0 : 0;
      const delta = Number.parseInt(quantityButton.getAttribute('data-delta'), 10) || 0;
      changeLine(line, Math.max(0, current + delta));
    }
  });

  document.addEventListener('change', (event) => {
    if (event.target.matches('[data-cart-qty]')) {
      const quantity = Number.parseInt(event.target.value, 10);
      if (Number.isFinite(quantity) && quantity >= 0) {
        changeLine(event.target.getAttribute('data-line'), quantity);
      }
    }

    if (event.target.matches('[data-cart-note]')) {
      saveNote(event.target.value);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!drawer || !drawer.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      closeDrawer();
      return;
    }

    if (event.key !== 'Tab' || !panel) return;
    const focusable = Array.from(
      panel.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.offsetParent !== null);

    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
