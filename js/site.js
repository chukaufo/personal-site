// phone menu: close it once a section is picked
const menu = document.getElementById('menu');
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.open = false; }));

// Sample Organizer: the same sound always draws the same waveform
const shapes = {
  kick: x => (1 - x) ** 1.6,
  snare: x => (1 - x) ** 3 + 0.12 * (1 - x),
  hat: x => 0.62 * (1 - x) ** 0.8,
  perc: x => (1 - (x * 3) % 1) ** 2 * (1 - x / 2)
};
document.querySelectorAll('#tiles li').forEach(li => {
  let d = '';
  for (let i = 0; i < 30; i++) {
    const wobble = 0.8 + 0.2 * Math.sin(i * 7.3 + li.dataset.w.length * 2);
    const h = Math.max(3, Math.round(56 * shapes[li.dataset.w](i / 30) * wobble));
    d += `M${i * 6} ${30 - h / 2}h3.5v${h}h-3.5z`;
  }
  li.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true" viewBox="0 0 180 60" preserveAspectRatio="xMinYMid meet"><path d="${d}"/></svg>`);
});
