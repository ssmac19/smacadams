/* Slats: every piece on one screen as a thin strip. The strips near the cursor (or finger) open up. Click = open the piece.
   Phones: the strips lie flat; slide a finger to open them, tap to open the piece. */
(() => {
  const W = window.Werkshop;
  const SET = { wide: 26, spread: 0.85, ease: 0.14 };   // widest strip against the thinnest, how many neighbours open, speed
  let raf = 0, slats = [], at = 0, to = 0, n = 0, off = null, tick = 0;
  function start(stage) {
    const box = W.el('div', 'slats'); stage.append(box); n = WERK.length; at = to = 0; tick = 0; off = new AbortController();
    const o = { signal: off.signal };
    slats = WERK.map((p, i) => {
      const b = W.button('', 'slat'); b.setAttribute('aria-label', p.name);
      const m = W.media(p); b.append(...m, W.el('span', 'slat-name', p.name)); b.video = m[1]; box.append(b);
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) to = i; }, o);
      b.addEventListener('click', () => { if (Math.abs(at - i) < 0.6) W.open(p); else to = i; }, o);
      return b;
    });
    box.addEventListener('pointermove', e => {
      const r = box.getBoundingClientRect(), column = getComputedStyle(box).flexDirection === 'column';
      // cursor position across the whole box picks the piece, so strips moving under the cursor never make it jump
      to = Math.max(0, Math.min(n - 1, (column ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width) * n - 0.5));
    }, o);
    const frame = () => {
      raf = requestAnimationFrame(frame);
      at += (to - at) * (W.reduce ? 1 : SET.ease);
      const near = Math.round(at);
      slats.forEach((s, i) => { const d = (i - at) / SET.spread; s.style.flexGrow = (1 + SET.wide * Math.exp(-d * d)).toFixed(3); s.classList.toggle('wide', i === near); });
      if (tick++ % 12 === 0 && !W.reduce) slats.forEach((s, i) => W.play(s.video, Math.abs(i - at) < (W.phone ? 1.5 : 4)));
    };
    frame();
  }
  function stop() { cancelAnimationFrame(raf); off.abort(); slats.forEach(s => s.video.pause()); slats = []; }
  W.layouts.slats = { start, stop };
})();
