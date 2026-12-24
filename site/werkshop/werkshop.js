/* Shared by every layout: switching by #name, opening pieces, and playing only a few clips at a time.
   A layout = Werkshop.layouts.<name> = { start(stage, tools), stop() }. */
window.Werkshop = (() => {
  const layouts = {}, stage = document.getElementById('stage'), tools = document.getElementById('tools');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 720;
  let now = null;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const button = (text, cls) => { const b = el('button', cls || 'btn', text); b.type = 'button'; return b; };

  // still + clip; the clip has no src until it is first asked to play
  function media(p) {
    const img = el('img'); img.src = 'stills/' + p.id + '.jpg'; img.alt = ''; img.draggable = false;
    const v = el('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; if (p.src) v.dataset.src = p.src;
    v.addEventListener('playing', () => v.classList.add('on'));
    return [img, v];
  }
  function play(v, on) {
    if (!v.dataset.src) return;      // a still only (Drawings)
    if (!on) { if (!v.paused) v.pause(); return; }
    if (!v.src) v.src = v.dataset.src;
    if (v.paused) v.play().catch(() => {});
  }

  function open(p) {
    const [kind, name] = p.open.split(':');
    if (kind === 'page') { location.href = name; return; }
    const t = kind && document.querySelector(`.openers [data-${kind === 'card' ? 'card' : 'reelcard'}="${name}"]`);
    if (t) t.click(); else view(p);
  }

  let dlg = null;
  function view(p) {
    if (!dlg) {
      dlg = el('dialog', 'viewer');
      const v = el('video'); v.muted = v.loop = v.playsInline = true;
      const foot = el('div', 'viewer-foot'), name = el('h2', 'viewer-name'), g = el('div', 'group');
      const prev = button('Previous'), next = button('Next'), close = button('Close');
      g.append(prev, next, close); foot.append(name, g); dlg.append(v, foot); document.body.append(dlg);
      const clips = WERK.filter(p => p.src), step = d => show(clips[(clips.indexOf(dlg.piece) + d + clips.length) % clips.length]);
      const show = dlg.show2 = q => { dlg.piece = q; name.textContent = q.name; v.poster = 'stills/' + q.id + '.jpg'; v.src = q.src; v.controls = reduce; if (!reduce) v.play().catch(() => {}); };
      prev.onclick = () => step(-1); next.onclick = () => step(1); close.onclick = () => dlg.close();
      dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
      dlg.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); });
    }
    dlg.show2(p); dlg.showModal();
  }

  function go() {
    let name = location.hash.slice(1); if (!layouts[name]) name = 'filter';
    if (now) now.stop();
    stage.replaceChildren(); tools.replaceChildren();
    document.body.className = 'is-' + name;
    document.querySelectorAll('.bar nav a').forEach(a => a.getAttribute('href') === '#' + name ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    now = layouts[name]; now.start(stage, tools);
  }
  addEventListener('hashchange', go);
  return { layouts, go, open, media, play, el, button, reduce, phone };
})();
