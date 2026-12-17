/* St00pid: settings for the reel card (site/reelcard/reelcard.js) + the hover graphic on its Werk tile.
   Clips: busket stoopid/clips/<name>.mp4 (720 sq; contact sheet E:\archive_vids_QBC_stuff\st00pids\clips_contact.png),
   stills: stoopid/stills/<name>.jpg. Edit items below: one per line, top to bottom = order in the card.
   Alt+Up/Down moves a line; // in front hides it. Singles pair up; [ 'a', 'b', 'c' ] = its own row (small).
   File names show on the card with ?names in the page address. */
(() => {
  const GLITCHWALK = 'https://media.smacadams.com/st00p_glitchwalkguts2.mp4';
  window.ReelCards = window.ReelCards || {};
  window.ReelCards.stoopid = {
    title: 'St00pid',
    base: 'https://media.smacadams.com/stoopid/',
    reel: 'stoopidreel4.mp4',            // 1080 sq, 13.5 MB
    reelPhone: 'stoopidreel4-540p.mp4',  // 540 sq, 5.2 MB
    links: [['full piece (2:52) on Vimeo', 'https://vimeo.com/539842113']],
    covers: ['4album2', 'zouj1'],        // album covers: their logo strip scrolls (stoopid.css)
    items: [
      'lennon_stupid',
      'tapeface_stupid',
      'turnspin_longer',
      'side2spin_st00p_vidthumb',
      'slvmac',
      'thksleev_short_1',
      ['sway', 'hrtbeat', 'swayclose'],
      'still:4album2',               // album covers (logo strip scrolls, see covers above)
      'still:zouj1',
      'tatsall3',
      'sqwglyfc',
      ['still:17tat2', 'still:18tat3', 'still:19tat4'],
      'runway1',
      'runway_shades',
      'purpuke2',
      'purpuke3',
      ['bootswdafur', GLITCHWALK, 'fasterspin'],
      'bazz1',
      'bazz3',
      'still:sidewalk_bluface',
      'still:thumb42',
      'bouncehat',
      'wubberhed',
      // removed 2026-12-15 (still on busket): thkslev_wide, thkslev_med, slvmacpt2_framesamp, redplaface3
      ],
  };

  // hover graphic: inline so stoopid.css can move its layers (an <img> can't be styled from outside)
  const tiles = document.querySelectorAll('[data-stoopid]');
  if (tiles.length) fetch(new URL('hover.svg', document.currentScript.src)).then(r => r.ok ? r.text() : '').then(svg => {
    if (svg) tiles.forEach(t => t.insertAdjacentHTML('beforeend', svg));
  }).catch(() => {});
})();
