/* Box Dust & Beyond: settings for the reel card (site/reelcard/reelcard.js). All 16:9, one clip per row.
   Clips: busket boxdust/clips/<name>.mp4 (960x540; sources in E:\archive_vids_QBC_stuff\box beyond the dust).
   'vimeo:<id>' also works (plays from Vimeo) for a clip not on busket yet.
   Edit items below: one per line, top to bottom = order in the card. Alt+Up/Down moves a line; // in front hides it.
   [ 'a', 'b', 'c' ] = its own row (small). File names show on the card with ?names in the page address.
   Stills: busket boxdust/stills/<name>.jpg (big, lightbox) + stills/sm/<name>.jpg (thumbs); sources in
   E:\archive_vids_QBC_stuff\box beyond the dust\bdst stills 2025, web copies in boxdust_web\stills.
   A row of stills goes under its clip; '' keeps an empty cell so short rows stay left-aligned. */
(() => {
  window.ReelCards = window.ReelCards || {};
  window.ReelCards.boxdust = {
    title: 'Box Dust & Beyond',
    base: 'https://media.smacadams.com/boxdust/',
    reel: 'boxreel2.mp4',                // vimeo 1053479504, 1280x720, 14 s, 6.2 MB
    reelPhone: 'boxreel2-360p.mp4',      // 640x360, 3.4 MB
    wide: true,
    perRow: 1,
    lightbox: true,
    stillThumbs: 'stills/sm/',
    links: [
      ['full video (3:34) on Vimeo', 'https://vimeo.com/396827331'],
      ['interview on YouTube', 'https://www.youtube.com/watch?v=D_VbJBw4HKY'],
    ],
    items: [
      'green_double',
      ['still:gren1', 'still:gren2', 'still:gren3'],
      'greyface_revpre',
      ['still:boxgrey0', 'still:boxgrey1', 'still:boxgrey2'],
      'haripre',
      ['still:hair1', '', ''],
      'popsboxdust_1',
      ['still:pops0', 'still:pops1', ''],
      'goopfacepre',
      ['still:goo1', '', ''],                 // whitegreygoo
      'sftface',
      'bvface',
      'gltchrdbl_v2',                         // no glitch still yet
      'rnbwrd',
      ['still:minecraft1', '', ''],
      'lugzandtwo',
      ['still:lugz1', '', ''],
      // "might not use or make small"
      ['renbropre', 'munypre', 'bklfec'],
    ],
  };
})();
