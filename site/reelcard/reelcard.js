/* Reel card: a reel that stays put + a scrolling column of clips. Used by St00pid and Box Dust (Werk page).
   Each project is one settings file that adds itself to window.ReelCards (see site/stoopid/stoopid.js,
   site/boxdust/boxdust.js). Any element with data-reelcard="<name>" opens that card; the card gets class rc-<name> (per-project styles, e.g. scroll bar colours).
   Everything is built on open and removed on close, so nothing keeps loading or playing after.

   Settings:
     title     heading under the reel (desktop)
     base      busket folder, e.g. 'https://media.smacadams.com/stoopid/'
     reel      reel file in base (desktop); reelPhone: lighter copy for phones
     wide      true = 16:9 reel and clips (default square)
     perRow    2 (default) = single items pair up; 1 = one per row, full width
     links     [['text', 'https://...'], ...] under the reel
     covers    still names that get a scrolling logo strip (styles in the project's css)
     lightbox  true = stills open big on click (arrows step, Esc/click closes); a row of only stills gets
               class rc-stills (small 3:2 thumbs, sits close under the clip above)
     stillThumbs  folder in base for small copies of the stills, e.g. 'stills/sm/' (default 'stills/')
     items     top to bottom, one per line:
                 'name'          loop from <base>clips/name.mp4
                 'still:name'    image from <base>stills/name.jpg
                 'vimeo:123'     Vimeo player (for clips not on busket yet)
                 'https://...'   any other mp4
                 ['a', 'b', 'c'] its own row (three = small); '' = empty cell

   File-name labels show only with ?names in the page address, or when run locally. */
