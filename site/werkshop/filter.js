/* Filter: a packed grid where every piece is a physics body (matter.js).
   - Filter: pieces that match spring into the grid and grow to fill it; the rest drop into a heap at the bottom.
   - Click: the card grows to its own size (grow in pieces.js) and knocks the others away. Click again = back.
   - Drag and throw anything. Dropping a card on another one's place swaps them.
   Feel: the numbers in SET. */
(() => {
  const W = window.Werkshop, M = Matter, { Body } = M;
  const SET = {
    spring: 0.0045, damp: 0.10,     // pull back to the grid, and how fast it settles
    turn: 0.012, turnDamp: 0.10,    // straightening up
    gravity: 0.0016,
    blast: 22, spin: 0.16,          // how hard an expanding card hits the others
    heap: 0.52,                     // size of cards in the heap against the grid
    squeeze: 0.82,                  // the others shrink this much while a card is big
    grow: 0.16,                     // how fast sizes change
    bigMax: W.phone ? 1 : 2         // cards open at once
  };
  const SORTS = { 'Werk order': null, Colour: 'hue', Brightness: 'light', Movement: 'move', Length: 'len' };
  let engine, walls = [], cards = [], raf = 0, stage, w = 0, h = 0, sec = 'all', sort = 'Werk order', loose = false, bigs = [], ghost = 0, tick = 0, ro, held = null, last = 0, acc = 0;

  const G = 0x0001, WALL = 0x0002;
  const matches = c => sec === 'all' || c.p.sec === sec;

  function build() {
    cards = WERK.map((p, i) => {
      const el = W.el('div', 'piece'), hit = W.button('', 'piece-hit'), info = W.el('div', 'piece-info');
      hit.setAttribute('aria-label', p.name); hit.setAttribute('aria-expanded', 'false');
      info.append(W.el('span', '', p.name));
      if (p.open) { const b = W.button('Open'); b.setAttribute('aria-label', 'Open ' + p.name); b.onclick = () => W.open(p); info.append(b); }
      const m = W.media(p); el.append(...m, hit, info); stage.append(el);
      const s = 60, body = M.Bodies.rectangle(w * (0.1 + 0.8 * Math.random()), h * (0.1 + 0.5 * Math.random()), s * p.ratio, s,
        { restitution: 0.45, friction: 0.25, frictionAir: 0.012, collisionFilter: { category: G, mask: G | WALL } });
      const c = { p, el, hit, video: m[1], body, s, want: s, x: w / 2, y: h / 2, order: i, big: false, heap: false };
      hit.addEventListener('pointerdown', e => grab(e, c));
      hit.addEventListener('click', e => { if (e.detail === 0) toggle(c); });   // keyboard
      return c;
    });
    M.Composite.add(engine.world, cards.map(c => c.body));
  }

  function setWalls() {
    M.Composite.remove(engine.world, walls);
    const t = 400, o = { isStatic: true, restitution: 0.4, friction: 0.4, collisionFilter: { category: WALL, mask: G } };
    walls = [M.Bodies.rectangle(w / 2, h + t / 2, w * 3, t, o), M.Bodies.rectangle(w / 2, -t / 2, w * 3, t, o), M.Bodies.rectangle(-t / 2, h / 2, t, h * 6, o), M.Bodies.rectangle(w + t / 2, h / 2, t, h * 6, o)];
    M.Composite.add(engine.world, walls);
  }

  // rows of one height, as tall as still fits. gaps leave the cards some room to move
  function arrange(pass) {
    const list = cards.filter(c => !loose && matches(c)).sort((a, b) => a.order - b.order), gap = W.phone ? 10 : 18;
    const rest = cards.length - list.length, H = h * (rest ? 0.74 : 0.95), Wd = w - gap * 2;
    const rowsFor = s => { const rows = []; let r = [], x = 0; for (const c of list) { const cw = c.p.ratio * s; if (r.length && x + cw > Wd) { rows.push(r); r = []; x = 0; } r.push(c); x += cw + gap; } if (r.length) rows.push(r); return rows; };
    const widest = Math.max(1, ...list.map(c => c.p.ratio));
    let s = Math.min(H * 0.6, Wd / widest);
    while (s > 24) { if (rowsFor(s).length * (s + gap) + gap <= H) break; s -= 2; }
    const rows = rowsFor(s), top = Math.max(gap, (H - rows.length * (s + gap)) / 2);
    rows.forEach((r, j) => {
      const rw = r.reduce((n, c) => n + c.p.ratio * s + gap, -gap); let x = (w - rw) / 2;
      for (const c of r) { c.x = x + c.p.ratio * s / 2; c.y = top + s / 2 + j * (s + gap); c.base = s; c.heap = false; x += c.p.ratio * s + gap; }
    });
    const hs = Math.sqrt(w * h / cards.length) * (loose ? 0.74 : SET.heap);
    for (const c of cards) if (!list.includes(c)) { c.heap = true; c.base = hs / Math.sqrt(c.p.ratio); }
    if (pass) ghost = 45;       // cards may cross each other for a moment, so sorting never jams
    sizes();
  }
  function sizes() {
    for (const c of cards) {
      if (c.big) { const cap = Math.min(c.p.grow * h, (w - 24) / c.p.ratio, Math.sqrt(w * h * (bigs.length > 1 ? 0.24 : 0.34) / c.p.ratio)); c.want = Math.max(cap, c.base); }
      else c.want = c.base * (bigs.length && !c.heap ? SET.squeeze : 1);
    }
  }

  function toggle(c) {
    if (c.big) { shrink(c); sizes(); return; }
    while (bigs.length >= SET.bigMax) shrink(bigs[0]);
    c.big = true; bigs.push(c); c.el.classList.add('big'); c.hit.setAttribute('aria-expanded', 'true'); sizes();
    const hw = c.want * c.p.ratio / 2 + 8, hh = c.want / 2 + 8, b = c.body.position;
    c.bx = b.x; c.by = b.y; c.at = { x: b.x, y: b.y, a: Math.atan2(Math.sin(c.body.angle), Math.cos(c.body.angle)) }; settle();
    ghost = 0;
    if (W.reduce) return;
    const reach = Math.max(hw, hh) * 2.4;
    for (const o of cards) if (o !== c && !o.big) {
      const dx = o.body.position.x - b.x, dy = o.body.position.y - b.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0.12, 1 - d / reach) * SET.blast;
      Body.setVelocity(o.body, { x: o.body.velocity.x + dx / d * f, y: o.body.velocity.y + dy / d * f });
      Body.setAngularVelocity(o.body, (Math.random() - 0.5) * 2 * SET.spin * f / SET.blast);
    }
  }
  // where the big cards come to rest: all of each one on screen, two of them side by side (or one above the other)
  function settle() {
    const half = c => [c.want * c.p.ratio / 2 + 10, c.want / 2 + 10], inside = c => { const [x, y] = half(c); c.bx = Math.min(w - x, Math.max(x, c.bx)); c.by = Math.min(h - y, Math.max(y, c.by)); };
    bigs.forEach(inside);
    if (bigs.length < 2) return;
    const [a, b] = bigs, [ax, ay] = half(a), [bx, by] = half(b);
    if (Math.abs(a.bx - b.bx) >= ax + bx || Math.abs(a.by - b.by) >= ay + by) return;
    if ((ax + bx) * 2 <= w) { const l = a.bx < b.bx ? a : b, r = l === a ? b : a; l.bx = half(l)[0]; r.bx = w - half(r)[0]; }
    else { const t = a.by < b.by ? a : b, u = t === a ? b : a; t.by = half(t)[1]; u.by = h - half(u)[1]; }
  }
  function shrink(c) { c.big = false; bigs = bigs.filter(b => b !== c); c.el.classList.remove('big'); c.hit.setAttribute('aria-expanded', 'false'); }

  function grab(e, c) {
    if (e.button || held) return;
    c.hit.setPointerCapture(e.pointerId);
    const r = stage.getBoundingClientRect(), at = v => ({ x: v.clientX - r.left, y: v.clientY - r.top }), s = at(e);
    held = { c, moved: false, x: s.x, y: s.y, ox: s.x - c.body.position.x, oy: s.y - c.body.position.y };
    c.el.classList.add('held');
    const move = v => { const q = at(v); if (Math.hypot(q.x - s.x, q.y - s.y) > 6) held.moved = true; held.x = q.x; held.y = q.y; };
    const up = v => {
      c.hit.removeEventListener('pointermove', move); c.hit.removeEventListener('pointerup', up); c.hit.removeEventListener('pointercancel', up);
      const was = held.moved; held = null; c.el.classList.remove('held');
      if (v.type === 'pointercancel') return;
      if (!was) return toggle(c);
      if (c.big) { c.bx = c.body.position.x; c.by = c.body.position.y; c.at = { x: c.bx, y: c.by, a: c.body.angle }; settle(); return; }
      if (c.heap) return;
      const b = c.body.position;                              // swap with the card whose place is nearest
      const t = cards.filter(o => !o.heap).sort((a, o) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(o.x - b.x, o.y - b.y))[0];
      if (t && t !== c) { const n = t.order; t.order = c.order; c.order = n; arrange(false); }
    };
    c.hit.addEventListener('pointermove', move); c.hit.addEventListener('pointerup', up); c.hit.addEventListener('pointercancel', up);
  }

  function step() {
    if (ghost) ghost--;
    for (const c of cards) {
      const b = c.body, m = b.mass, isHeld = held && held.c === c && held.moved;
      if (Math.abs(c.want - c.s) > 0.3) { const n = c.s + (c.want - c.s) * SET.grow; Body.scale(b, n / c.s, n / c.s); c.s = n; }
      b.collisionFilter.mask = ghost && !c.big && !isHeld ? WALL : G | WALL;
      if (isHeld) {
        Body.setVelocity(b, { x: (held.x - held.ox - b.position.x) * 0.35, y: (held.y - held.oy - b.position.y) * 0.35 });
        Body.setAngularVelocity(b, b.angularVelocity * 0.8 - b.angle * 0.02);
        continue;
      }
      if (c.big) continue;      // big cards are placed after the physics step, below
      if (c.heap) { b.force.y += m * SET.gravity; continue; }
      const k = SET.spring * (bigs.length ? 0.22 : 1), d = bigs.length ? 0.05 : SET.damp;
      // velocities are per 1/60 s step
      Body.setVelocity(b, { x: b.velocity.x * (1 - d) + (c.x - b.position.x) * k * 3.2, y: b.velocity.y * (1 - d) + (c.y - b.position.y) * k * 3.2 });
      const loosely = bigs.length ? 0.15 : 1;
      const a = Math.atan2(Math.sin(b.angle), Math.cos(b.angle));
      Body.setAngularVelocity(b, b.angularVelocity * (1 - SET.turnDamp * loosely) - a * SET.turn * loosely);
    }
    M.Engine.update(engine, 1000 / 60);
    for (const c of bigs) {       // a big card pushes the others and is never pushed itself
      if (held && held.c === c && held.moved) continue;
      const q = c.at, go = (v, to, e) => Math.abs(to - v) < e ? to : v + (to - v) * SET.grow;
      q.x = go(q.x, c.bx, 0.2); q.y = go(q.y, c.by, 0.2); q.a = go(q.a, 0, 0.001);
      Body.setPosition(c.body, { x: q.x, y: q.y }); Body.setAngle(c.body, q.a);
      Body.setVelocity(c.body, { x: 0, y: 0 }); Body.setAngularVelocity(c.body, 0);
    }
    for (const c of cards) {      // nothing gets lost: thrown too fast through a wall = back in the middle
      const q = c.body.position;
      if (q.x < -60 || q.x > w + 60 || q.y > h + 60 || q.y < -60) { Body.setPosition(c.body, { x: w * (0.2 + 0.6 * Math.random()), y: h * 0.3 }); Body.setVelocity(c.body, { x: 0, y: 0 }); }
    }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    acc += Math.min(50, t - (last || t)); last = t;
    let n = 0; while (acc >= 1000 / 60 && n++ < 3) { step(); acc -= 1000 / 60; }
    for (const c of cards) {
      const b = c.body, cw = c.s * c.p.ratio;
      if (c.drawn !== c.s) { c.el.style.width = cw + 'px'; c.el.style.height = c.s + 'px'; c.drawn = c.s; }
      c.el.style.transform = `translate(${(b.position.x - cw / 2).toFixed(1)}px,${(b.position.y - c.s / 2).toFixed(1)}px) rotate(${b.angle.toFixed(4)}rad)`;
      const z = c.big ? 3 : held && held.c === c ? 4 : c.heap ? 1 : 2; if (c.z !== z) c.el.style.zIndex = c.z = z;
    }
    if (tick++ % 30 === 0 && !W.reduce) {
      const by = [...cards].sort((a, b) => (b.big - a.big) || (a.heap - b.heap) || a.order - b.order), max = W.phone ? 5 : 16;
      by.forEach((c, i) => W.play(c.video, i < max));
    }
  }

  function start(st, tools) {
    stage = st; w = stage.clientWidth; h = stage.clientHeight; bigs = []; held = null; last = acc = tick = 0; loose = false;
    engine = M.Engine.create({ positionIterations: 10, velocityIterations: 8 }); engine.gravity.scale = 0;
    const btns = [['all', 'All'], ['featured', 'Featured'], ['collections', 'Collections'], ['archive', 'Archive']].map(([k, t]) => {
      const b = W.button(t); b.onclick = () => { sec = k; loose = false; press(); clear(); arrange(true); }; b.k = k; return b;
    });
    const drop = W.button('Drop'); drop.onclick = () => { loose = !loose; press(); clear(); arrange(false); };
    const sel = W.el('select', 'btn'); sel.setAttribute('aria-label', 'Sort by');
    Object.keys(SORTS).forEach(k => sel.append(new Option(k, k))); sel.value = sort;
    const order = () => { const k = SORTS[sort]; [...cards].sort((a, b) => k ? a.p[k] - b.p[k] : WERK.indexOf(a.p) - WERK.indexOf(b.p)).forEach((c, i) => { c.order = i; }); };
    sel.onchange = () => { sort = sel.value; loose = false; press(); clear(); order(); arrange(true); };
    const press = () => { btns.forEach(b => b.setAttribute('aria-pressed', !loose && b.k === sec)); drop.setAttribute('aria-pressed', loose); };
    const clear = () => [...bigs].forEach(shrink);
    tools.append(...btns, sel, drop); press();
    w = stage.clientWidth; h = stage.clientHeight;      // the buttons may have changed the height
    build(); setWalls(); order(); arrange(true);
    ro = new ResizeObserver(() => { if (stage.clientWidth === w && stage.clientHeight === h) return; w = stage.clientWidth; h = stage.clientHeight; clear(); setWalls(); arrange(true); });
    ro.observe(stage);
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); ro.disconnect(); cards.forEach(c => c.video.pause()); M.Engine.clear(engine); cards = []; walls = []; }
  W.layouts.filter = { start, stop };
})();
