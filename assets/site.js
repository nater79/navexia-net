(() => {
  'use strict';
  const root = document.documentElement;
  const nav = document.getElementById('primary-nav');
  const menu = document.querySelector('.menu-toggle');
  const toggles = [...document.querySelectorAll('.drop-toggle')];
  const desktop = window.matchMedia('(min-width: 1280px)');
  const panel = button => document.getElementById(button.getAttribute('aria-controls'));
  function closeDropdown(button, returnFocus = false) {
    button.setAttribute('aria-expanded', 'false');
    panel(button).hidden = true;
    if (returnFocus) button.focus();
  }
  function closeAll(except) {
    toggles.forEach(button => { if (button !== except) closeDropdown(button); });
  }
  function setMenu(open, returnFocus = false) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (!open) closeAll();
    if (returnFocus) menu.focus();
  }
  toggles.forEach(button => {
    closeDropdown(button);
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      closeAll(button);
      if (open) {
        button.setAttribute('aria-expanded', 'true');
        panel(button).hidden = false;
      } else closeDropdown(button);
    });
  });
  if (menu && nav) {
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    desktop.addEventListener('change', () => setMenu(false));
    document.addEventListener('click', event => {
      toggles.forEach(button => {
        if (!button.closest('.nav-item').contains(event.target)) closeDropdown(button);
      });
      if (!desktop.matches && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const open = toggles.find(button => button.getAttribute('aria-expanded') === 'true');
      if (open) { event.preventDefault(); closeDropdown(open, true); }
      else if (!desktop.matches && menu.getAttribute('aria-expanded') === 'true') {
        event.preventDefault(); setMenu(false, true);
      }
    });
  }
  document.querySelectorAll('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));
  // The HTML supplies current-page marks, including when scripts are unavailable.
  root.classList.add('js');
})();
