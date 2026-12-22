const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icons = {
  hall:"M2 8 12 2l10 6ZM5 11v7m7-7v7m7-7v7M2 21h20",
  scales:"M12 3v18M7 21h10M3 6h18M6 6l-4 9q4 4 8 0ZM18 6l-4 9q4 4 8 0Z",
  wrench:"M21 7a6 6 0 0 1-8 7l-7 7-3-3 7-7a6 6 0 0 1 7-8l-4 4 4 4Z",
  trees:"M12 2 5 11h3l-5 7h18l-5-7h3ZM12 18v4",
  case:"M2 7h20v14H2ZM8 7V3h8v4M2 13h20m-10 0v3",
  pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  phone:'M3 3h5l2 5-3 2q2 5 7 7l2-3 5 2v5C11 23 1 13 3 3Z',
  alert:'M12 2 1 21h22ZM12 9v5m0 3v.2',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
  drop:'M12 2Q4 11 4 14a8 8 0 0 0 16 0q0-3-8-12ZM8 14q0 3 3 4',
  calendar:'M3 5h18v16H3ZM7 2v6m10-6v6M3 11h18M7 15h2m4 0h3',
  file:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h4',
  chat:'M3 3h18v14H9l-6 5ZM12 7v4m0 3v.1'
};
for (const icon of all('[data-icon]')) {
  icon.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[icon.dataset.icon]+'"/></svg>';
}

const menu = one('#menu');
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
one('nav').onclick = () => menu.setAttribute('aria-expanded',false);

const alerts = all('#alerts [aria-live] span');
let current = 0;
const [prev,next,dismiss] = all('.controls button');
function move(step) {
  current = (current + step + alerts.length) % alerts.length;
  alerts.forEach((item,i) => item.hidden = i !== current);
  one('.controls span').textContent = (current+1)+' / '+alerts.length;
}
prev.onclick = () => move(-1);
next.onclick = () => move(1);
dismiss.onclick = () => {
  one('#alerts').hidden = true;
  one('.hero input').focus();
};

const filter = one('#filter');
const departments = all('#directory details');
function matches(item,field) {
  return item.textContent.toLowerCase().includes(field.value.trim().toLowerCase());
}
filter.oninput = () => {
  departments.forEach(item => item.hidden = !matches(item,filter));
  one('#count').textContent = filter.value ? departments.filter(item => !item.hidden).length+' services found' : '';
};

const search = one('[role=search]');
const input = search.querySelector('input');
const results = one('#results');
const entries = all('.actions a, main section, main details, main article, footer').map(item => ({
  label: (item.querySelector('summary b') || item.querySelector('summary,h2,h3') || item).textContent,
  href: item.getAttribute('href') || '#'+item.id,
  item
}));
function showResults() {
  results.replaceChildren();
  const seen = new Set();
  for (const {item,label,href} of entries) {
    if (!matches(item,input) || seen.has(href)) continue;
    seen.add(href);
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    results.append(link);
  }
  if (!seen.size) results.innerHTML = '<p>No matches. Try “water” or “permit”.</p>';
  results.hidden = false;
}
input.oninput = () => input.value.trim() ? showResults() : results.hidden = true;
search.querySelector('button').onclick = showResults;
input.onkeydown = event => {
  if (['Enter','ArrowDown'].includes(event.key)) {
    event.preventDefault();
    showResults();
    results.querySelector('a')?.focus();
  }
};
search.onfocusout = event => {
  if (!search.contains(event.relatedTarget)) results.hidden = true;
};
document.addEventListener('keydown',event => {
  if (event.key !== 'Escape') return;
  if (!results.hidden) {
    results.hidden = true;
    input.focus();
  }
  if (menu.getAttribute('aria-expanded') === 'true') {
    menu.click();
    menu.focus();
  }
});
function reveal(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  if (departments.includes(target)) {
    filter.value = '';
    filter.oninput();
  }
  if (target.matches('details')) target.open = true;
}
document.addEventListener('click',event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) {
    results.hidden = true;
    reveal(link.hash);
  }
});
reveal(location.hash);
window.onhashchange = () => reveal(location.hash);
