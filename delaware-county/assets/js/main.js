const all = selector => [...document.querySelectorAll(selector)];
const menu = document.querySelector('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.querySelector('nav').onclick = () => toggleMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

let current = 0;
const photos = all('figure');
all('.controls button').forEach((button, i) => {
  button.onclick = () => {
    current = (current + (i ? 1 : -1) + photos.length) % photos.length;
    photos.forEach((photo, index) => photo.hidden = current !== index);
  };
});

const search = document.querySelector('[type=search]');
const filters = all('.filters button');
const cards = all('#sites article');
let category = 'All';
function filterSites() {
  cards.forEach(card => {
    card.hidden = (category !== 'All' && category !== card.querySelector('b').textContent)
      || !card.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
  });
  document.querySelector('#sites [role=status]').hidden = cards.some(card => !card.hidden);
}
search.oninput = filterSites;
filters.forEach(button => {
  button.onclick = () => {
    category = button.textContent;
    filters.forEach(item => item.setAttribute('aria-pressed', item === button));
    filterSites();
  };
});

const tabs = all('[role=tab]');
tabs.forEach((tab, i) => {
  tab.onclick = () => {
    tabs.forEach(item => {
      item.setAttribute('aria-selected', item === tab);
      item.tabIndex = item === tab ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== tab;
    });
  };
  tab.onkeydown = event => {
    const last = tabs.length - 1;
    const next = {ArrowUp: i ? i-1 : last, ArrowDown: i === last ? 0 : i+1, Home: 0, End: last}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  };
});

document.querySelector('form').onsubmit = event => {
  event.preventDefault();
  event.target.querySelector('[role=status]').textContent =
    'Demo form - not connected. Contact Delaware County Economic Development at (740) 833-2111.';
};
