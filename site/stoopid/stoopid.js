/* St00pid card. Any element with data-stoopid opens it.
   Everything is built on open and removed on close, so nothing keeps loading or playing after.
   Clips: busket stoopid/clips/<name>.mp4 (720 sq). Trim the list below to drop clips. */
(() => {
  const BASE = 'https://media.smacadams.com/stoopid/';
  const REEL = BASE + 'stoopidreel4.mp4';          // 1080 sq, 13.5 MB
  const REEL_PHONE = BASE + 'stoopidreel4-540p.mp4'; // 540 sq, 5.2 MB; same breakpoint as stoopid.css
  const PHONE = '(max-width: 820px)';
  const FULL = 'https://vimeo.com/539842113';
  // One clip per line, top to bottom = order on the page. Alt+Up/Down moves a line; // in front hides it.
  // Number = contact sheet E:\archive_vids_QBC_stuff\st00pids\clips_contact.png
  const CLIPS = [
    'side2spin_st00p_vidthumb',    // 13
    'turnspin_longer',             // 24
    'slvmac',                      // 14
    'thksleev_short_1',            // 21
    'sway',                        // 17
    'hrtbeat',                     // 6
    'tatsall3',                    // 20
    'runway1',                     // 11
    'runway_shades',               // 12
    'purpuke2',                    // 8
    'purpuke3',                    // 9
    'bootswdafur',                 // 3
    'bouncehat',                   // 4
    'fasterspin',                  // 5
    // ---- not in Steve's layout screenshot (2026-12-15): delete or move up ----
    'bazz1',                       // 1
    'bazz3',                       // 2
    'lennon_stupid',               // 7
    'redplaface3',                 // 10
    'slvmacpt2_framesamp',         // 15
    'sqwglyfc',                    // 16
    'swayclose',                   // 18
    'tapeface_stupid',             // 19
    'thkslev_med',                 // 22
    'thkslev_wide',                // 23
    'wubberhed',                   // 25
  ];

  let dlg = null, io = null, opener = null;

  function vid(src) {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    if (src) v.src = src;
    return v;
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

    CLIPS.forEach(name => {
      const box = document.createElement('div');
      box.className = 'st-clip';
      const v = vid();
      v.dataset.src = BASE + 'clips/' + name + '.mp4';
      const label = document.createElement('span');
      label.textContent = name;
      box.append(v, label);
      grid.append(box);
      io.observe(v);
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
