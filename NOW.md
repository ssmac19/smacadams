# NOW (read first, update before you finish)

## How chats are split (Steve, 2026-12-14)
- `CONTENT.md` exists (2026-12-14): every Werk tile, its source (vimeo id / file) and status. Steve may still move things around ("subject to change").
- Then **one chat per project** (its thumb + card + Work entry together). The chat ends by updating that project's line in `CONTENT.md`, then commit + push.
- Shared things (card engine, Work grid, home page) get their own chat; don't change them in passing during a project chat.
- If a chat gets summarized, finish the step, write it down here, start fresh.

## In progress
- Rebuilding smacadams.com as this site. Home = lapface (red) + doors **WERK** (hover "stuff i made") / **LAB** ("stuff i'm making") / Writing Robot / Web Experiments.
- **WERK** page `site/werk/` (/work/ 301s there via `site/_redirects`): 01 Featured (labelled rows, top row biggest), 02 Collections, 03 Archive (small squares). Mostly plain loops in `site/werk/media/`; Krang, Cold Brew, Rebelle open cards. Each piece's card/content = its own chat; see CONTENT.md.
- St00pid chat (2026-12-15): pinned reel = STOOPIDREEL4, now on busket `stoopid/stoopidreel4.mp4` (1080 sq, 33.7 s, silent, 13.5 MB; source in `E:\archive_vids_QBC_stuff\st00pids`). 25 Vimeo loops on busket `stoopid/clips/<name>.mp4` (720 sq; contact sheet `E:\archive_vids_QBC_stuff\st00pids\clips_contact.png`); Steve will cut some. Card build next. Reel loop = thumb; card = own layout (reel fixed left on desktop / pinned top on mobile, square clips scroll beside/under it), not the shared 50/50 card. Busket clips are all square (540-1080, 1.5-7.8 s). `st00pHover.svg` is flattened (no layer ids): Steve is finding the layered file. Vimeo list saved to `site/stoopid/csv from vimeo lib of stoop vids.txt` (33 clips).
- Needs from Steve: Therman Merman clip (not found); name for the shatSideStack piece.

## Waiting on Steve
- Cloudflare → Workers & Pages → smacadams → Settings → Builds → Connect `ssmac19/smacadams`, branch main (repo pushed 2026-12-14).
- Fresh Webstudio export of smacadams.com before cutover (archive repo is Dec 2025; pages made since are missing). Needs a Webstudio share link with build access for `webstudio` CLI.
- Look at home full-screen on a wide monitor: at `--face-scale: 1.53` the clip may not reach the sides (faint seam stripes). Fix if seen.
- OK to move thumb + card sources into `E:\smacadams\work\<project>\`.

## Done (newest first)
- 2026-12-14: WERK page laid out (thumbs only), 21 loops cut from Vimeo/busket/E:\rxr; CONTENT.md started; home doors renamed.
- 2026-12-14: GitHub repo `ssmac19/smacadams` (new; the old archive is `smacadamsWebstudio`, formerly named smacadams). Ctrl+Shift+B = commit + push. Steve added the workers.dev domain to Vimeo embed privacy.
- 2026-12-14: git repo started; Work page; favicon set (S logo); lapface background full height.
- 2026-12-14: background swapped to lapface-v5 (vimeo 1199005564, same edit as v4, face smaller); `--face-scale: 1.53` makes it match v4 size. Steve compared side by side and picked v5 scaled (fills the screen, hides the red seam at the clip edges). v4 file kept in site/media for going back.
