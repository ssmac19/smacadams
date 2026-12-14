# NOW (read first, update before you finish)

## How chats are split (Steve, 2026-12-14)
- **Next chat = planning only**: write `CONTENT.md` (doesn't exist yet): every piece, which page, thumb / card / link only, media source (vimeo id, busket path), status. Start it from the old-site list below; Steve decides.
- Then **one chat per project** (its thumb + card + Work entry together). The chat ends by updating that project's line in `CONTENT.md`, then commit + push.
- Shared things (card engine, Work grid, home page) get their own chat; don't change them in passing during a project chat.
- If a chat gets summarized, finish the step, write it down here, start fresh.

## In progress
- Rebuilding smacadams.com as this site. Home = lapface (red) + doors; **Work** page `site/work/` = grid of thumbs that open cards (close = `near`).
- Work page has: Guardian Cold Brew, Krang, Rebelle 8. Next candidates from the old site (archive repo pages): 36d, dadsbrains, illustration (hosted script exists: work/illustration/illustration.js), jerkin, shurts, uda1 (card exists), ccmeweb, customjobs, st00pid, about.

## Waiting on Steve
- Cloudflare → Workers & Pages → smacadams → Settings → Builds → Connect `ssmac19/smacadams`, branch main (repo pushed 2026-12-14).
- Fresh Webstudio export of smacadams.com before cutover (archive repo is Dec 2025; pages made since are missing). Needs a Webstudio share link with build access for `webstudio` CLI.
- OK to move thumb + card sources into `E:\smacadams\work\<project>\`.

## Done (newest first)
- 2026-12-14: GitHub repo `ssmac19/smacadams` (new; the old archive is `smacadamsWebstudio`, formerly named smacadams). Ctrl+Shift+B = commit + push. Steve added the workers.dev domain to Vimeo embed privacy.
- 2026-12-14: git repo started; Work page; favicon set (S logo); lapface background full height.
- 2026-12-14: Wide-screen check pending: at 1.53 the clip may not reach the sides on very wide windows (seam stripes). Fix if Steve sees it.
- 2026-12-14: background swapped to lapface-v5 (vimeo 1199005564, same edit as v4, face smaller); `--face-scale: 1.53` makes it match v4 size. Steve compared side by side and picked v5 scaled (fills the screen, hides the red seam at the clip edges). v4 file kept in site/media for going back.
