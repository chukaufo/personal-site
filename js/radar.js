// the map: a radar, every blip is a section of this page
(function () {
  const map = document.getElementById('sun');
  if (!map) return;
  const blips = Array.from(map.querySelectorAll('.radar-blip'));
  const items = Array.from(map.querySelectorAll('.radar-list a'));
  const title = document.getElementById('rc-title');
  const about = document.getElementById('rc-about');
  const go = document.getElementById('rc-go');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function pick(i) {
    const b = blips[i];
    if (!b) return;
    blips.forEach(function (el, j) { el.classList.toggle('sel', j === i); });
    items.forEach(function (el, j) { el.classList.toggle('sel', j === i); });
    if (title) title.textContent = b.dataset.section;
    if (about) about.textContent = b.dataset.about;
    if (go) go.setAttribute('href', b.getAttribute('href'));
  }

  // mouse: hover to look, click to fly there. touch: tap to look, then Fly there.
  [blips, items].forEach(function (list) {
    list.forEach(function (el, i) {
      el.addEventListener('click', function (e) { if (!fine) { e.preventDefault(); pick(i); } });
      el.addEventListener('mouseenter', function () { if (fine) pick(i); });
      el.addEventListener('focus', function () { pick(i); });
    });
  });

  pick(2); // starts on Uforiya
})();
