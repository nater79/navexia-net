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

const all = selector => [...document.querySelectorAll(selector)];
const slides = all('.hero figure');
let current = 0;
all('.controls button').forEach((button, i) => {
  button.onclick = () => {
    slides[current].hidden = true;
    current = (current + (i ? 1 : -1) + slides.length) % slides.length;
    slides[current].hidden = false;
  };
});

const tabs = all('[role=tab]');
function activate(index) {
  tabs.forEach((tab, i) => {
    tab.tabIndex = i === index ? 0 : -1;
    tab.setAttribute('aria-selected', String(i === index));
    document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
  });
  tabs[index].focus();
}
tabs.forEach((tab, i) => {
  tab.onclick = () => activate(i);
  tab.onkeydown = event => {
    const next = {ArrowDown:i+1, ArrowRight:i+1, ArrowUp:i-1, ArrowLeft:i-1,
      Home:0, End:tabs.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activate((next + tabs.length) % tabs.length);
  };
});

const chips = all('.filters button');
const search = select('[type=search]');
const services = all('[data-group]');
const synonyms = ['payment water electric bills','public records freedom of information',
  'building license','calendar council meetings','watch video meetings','parks','','','complaint issue'];
function filterServices() {
  const category = chips.findIndex(chip => chip.getAttribute('aria-pressed') === 'true');
  const words = search.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  services.forEach((service, i) => {
    const keywords = service.textContent.toLowerCase() + ' ' + synonyms[i];
    service.hidden = (category !== 0 && Number(service.dataset.group) !== category)
      || !words.every(word => keywords.includes(word));
    if (!service.hidden) count++;
  });
  select('[role=status]').textContent = count
    ? count + (count === 1 ? ' service shown' : ' services shown')
    : 'No matching services. Try a different keyword or choose All.';
}
chips.forEach(chip => chip.onclick = () => {
  chips.forEach(item => item.setAttribute('aria-pressed', String(item === chip)));
  filterServices();
});
search.oninput = filterServices;
filterServices();
