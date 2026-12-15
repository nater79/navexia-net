const menu = document.querySelector('header button');
const nav = document.querySelector('#nav');
menu.hidden = false;
document.documentElement.classList.add('js');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.querySelectorAll('[data-print]').forEach(button => button.onclick = () => window.print());
