# NOW (read first, update before you finish)

## How chats are split (Steve, 2026-12-14)
- `CONTENT.md` exists (2026-12-14): every Werk tile, its source (vimeo id / file) and status. Steve may still move things around ("subject to change").
- Then **one chat per project** (its thumb + card + Work entry together). The chat ends by updating that project's line in `CONTENT.md`, then commit + push.
- Shared things (card engine, Work grid, home page) get their own chat; don't change them in passing during a project chat.
- If a chat gets summarized, finish the step, write it down here, start fresh.

## In progress
- Rebuilding smacadams.com as this site. Home = lapface (red) + doors **WERK** (hover "stuff i made") / **LAB** ("stuff i'm making") / Writing Robot / Web Experiments.
- **WERK** page `site/werk/` (/work/ 301s there via `site/_redirects`): 01 Featured (labelled rows, top row biggest), 02 Collections, 03 Archive (small squares). Mostly plain loops in `site/werk/media/`; Krang, Cold Brew, Rebelle open cards. Each piece's card/content = its own chat; see CONTENT.md.
- St00pid chat (2026-12-15): **card built + deployed to workers.dev**, waiting on Steve to look and pick which clips go. Code `site/stoopid/stoopid.js` + `.css` (own dialog, not basiccard; tokens `--st-*` in werk's design block). Werk tile "St00pid reel" is the button. Reel = busket `stoopid/stoopidreel4.mp4` (desktop) / `stoopidreel4-540p.mp4` (phones); 25 clips `stoopid/clips/<name>.mp4`, numbered labels on for picking (remove the `<span>` labels after). Contact sheet `E:\archive_vids_QBC_stuff\st00pids\clips_contact.png`. Hover graphic done 2026-12-15: `site/stoopid/hover.svg`, grouped by Steve's Figma layers (file "sslect", frame st00pHover, node 1629:2440; Figma connector works), injected over the tile, layers land staggered (timing vars `--st-hov-*`). Copy is Steve's (only title + "full piece (2:52) on Vimeo" link now).
- Needs from Steve: Therman Merman clip (not found); name for the shatSideStack piece.

## Waiting on Steve
- Cloudflare â†’ Workers & Pages â†’ smacadams â†’ Settings â†’ Builds â†’ Connect `ssmac19/smacadams`, branch main (repo pushed 2026-12-14).
- Fresh Webstudio export of smacadams.com before cutover (archive repo is Dec 2025; pages made since are missing). Needs a Webstudio share link with build access for `webstudio` CLI.
- Look at home full-screen on a wide monitor: at `--face-scale: 1.53` the clip may not reach the sides (faint seam stripes). Fix if seen.
- OK to move thumb + card sources into `E:\smacadams\work\<project>\`.

## Done (newest first)
- 2026-12-19: `site/home-embed.html`: the home page as one Webstudio HTML Embed (lone element on the smacadams.com home page; WERK → https://smacadams.com/werk). Hand-written copy of site/index.html with ssmh- prefixed classes: keep the two in step. Face video now also on busket `home/lapface-v5.mp4`.
- 2026-12-17: `site/reelcard/opener-embed.html` (generated): paste once into any page (Webstudio), loads the card engine from workers.dev; then any element with data-reelcard="boxdust"/"stoopid" opens the card (no Webstudio Dialog needed). Engine ✕ now written as \u2715 (showed as mojibake on pages without UTF-8).
- 2026-12-17: Box Dust stills swapped for 1920 frames (Drive "hermes stills seq" download + "stills from basement"), new rows under sftface, bvface, glitch, and the bottom small row; picks sheet `boxdust_web\stills-sorted.jpg`. Reel now boxreel3 (vimeo 1136237951, the edit with the green part). Box Dust card-embed needs re-pasting in Webstudio.
- 2026-12-17: Box Dust stills: rows of small 3:2 thumbs under their clips (gren, boxgrey, hair, pops, goo, minecraft→rnbwrd, lugz), click = lightbox (arrows step, Esc closes picture first). Engine: `lightbox`, `stillThumbs`, '' = empty cell, rows of only stills get .rc-stills; tokens --rc-stills-gap/-pull, --rc-lb-bg. Generator copies the lightbox function from reelcard.js. Stills on busket `boxdust/stills/` + `stills/sm/`. No glitch still exists yet (gltchrdbl_v2 has none). Re-paste Box Dust card-embed in Webstudio.
- 2026-12-17: Generator now `tools/reelcard-html.mjs` (St00pid + Box Dust): card.html, card-embed.html, thumb.html per project (+ St00pid thumb-drip, hover-embed). Scroll bar moved into reelcard.css, colours per card (`--st-scroll-*`, `--bd-scroll-*`; reelcard.js adds class rc-<name>); new `site/boxdust/boxdust.css`. Empty `site/boxdustbeyond` removed. Note for other chats: `E:\webExperiments\NOTE-from-smacadams.md` + shared web.md.
- 2026-12-17: `site/stoopid/card-embed.html` (15 KB): St00pid card for a Webstudio Dialog's HTML Embed. Styles scoped to .st00p-card, close buttons send Escape (closes the dialog), font from workers.dev (CORS in `site/_headers`). Steve is setting up the Webstudio st00pid page with it + hover-embed.
- 2026-12-17: hover-embed.html is now 5.7 KB (Webstudio HTML Embed max 50,000 chars): styles + a script that loads hover.svg from workers.dev; `site/_headers` lets other sites load it (CORS). Needs updating if the site moves off workers.dev.
- 2026-12-17: `site/stoopid/hover-embed.html` = St00pid hover text only (transparent, no video), paste into any div with position: relative. Dots faster (`--st-dot-dur` 240ms).
- 2026-12-17: Werk St00pid hover (stoopid.css): top/bottom STOOPID now bleed in (wipe down / up, `--st-hov-bleed`), dots push out from centre with a flicker in scrambled order (`--st-dot-dur`, per-dot `--dx` measured from hover.svg). Big black + small white sets still scale in. thumb.html shows the same; thumb-drip.html = all-wipe alternative.
- 2026-12-17: `site/stoopid/thumb-drip.html`: alternate hover (`hover-drip.css`, tokens `--st-drip-*`): wipes, top STOOPID drips top-down, bottom grows up, black + white middle sets open from centre. Steve to pick between it and the Werk hover. Also fixed: hover layer delays were overridden (all 4 landed at once) in stoopid.css too; now staggered on Werk.
- 2026-12-17: Standalone St00pid pages: `site/stoopid/card.html` (card as plain HTML) + `thumb.html` (tile + hover, links to card.html). Styles inlined, work from file://. Generated from stoopid.js + css by `node tools/reelcard-html.mjs`: rerun after editing those. (Pale clips are the real colours, not a screenshot problem.)
- 2026-12-17: Paths in `site/werk/index.html`, home door and `stoopid.js` hover fetch made relative (were `/stoopid/...`), so VS Code Live Preview (serves from repo root, page at `/site/werk/`) shows the St00pid hover + card. Keep new paths relative.
- 2026-12-17: Checked: live workers.dev /werk/ + St00pid/reelcard/boxdust files match `site/` byte for byte; git = origin. Reel + 25 clips also local in `E:\archive_vids_QBC_stuff\st00pids\` (clips_web). Nothing was edited outside this repo.
- 2026-12-15: **Reel card shared** (`site/reelcard/reelcard.{js,css}`): St00pid + Box Dust are settings files (`site/stoopid/stoopid.js`, `site/boxdust/boxdust.js`, items list in each). Tokens `--rc-*` in werk's design block. Box Dust card: boxreel2 pinned, 16:9 one per row, links full video + YouTube interview; all 13 clips on busket `boxdust/clips/` (checked all load).
- 2026-12-15: St00pid: Steve's rows; file-name labels only with `?names` in the address (or local); album-cover logo strips scroll (`--st-marquee`); close button at the bottom. Steve still deciding on bazz1/bazz3.
- 2026-12-15: St00pid card order = live smacadams.com/st00pid (loops in place of its stills; album covers 4album2/zouj1 kept as images; rows of 2, [..] = own row). Unplaced clips sit below a marker in ITEMS for Steve to cut.
- 2026-12-15: St00pid hover graphic (Figma layers, staggered).
- 2026-12-15: St00pid card (reel pinned, clips scroll), `site/.assetsignore` keeps `stoopid/*.txt` off the site.
- 2026-12-14: WERK page laid out (thumbs only), 21 loops cut from Vimeo/busket/E:\rxr; CONTENT.md started; home doors renamed.
- 2026-12-14: GitHub repo `ssmac19/smacadams` (new; the old archive is `smacadamsWebstudio`, formerly named smacadams). Ctrl+Shift+B = commit + push. Steve added the workers.dev domain to Vimeo embed privacy.
- 2026-12-14: git repo started; Work page; favicon set (S logo); lapface background full height.
- 2026-12-14: background swapped to lapface-v5 (vimeo 1199005564, same edit as v4, face smaller); `--face-scale: 1.53` makes it match v4 size. Steve compared side by side and picked v5 scaled (fills the screen, hides the red seam at the clip edges). v4 file kept in site/media for going back.


