// loader: a quick signal search, then the page glitches in
(function () {
  const root = document.documentElement;
  const loader = document.getElementById('loader');
  if (!loader) return;
  if (!root.classList.contains('booting')) { loader.remove(); return; }

  const fill = document.getElementById('loader-fill');
  const state = document.getElementById('loader-state');
  const pct = document.getElementById('loader-pct');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MIN = reduced ? 500 : 1800; // quick, not too quick
  const t0 = performance.now();
  root.style.overflow = 'hidden';

  // signal search: fast, stall, fast, stall, finish
  const stops = [[0, 0], [0.25, 0.38], [0.42, 0.42], [0.62, 0.71], [0.78, 0.74], [1, 1]];
  function at(t) {
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const a = stops[i - 1], b = stops[i];
        const k = (t - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * (1 - Math.pow(1 - k, 3));
      }
    }
    return 1;
  }

  let done = false, locked = false;
  function frame(now) {
    if (done) return;
    const t = Math.min(1, (now - t0) / MIN);
    const v = at(t);
    if (fill) fill.style.transform = 'scaleX(' + v.toFixed(3) + ')';
    if (pct) pct.textContent = Math.round(v * 100) + '%';
    if (t < 1) requestAnimationFrame(frame); else lock();
  }
  requestAnimationFrame(frame);

  function lock() {
    if (done) return;
    done = true; locked = true;
    if (fill) fill.style.transform = 'scaleX(1)';
    loader.classList.add('locked');
    if (state) state.textContent = 'Locked';
    if (pct) pct.textContent = '1420.4 MHz';
    playSound();
    setTimeout(cut, reduced ? 0 : 220);
  }
  function cut() {
    try { sessionStorage.setItem('ufo-seen', '1'); } catch (e) {}
    root.style.overflow = '';
    if (reduced) { finish(); return; }
    loader.classList.add('out');
    root.classList.add('glitch-in');
    setTimeout(finish, 480);
  }
  function finish() {
    root.classList.remove('booting', 'glitch-in');
    GESTURES.forEach(function (ev) { window.removeEventListener(ev, unlock); });
    loader.remove();
  }
  // never hold the page longer than 3 seconds
  setTimeout(function () { if (!done) { done = true; root.style.overflow = ''; cut(); } }, 3000);

  // sound: plays if the browser allows it, or if they click or press a key while it loads
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac = null, played = false;
  function ctx() { if (!ac && AC) { try { ac = new AC(); } catch (e) { ac = null; } } return ac; }
  function tryPlay() { if (ac && ac.state === 'running' && locked && !played) { played = true; transmission(ac); } }
  function playSound() {
    if (!ctx()) return;
    if (ac.state === 'running') tryPlay(); else ac.resume().then(tryPlay).catch(function () {});
  }
  function unlock() { if (!ctx()) return; ac.resume().then(tryPlay).catch(function () {}); }
  const GESTURES = ['pointerdown', 'keydown', 'touchstart'];
  GESTURES.forEach(function (ev) { window.addEventListener(ev, unlock, { passive: true }); });

  function transmission(ac) {
    const now = ac.currentTime + 0.02;
    const out = ac.createGain();
    out.gain.value = 0.22;
    out.connect(ac.destination);

    // static sweeping down like a radio tuning in, gated on and off at the cut
    const len = Math.floor(ac.sampleRate * 0.9);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const noise = ac.createBufferSource();
    noise.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 6;
    bp.frequency.setValueAtTime(3200, now);
    bp.frequency.exponentialRampToValueAtTime(700, now + 0.5);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.exponentialRampToValueAtTime(0.6, now + 0.05);
    for (let k = 0; k < 6; k++) ng.gain.setValueAtTime(k % 2 ? 0.0001 : 0.5, now + 0.22 + k * 0.045);
    ng.gain.setValueAtTime(0.4, now + 0.5);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    noise.connect(bp); bp.connect(ng); ng.connect(out);
    noise.start(now); noise.stop(now + 0.9);

    // lock-on blips, the last one at 1420.4 Hz
    [0, 0.07, 0.3].forEach(function (dt, i) {
      const o = ac.createOscillator();
      o.type = 'square';
      o.frequency.value = i === 2 ? 1420.4 : 880;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, now + dt);
      g.gain.exponentialRampToValueAtTime(0.18, now + dt + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.06);
      o.connect(g); g.connect(out);
      o.start(now + dt); o.stop(now + dt + 0.07);
    });
    setTimeout(function () { try { ac.close(); } catch (e) {} }, 1200);
  }
})();
