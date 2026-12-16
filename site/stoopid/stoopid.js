/* St00pid card. Any element with data-stoopid opens it.
   Everything is built on open and removed on close, so nothing keeps loading or playing after.
   Clips: busket stoopid/clips/<name>.mp4 (720 sq), stills: stoopid/stills/<name>.jpg. Edit ITEMS below. */
(() => {
  const BASE = 'https://media.smacadams.com/stoopid/';
  const REEL = BASE + 'stoopidreel4.mp4';          // 1080 sq, 13.5 MB
  const REEL_PHONE = BASE + 'stoopidreel4-540p.mp4'; // 540 sq, 5.2 MB; same breakpoint as stoopid.css
  const PHONE = '(max-width: 820px)';
  const FULL = 'https://vimeo.com/539842113';
  // Top to bottom = order on the page (same as the old smacadams.com/st00pid, Dec 2026).
  // One item per line. Alt+Up/Down moves a line; // in front hides it.
  //   'name'          loop from busket stoopid/clips/name.mp4 (contact sheet: E:\archive_vids_QBC_stuff\st00pids\clips_contact.png)
  //   'still:name'    image from busket stoopid/stills/name.jpg
  //   'https://...'   any other mp4
  // Items pair up two per row. [ 'a', 'b', 'c' ] = its own row of three. An odd one out gets a row to itself.
  const GLITCHWALK = 'https://media.smacadams.com/st00p_glitchwalkguts2.mp4';
  const ITEMS = [
    'lennon_stupid',
    'tapeface_stupid',
    'turnspin_longer',             // live page: still thumb_(42)
    'side2spin_st00p_vidthumb',    // live page: still sidewalk_bluface
    'slvmac',
    'thksleev_short_1',            // live page: still 11sleever
    'hrtbeat',
    'sway',
    'still:4album2',               // album covers
    'still:zouj1',
    ['tatsall3'],                  // own row (live page: 3 tattoo stills in a row)
    'runway1',                     // live page: still 20stylewalk
    'runway_shades',
    'purpuke2',                    // live page: still 15pukeface
    'purpuke3',
    ['bootswdafur', 'bouncehat', GLITCHWALK],
    // ---- not on the live page: delete or move up ----
    'bazz1',
    'bazz3',
    'fasterspin',
    'redplaface3',
    'slvmacpt2_framesamp',
    'sqwglyfc',
    'swayclose',
    'thkslev_med',
    'thkslev_wide',
    'wubberhed',
  ];

  let dlg = null, io = null, opener = null;

  function vid(src) {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    if (src) v.src = src;
    return v;
  }

  function tile(it) {
    const box = document.createElement('div');
    box.className = 'st-clip';
    const label = document.createElement('span');
    if (it.startsWith('still:')) {
      const name = it.slice(6);
      const img = document.createElement('img');
      img.src = BASE + 'stills/' + name + '.jpg'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      box.append(img); label.textContent = name;
    } else {
      const url = it.startsWith('http') ? it : BASE + 'clips/' + it + '.mp4';
      const v = vid();
      v.dataset.src = url;
      box.append(v); io.observe(v);
      label.textContent = it.startsWith('http') ? url.split('/').pop().replace('.mp4', '') : it;
    }
    box.append(label);
    return box;
  }

  function open(from) {
    if (dlg) return;
    opener = from;
    dlg = document.createElement('dialog');
    dlg.className = 'st-card';
    dlg.setAttribute('aria-label', 'St00pid');
    dlg.innerHTML =
      '<button class="st-close" type="button" aria-label="Close">close ✕</button>' +
      '<div class="st-reel"><h2 class="st-title">St00pid</h2></div>' +
      '<div class="st-scroll"><div class="st-grid"></div></div>';

    const reel = vid(matchMedia(PHONE).matches ? REEL_PHONE : REEL);
    reel.preload = 'auto';
    dlg.querySelector('.st-title').before(reel);
    const link = document.createElement('a');
    link.className = 'st-link'; link.href = FULL; link.target = '_blank'; link.rel = 'noopener';
    link.textContent = 'full piece (2:52) on Vimeo';
    dlg.querySelector('.st-reel').append(link);

    const scroll = dlg.querySelector('.st-scroll');
    const grid = dlg.querySelector('.st-grid');
    io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else v.pause();
    }), { root: scroll, rootMargin: '300px 0px' });

    // group into rows: singles pair up, an array is its own row
    const rows = []; let pair = [];
    ITEMS.forEach(it => {
      if (Array.isArray(it)) { if (pair.length) rows.push(pair); pair = []; rows.push(it); }
      else { pair.push(it); if (pair.length === 2) { rows.push(pair); pair = []; } }
    });
    if (pair.length) rows.push(pair);

    rows.forEach(row => {
      const r = document.createElement('div');
      r.className = 'st-row st-row-' + row.length;
      row.forEach(it => r.append(tile(it)));
      grid.append(r);
    });

    dlg.querySelector('.st-close').onclick = close;
    dlg.addEventListener('close', teardown);
    document.body.append(dlg);
    document.documentElement.classList.add('st-lock');
    dlg.showModal();
    reel.play().catch(() => {});
  }

  function close() { if (dlg && dlg.open) dlg.close(); }

  function teardown() {          // Esc and the button both land here
    if (!dlg) return;
    io.disconnect();
    dlg.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    dlg.remove(); dlg = null; io = null;
    document.documentElement.classList.remove('st-lock');
    if (opener) opener.focus({ preventScroll: true });
  }

  // hover graphic: inline so stoopid.css can move its layers (an <img> can't be styled from outside)
  const tiles = document.querySelectorAll('[data-stoopid]');
  if (tiles.length) fetch('/stoopid/hover.svg').then(r => r.ok ? r.text() : '').then(svg => {
    if (svg) tiles.forEach(t => t.insertAdjacentHTML('beforeend', svg));
  }).catch(() => {});

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-stoopid]');
    if (t) { e.preventDefault(); open(t); }
  });
})();
