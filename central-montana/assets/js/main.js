const filters = document.querySelectorAll('.filters button');
const trips = document.querySelectorAll('article');
filters.forEach((button, index) => {
  button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', item === button));
    let count = 0;
    trips.forEach(trip => {
      trip.hidden = index !== 0 && Number(trip.dataset.region) !== index;
      if (!trip.hidden) count++;
    });
    document.querySelector('[role=status]').textContent = count + (count === 1 ? ' trip' : ' trips');
  });
});

const scene = document.querySelector('#scene');
const landscapes = [
  ['breaks-golden-trees', 'Upper Missouri River Breaks', scene.alt],
  ['square-butte', 'Square Butte', 'Square Butte above fields of hay'],
  ['hero-breaks-sunset', 'Upper Missouri River', 'Sunset reflected in the Missouri']
];
let current = 0;
document.querySelectorAll('.gallery button').forEach((button, index) => {
  button.addEventListener('click', () => {
    current = (current + (index ? 1 : -1) + landscapes.length) % landscapes.length;
    const [file, location, alt] = landscapes[current];
    scene.srcset = [960, 1920].map(width => `assets/img/${file}-${width}.webp ${width}w`).join(', ');
    scene.alt = alt;
    document.querySelector('.gallery span').textContent = location;
  });
});
