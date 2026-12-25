const select = selector => document.querySelector(selector);
const menu = select('#menu');
const nav = select('nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
nav.onclick = () => toggleMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const dialog = select('dialog');
const results = select('#results');
const topics = [...document.querySelectorAll('[data-topic]')];
function show(title) {
  select('#heading').textContent = title;
  results.replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('button').focus();
}
function detail(topic) {
  show(topic.textContent);
  results.append('This concept previews navigation only. For current information and services, visit the official City website or call City Hall.',
    select('.notice a').cloneNode(true), select('.utility a').cloneNode(true));
}
topics.forEach(topic => topic.onclick = () => detail(topic));
const aliases = ['payment water electric bills','public records freedom of information','license building','calendar council','complaint issue','live stream video'];
const links = document.querySelectorAll('nav a, .utility a[href^="#"]');
select('.hero form').onsubmit = event => {
  event.preventDefault();
  const words = select('input').value.toLowerCase().trim().split(/\s+/);
  show('Search results');
  [...topics, ...links].forEach((item, index) => {
    const keywords = item.textContent.toLowerCase() + ' ' + (aliases[index] || '');
    if (!words.every(word => keywords.includes(word))) return;
    const match = item.cloneNode(false);
    match.textContent = item.textContent;
    match.onclick = () => item.matches('a') ? dialog.close() : detail(item);
    results.append(match);
  });
  if (!results.children.length) results.append('No matches. Try “utility” or “meetings”, or call City Hall.', select('.utility a').cloneNode(true));
};
