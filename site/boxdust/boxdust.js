/* Box Dust & Beyond: settings for the reel card (site/reelcard/reelcard.js). All 16:9, one clip per row.
   Clips: busket boxdust/clips/<name>.mp4 (960x540; sources in E:\archive_vids_QBC_stuff\box beyond the dust).
   'vimeo:<id>' = plays from Vimeo until Steve downloads it; then encode + upload and swap in the name.
   Edit items below: one per line, top to bottom = order in the card. Alt+Up/Down moves a line; // in front hides it.
   [ 'a', 'b', 'c' ] = its own row (small). File names show on the card with ?names in the page address. */
(() => {
  window.ReelCards = window.ReelCards || {};
  window.ReelCards.boxdust = {
    title: 'Box Dust & Beyond',
    base: 'https://media.smacadams.com/boxdust/',
    reel: 'boxreel2.mp4',                // vimeo 1053479504, 1280x720, 14 s, 6.2 MB
    reelPhone: 'boxreel2-360p.mp4',      // 640x360, 3.4 MB
    wide: true,
    perRow: 1,
    links: [
      ['full video (3:34) on Vimeo', 'https://vimeo.com/396827331'],
      ['interview on YouTube', 'https://www.youtube.com/watch?v=D_VbJBw4HKY'],
    ],
    items: [
      'vimeo:939451328',               // green_double
      'vimeo:939466890',               // greyface_revpre
      'vimeo:939451821',               // haripre
      'vimeo:939454081',               // popsboxdust_1
      'goopfacepre',
      'sftface',
      'vimeo:939456594',               // bvface
      'gltchrdbl_v2',
      'rnbwrd',
      'lugzandtwo',
      // "might not use or make small"
      ['renbropre', 'vimeo:939455776', 'bklfec'],   // middle = munypre
    ],
  };
})();
