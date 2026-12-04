(() => {
  'use strict';

  const productRoot = document.querySelector('[data-product-root]');
  const form = productRoot
    ? productRoot.querySelector('[data-product-form]') || productRoot.querySelector('.product-form')
    : null;
  const variantsScript = productRoot
    ? productRoot.querySelector('[data-product-variants]')
    : null;

  if (form && variantsScript) {
    let variants = [];
    try {
      variants = JSON.parse(variantsScript.textContent || '[]');
    } catch (error) {
      variants = [];
    }

    const selects = Array.from(form.querySelectorAll('[data-option-select]'));
    const idInput = form.querySelector('[name="id"]');
    const priceElement = productRoot.querySelector('[data-product-price]');
    const compareElement = productRoot.querySelector('[data-product-compare]');
    const addButton = form.querySelector('[data-add-button]');
    const addLabel = form.querySelector('[data-add-label]');

    const defaultLabel =
      (productRoot && productRoot.dataset.addLabelDefault) ||
      form.dataset.addLabelDefault ||
      (addLabel ? addLabel.textContent : '');
    const soldOutLabel =
      (productRoot && productRoot.dataset.soldOutLabel) || form.dataset.soldOutLabel || 'Sold out';

    const currency =
      (window.Shopify && window.Shopify.currency && window.Shopify.currency.active) || 'USD';
    let formatter;
    try {
      formatter = new Intl.NumberFormat(document.documentElement.lang || 'en', {
        style: 'currency',
        currency,
      });
    } catch (error) {
      formatter = null;
    }

    const formatMoney = (cents) => {
      if (!Number.isFinite(cents)) return '';
      return formatter ? formatter.format(cents / 100) : `${(cents / 100).toFixed(2)}`;
    };

    const update = () => {
      if (!variants.length) return;
      const selectedOptions = selects.map((select) => select.value);
      const variant = variants.find(
        (candidate) =>
          Array.isArray(candidate.options) &&
          candidate.options.length === selectedOptions.length &&
          candidate.options.every(
            (option, index) => String(option) === String(selectedOptions[index])
          )
      );

      if (!variant) {
        if (addButton) addButton.disabled = true;
        if (addLabel) addLabel.textContent = soldOutLabel;
        if (priceElement) priceElement.textContent = '';
        if (compareElement) compareElement.hidden = true;
        return;
      }

      if (idInput) idInput.value = variant.id;

      if (priceElement) priceElement.textContent = formatMoney(variant.price);
      if (compareElement) {
        const onSale =
          typeof variant.compare_at_price === 'number' && variant.compare_at_price > variant.price;
        if (onSale) {
          compareElement.textContent = formatMoney(variant.compare_at_price);
          compareElement.hidden = false;
        } else {
          compareElement.textContent = '';
          compareElement.hidden = true;
        }
      }

      if (addButton) addButton.disabled = !variant.available;
      if (addLabel) {
        addLabel.textContent = variant.available ? defaultLabel : soldOutLabel;
      }

      try {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());
      } catch (error) {
        /* History updates are a progressive enhancement. */
      }
    };

    selects.forEach((select) => select.addEventListener('change', update));

    if (variants.length) {
      update();
    }
  }

  /* Product gallery ------------------------------------------------------ */
  const galleryMain =
    document.querySelector('[data-gallery-main] img') ||
    document.querySelector('[data-gallery-main]');
  if (galleryMain && galleryMain.tagName === 'IMG') {
    const thumbs = Array.from(document.querySelectorAll('[data-gallery-thumb]'));
    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        if (!thumb.dataset.mediaSrc) return;
        galleryMain.src = thumb.dataset.mediaSrc;
        galleryMain.removeAttribute('srcset');
        galleryMain.alt = thumb.dataset.mediaAlt || '';
        thumbs.forEach((other) => {
          other.setAttribute('aria-pressed', String(other === thumb));
        });
      });
    });
  }

  /* Quantity stepper ----------------------------------------------------- */
  const quantityInput = form ? form.querySelector('[data-quantity]') : null;
  if (quantityInput) {
    const minus = form.querySelector('[data-quantity-minus]');
    const plus = form.querySelector('[data-quantity-plus]');
    const step = (direction) => {
      const current = Number.parseInt(quantityInput.value, 10) || 1;
      quantityInput.value = String(Math.max(1, current + direction));
    };
    if (minus) minus.addEventListener('click', () => step(-1));
    if (plus) plus.addEventListener('click', () => step(1));
  }

  /* Product recommendations ---------------------------------------------- */
  const recommendations = document.querySelector('[data-recommendations]');
  if (recommendations && recommendations.dataset.url) {
    let observer;

    const load = async () => {
      if (recommendations.dataset.loaded === 'true') return;
      recommendations.dataset.loaded = 'true';
      try {
        const response = await fetch(recommendations.dataset.url);
        if (!response.ok) return;
        const html = await response.text();
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        const next = parsed.querySelector('[data-recommendations]');
        if (next) recommendations.innerHTML = next.innerHTML;
      } catch (error) {
        /* Recommendations are optional. */
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              load();
              observer.disconnect();
            }
          });
        },
        { rootMargin: '400px' }
      );
      observer.observe(recommendations);
    } else {
      load();
    }
  }
})();
