(() => {
  'use strict';
  const page = document.documentElement;
  const root = new URL(page.dataset.content_root || './', location.href);
  const url = new URL(location.href);
  const board = url.pathname.match(/\/quick_start_guides\/(rk3562|rk3566|mt8365|imx8mm)_evk(\/|\.html)/);
  const models = ['rk3566','mt8365','imx8mm'];
  if (page.dataset.release === '2.0') models.unshift('rk3562');
  const defaultChip = models[0];
  page.dataset.defaultChip = defaultChip;
  const query = url.searchParams.get('chip');
  const chip = board ? board[1] : models.includes(query) ? query : defaultChip;
  page.dataset.chip = chip;

  function withChip(target, value = chip, fallback = defaultChip) {
    const next = new URL(target, location.href);
    if (value === fallback) next.searchParams.delete('chip');
    else next.searchParams.set('chip', value);
    return next.href;
  }

  function init() {
    const choose = document.getElementById('sdk-chip');
    const version = document.getElementById('sdk-version');
    choose.value = chip;
    version.value = page.dataset.release;
    choose.addEventListener('change', () => {
      const model = choose.value;
      const kit = new URL('quick_start_guides/' + model + '_evk.html', root);
      location.assign(withChip(board ? kit : url, model));
    });
    version.addEventListener('change', () => {
      const target = new URL(version.selectedOptions[0].dataset.href, location.href);
      if (url.searchParams.has('q')) target.searchParams.set('q', url.searchParams.get('q'));
      if (target.pathname.split('/').pop() === url.pathname.split('/').pop()) target.hash = url.hash;
      const fallback = version.value === '2.0' ? 'rk3562' : 'rk3566';
      // The archive predates RK3562. A fresh archive landing page returns to the current default.
      const value = chip === 'rk3562' || (!board && !query && page.dataset.release === '0.1') ? fallback : chip;
      if (version.value === '0.1' && chip === 'rk3566' && !board) {
        target.searchParams.set('chip', chip);
        location.assign(target);
      } else {
        location.assign(withChip(target, value, fallback));
      }
    });

    // One set of common pages serves all supported boards. Keep the board in copied URLs.
    for (const a of document.querySelectorAll('a[href],link[rel=prev],link[rel=next]')) {
      const raw = a.getAttribute('href');
      if (!raw || /^(?:#|\/|[a-z]+:)/i.test(raw) || !/\.html(?:[?#]|$)/.test(raw)) continue;
      const direct = raw.match(/(?:^|\/)(rk3562|rk3566|mt8365|imx8mm)_evk(?:\.html|\/)/);
      if (a.dataset.go === 'kit' || a.dataset.go === 'demo') {
        const kit = document.querySelector('.wy-menu [data-kit="' + chip + '"]');
        const selected = kit.querySelector(a.dataset.go === 'kit' || chip === 'rk3562' ? ':scope > a' : ':scope > ul a');
        a.href = withChip(selected.href);
        a.title = selected.textContent.trim();
      } else if (chip !== defaultChip || direct) {
        a.href = withChip(raw, direct ? direct[1] : chip);
      }
    }
    if (chip !== defaultChip) {
      const hidden = document.createElement('input');
      hidden.type = 'hidden';
      hidden.name = 'chip';
      hidden.value = chip;
      document.getElementById('rtd-search-form').append(hidden);
    }
    window.addEventListener('pageshow', () => {
      choose.value = chip;
      version.value = page.dataset.release;
    });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
