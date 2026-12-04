(() => {
  'use strict';

  const root = document.querySelector('[data-preorder]');
  if (!root) return;

  const list = root.querySelector('[data-preorder-list]');
  const sortSelect = root.querySelector('[data-preorder-sort]');
  const chips = Array.from(root.querySelectorAll('[data-filter-chip]'));
  if (!list) return;

  const items = Array.from(list.children);
  items.forEach((item, index) => {
    item.dataset.originalIndex = String(index);
  });

  let activeGame = 'all';

  const apply = () => {
    const sorted = items.slice().sort((a, b) => {
      const mode = sortSelect ? sortSelect.value : 'release';

      if (mode === 'price') {
        const priceA = Number.parseInt(a.dataset.price || '0', 10);
        const priceB = Number.parseInt(b.dataset.price || '0', 10);
        if (priceA !== priceB) return priceA - priceB;
      } else {
        const releaseA = Number.parseInt(a.dataset.release || '0', 10);
        const releaseB = Number.parseInt(b.dataset.release || '0', 10);
        if (releaseA !== releaseB) {
          if (!releaseA) return 1;
          if (!releaseB) return -1;
          return releaseA - releaseB;
        }
      }

      return Number(a.dataset.originalIndex) - Number(b.dataset.originalIndex);
    });

    sorted.forEach((item) => {
      const games = (item.dataset.games || '').split('|').filter(Boolean);
      const visible = activeGame === 'all' || games.includes(activeGame);
      item.hidden = !visible;
      list.appendChild(item);
    });
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeGame = chip.dataset.game || 'all';
      chips.forEach((other) => {
        other.setAttribute('aria-pressed', String(other === chip));
      });
      apply();
    });
  });

  if (sortSelect) sortSelect.addEventListener('change', apply);

  apply();
})();
