(() => {
  'use strict';

  const body = document.body;

  /* Mobile navigation ---------------------------------------------------- */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menuPanel = document.querySelector('[data-menu-panel]');
  const menuClose = document.querySelector('[data-menu-close]');
  const menuOverlay = document.querySelector('[data-menu-overlay]');

  if (menuToggle && menuPanel) {
    const focusableSelector =
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

    const setMenu = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuPanel.classList.toggle('is-open', open);
      menuPanel.setAttribute('aria-hidden', String(!open));
      if (open) {
        menuPanel.removeAttribute('inert');
        body.classList.add('nav-open');
        const first = menuPanel.querySelector(focusableSelector);
        if (first) first.focus();
      } else {
        menuPanel.setAttribute('inert', '');
        body.classList.remove('nav-open');
      }
    };

    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      setMenu(open);
      if (!open) menuToggle.focus();
    });

    if (menuClose) {
      menuClose.addEventListener('click', () => {
        setMenu(false);
        menuToggle.focus();
      });
    }

    if (menuOverlay) {
      menuOverlay.addEventListener('click', () => {
        setMenu(false);
        menuToggle.focus();
      });
    }

    menuPanel.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (!menuPanel.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        setMenu(false);
        menuToggle.focus();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(menuPanel.querySelectorAll(focusableSelector)).filter(
        (el) => el.offsetParent !== null
      );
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
  }

  /* Facet price range: display in currency, submit in cents -------------- */
  document.querySelectorAll('[data-facets]').forEach((form) => {
    form.addEventListener('submit', () => {
      form.querySelectorAll('[data-price-filter]').forEach((group) => {
        const minVisible = group.querySelector('[data-price-min]');
        const maxVisible = group.querySelector('[data-price-max]');
        const minHidden = group.querySelector('[data-price-min-input]');
        const maxHidden = group.querySelector('[data-price-max-input]');

        const toCents = (value) => {
          const number = Number.parseFloat(value);
          return Number.isFinite(number) && number >= 0 ? String(Math.round(number * 100)) : '';
        };

        if (minVisible && minHidden) minHidden.value = toCents(minVisible.value);
        if (maxVisible && maxHidden) maxHidden.value = toCents(maxVisible.value);
      });
    });
  });

  /* Customer address country defaults ------------------------------------ */
  document.querySelectorAll('select[data-country]').forEach((select) => {
    const selected = select.dataset.default;
    if (!selected) return;
    const match = Array.from(select.options).find((option) => option.value === selected);
    if (match) select.value = selected;
  });

  /* Gift card printing --------------------------------------------------- */
  document.querySelectorAll('[data-print-gift-card]').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });
})();
