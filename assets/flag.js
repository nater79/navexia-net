const instrument = document.querySelector('.instrument');
const pipes = instrument.querySelectorAll('.pipe');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('#pause');
const scene = document.querySelector('.scene');
let paused = false;
let active = 0;

function workbench(panel) {
  const steps = panel.querySelectorAll('li');
  const run = document.createElement('button');
  const reset = document.createElement('button');
  reset.textContent = 'Reset';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  function show(index) {
    steps.forEach((step, i) => step.hidden = i > index);
    status.textContent = steps[index].querySelector('strong').textContent + ' · ' + (index + 1) + ' / 4';
    run.textContent = index === 2 ? 'Approve' : 'Run next step';
    run.disabled = index === 3;
    run.onclick = () => show(index + 1);
    if (run.disabled) reset.focus();
  }
  reset.onclick = () => show(0);
  panel.append(run, reset, status);
  show(0);
}

document.querySelectorAll('.tabs').forEach((group, n) => {
  const panels = group.querySelectorAll('article');
  const list = document.createElement('div');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', group.getAttribute('aria-label'));
  group.insertBefore(list, panels[0]);
  function select(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      list.children[i].tabIndex = panel.hidden ? -1 : 0;
      list.children[i].setAttribute('aria-selected', String(i === index));
      if (group === instrument) pipes[i].classList.toggle('active', !panel.hidden);
    });
    if (group === instrument) active = index;
  }
  panels.forEach((panel, i) => {
    const tab = document.createElement('button');
    tab.textContent = panel.dataset.label;
    tab.id = 'tab-' + n + '-' + i;
    panel.id = 'panel-' + n + '-' + i;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.onclick = () => select(i);
    tab.onkeydown = event => {
      const last = panels.length - 1;
      const next = {Home: 0, End: last, ArrowLeft: i ? i-1 : last, ArrowRight: i === last ? 0 : i+1}[event.key];
      if (typeof next !== 'number') return;
      event.preventDefault();
      list.children[next].focus();
      select(next);
    };
    list.append(tab);
    if (group !== instrument) workbench(panel);
  });
  select(0);
  if (group === instrument) {
    setInterval(() => {
      if (!paused && !reduced.matches && !document.hidden && !group.matches(':hover, :focus-within'))
        select((active + 1) % panels.length);
    }, 6500);
  }
});

function draw() {
  if (paused || reduced.matches) return;
  const offset = Math.min(scrollY, innerHeight);
  document.body.style.setProperty('--shift', offset * .06 + 'px');
  const rect = scene.getBoundingClientRect();
  const remaining = innerWidth < 1000 ? 0 : 1 + rect.top / (rect.height - innerHeight);
  document.querySelector('#progress').style.strokeDashoffset = Math.max(0, Math.min(1, remaining));
}
function motion() {
  pause.hidden = reduced.matches;
  pause.textContent = paused ? 'Resume' : 'Pause';
  document.body.classList.toggle('moving', !paused && !reduced.matches);
  if (paused || reduced.matches) {
    document.body.style.removeProperty('--shift');
    document.querySelector('#progress').style.strokeDashoffset = 0;
  } else draw();
}
pause.onclick = () => { paused = !paused; motion(); };
reduced.addEventListener('change', motion);
addEventListener('scroll', draw, {passive:true});
addEventListener('resize', draw);
motion();
