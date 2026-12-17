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
    reel: 'boxreel3.mp4',                // vimeo 1136237951 'boxreel r2adgr3nCopy01' (with the green part), 1920x1080, 12 s, 8.8 MB, stream copied
    reelPhone: 'boxreel3-540p.mp4',      // 960x540, 3.6 MB. Old reel (boxreel2*.mp4) still on busket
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
      ['still:grn1', 'still:grn2', 'still:gren2'],
      'greyface_revpre',
      ['still:grey1', 'still:grey2', 'still:grey3'],
      'haripre',
      ['still:hair2', 'still:hair3', ''],
      'popsboxdust_1',
      ['still:pop1', 'still:pop2', ''],
      'goopfacepre',
      ['still:goo2', 'still:goo3', ''],
      'sftface',
      ['still:sft1', 'still:sft2', 'still:sft3'],
      'bvface',
      ['still:bv1', 'still:bv2', 'still:bv3'],
      'gltchrdbl_v2',
      ['still:glt1', 'still:glt2', 'still:glt3'],
      'rnbwrd',
      ['still:rnb1', 'still:rnb2', 'still:minecraft1'],
      'lugzandtwo',
      ['still:lugz2', 'still:lugz3', ''],
      // "might not use or make small"
      ['renbropre', 'munypre', 'bklfec'],
      ['still:ren1', 'still:ren2', 'still:bkl1'],
    ],
  };
})();
