// cursor: a small reticle that follows the mouse, locks onto anything clickable, pings on click
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const HOT = 'a, button, [role="button"], [role="tab"], summary, label, input, select, textarea';

  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cur-dot';
  ring.className = 'cur-ring';
  dot.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring);
  document.body.appendChild(dot);
  root.classList.add('has-cursor');

  let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
  const ease = reduced ? 1 : 0.2;

  function show(on) { root.classList.toggle('cur-on', on); }

  function tick() {
    rx += (x - rx) * ease;
    ry += (y - ry) * ease;
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    raf = (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) ? requestAnimationFrame(tick) : 0;
  }

  document.addEventListener('mousemove', function (e) {
    x = e.clientX; y = e.clientY;
    dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    show(true);
    if (!raf) raf = requestAnimationFrame(tick);
  });
  document.addEventListener('mouseover', function (e) {
    if (e.target.tagName === 'IFRAME') { show(false); return; } // the video draws its own cursor
    ring.classList.toggle('lock', !!(e.target.closest && e.target.closest(HOT)));
  });
  root.addEventListener('mouseleave', function () { show(false); });
  window.addEventListener('blur', function () { show(false); });

  document.addEventListener('mousedown', function () {
    ring.classList.add('press');
    if (reduced) return;
    const p = document.createElement('div');
    p.className = 'cur-ping';
    p.setAttribute('aria-hidden', 'true');
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    document.body.appendChild(p);
    p.addEventListener('animationend', function () { p.remove(); });
  });
  document.addEventListener('mouseup', function () { ring.classList.remove('press'); });
})();