(() => {
  const PHONE = '(max-width: 820px)';    // same breakpoint as reelcard.css
  const NAMES = new URLSearchParams(location.search).has('names') || ['localhost', '127.0.0.1'].includes(location.hostname);
  window.ReelCards = window.ReelCards || {};

  let dlg = null, io = null, opener = null;

  function vid(src) {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    if (src) v.src = src;
    return v;
  }

  function tile(it, cfg) {
    const big = cfg.lightbox && it.startsWith('still:');
    const box = document.createElement(big ? 'button' : 'div');
    box.className = 'rc-clip';
    if (!it) { box.classList.add('rc-empty'); return box; }
    const label = document.createElement('span');
    if (it.startsWith('still:')) {
      const name = it.slice(6);
      const img = document.createElement('img');
      img.src = cfg.base + (big && cfg.stillThumbs || 'stills/') + name + '.jpg'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      if (big) { box.type = 'button'; box.dataset.big = cfg.base + 'stills/' + name + '.jpg'; box.setAttribute('aria-label', 'Show picture big'); }
      box.append(img); label.textContent = name;
      if ((cfg.covers || []).includes(name)) {
        box.classList.add('rc-cover', 'rc-cover-' + name);
        const strip = document.createElement('div');
        strip.className = 'rc-strip';
        strip.append(document.createElement('div'));
        box.append(strip);
      }
    } else if (it.startsWith('vimeo:')) {
      const id = it.slice(6);
      const f = document.createElement('iframe');
      f.dataset.src = 'https://player.vimeo.com/video/' + id + '?background=1&dnt=1';
      f.title = ''; f.allow = 'autoplay; fullscreen';
      box.append(f); io.observe(f);
      label.textContent = 'vimeo ' + id;
    } else {
      const url = it.startsWith('http') ? it : cfg.base + 'clips/' + it + '.mp4';
      const v = vid();
      v.dataset.src = url;
      box.append(v); io.observe(v);
      label.textContent = it.startsWith('http') ? url.split('/').pop().replace('.mp4', '') : it;
    }
    box.append(label);
    return box;
  }

  function rowsOf(items, perRow) {      // singles group perRow at a time; an array is its own row
    const rows = []; let run = [];
    items.forEach(it => {
      if (Array.isArray(it)) { if (run.length) rows.push(run); run = []; rows.push(it); }
      else { run.push(it); if (run.length === perRow) { rows.push(run); run = []; } }
    });
    if (run.length) rows.push(run);
    return rows;
  }

  function open(from, cfg, name) {
    if (dlg) return;
    opener = from;
    const perRow = cfg.perRow || 2;
    dlg = document.createElement('dialog');
    dlg.className = 'rc-card rc-' + name + (cfg.wide ? ' rc-wide' : '') + (NAMES ? ' rc-names' : '');
    dlg.setAttribute('aria-label', cfg.title);
    dlg.innerHTML =
      '<button class="rc-close" type="button" aria-label="Close">close \u2715</button>' +
      '<div class="rc-reel"><h2 class="rc-title"></h2><div class="rc-links"></div></div>' +
      '<div class="rc-scroll"><div class="rc-grid"></div><div class="rc-links rc-foot"></div>' +
      '<button class="rc-done" type="button">close</button></div>';
    dlg.querySelector('.rc-title').textContent = cfg.title;

    const reel = vid(cfg.base + (matchMedia(PHONE).matches && cfg.reelPhone ? cfg.reelPhone : cfg.reel));
    reel.preload = 'auto';
    dlg.querySelector('.rc-title').before(reel);
    (cfg.links || []).forEach(([text, href]) => {
      const a = document.createElement('a');
      a.className = 'rc-link'; a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text;
      dlg.querySelector('.rc-reel .rc-links').append(a);
      dlg.querySelector('.rc-foot').append(a.cloneNode(true));   // phones: links sit above the bottom close
    });

    const scroll = dlg.querySelector('.rc-scroll');
    const grid = dlg.querySelector('.rc-grid');
    io = new IntersectionObserver(es => es.forEach(e => {
      const m = e.target;
      if (m.tagName === 'IFRAME') { if (e.isIntersecting && !m.src) m.src = m.dataset.src; return; }
      if (e.isIntersecting) { if (!m.src) m.src = m.dataset.src; m.play().catch(() => {}); }
      else m.pause();
    }), { root: scroll, rootMargin: '300px 0px' });

    rowsOf(cfg.items, perRow).forEach(row => {
      const r = document.createElement('div');
      r.className = 'rc-row rc-row-' + (row.length === 1 && perRow === 1 ? 'full' : row.length) +
        (cfg.lightbox && row.every(it => !it || it.startsWith('still:')) ? ' rc-stills' : '');
      row.forEach(it => r.append(tile(it, cfg)));
      grid.append(r);
    });

    dlg.querySelector('.rc-close').onclick = close;
    dlg.querySelector('.rc-done').onclick = close;
    dlg.addEventListener('close', teardown);
    if (cfg.lightbox) lightbox(dlg);
    document.body.append(dlg);
    document.documentElement.classList.add('rc-lock');
    dlg.showModal();
    reel.play().catch(() => {});
  }

  /* lightbox start: tools/reelcard-html.mjs copies this function into the standalone pages, so keep it plain ES5 */
  function lightbox(card) {
    var lb = document.createElement('div'), list = [], at = 0, from = null;
    lb.className = 'rc-lb'; lb.hidden = true;
    lb.innerHTML = '<img alt=""><button class="rc-lb-x" type="button" aria-label="Close picture">\u2715</button>';
    card.append(lb);
    var img = lb.querySelector('img');
    function show(i) { at = (i + list.length) % list.length; img.src = list[at].dataset.big; }
    function hide() { lb.hidden = true; img.removeAttribute('src'); if (from) from.focus({ preventScroll: true }); }
    card.addEventListener('click', function (e) {
      if (!lb.hidden) { hide(); return; }                     // any click on the big picture closes it
      var c = e.target.closest('.rc-clip[data-big]');
      if (!c) return;
      list = [].slice.call(card.querySelectorAll('.rc-clip[data-big]'));
      from = c; show(list.indexOf(c)); lb.hidden = false; lb.querySelector('button').focus();
    });
    // capture on window, before the card's own Esc (dialog cancel, or the Webstudio dialog's listener)
    window.addEventListener('keydown', function key(e) {
      if (!card.isConnected) { window.removeEventListener('keydown', key, true); return; }
      if (lb.hidden) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowRight') show(at + 1);
      else if (e.key === 'ArrowLeft') show(at - 1);
      else return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
  }
  /* lightbox end */

  function close() { if (dlg && dlg.open) dlg.close(); }

  function teardown() {          // Esc and both close buttons land here
    if (!dlg) return;
    io.disconnect();
    dlg.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    dlg.querySelectorAll('iframe').forEach(f => f.removeAttribute('src'));
    dlg.remove(); dlg = null; io = null;
    document.documentElement.classList.remove('rc-lock');
    if (opener) opener.focus({ preventScroll: true });
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-reelcard]');
    const cfg = t && window.ReelCards[t.dataset.reelcard];
    if (cfg) { e.preventDefault(); open(t, cfg, t.dataset.reelcard); }
  });
})();
