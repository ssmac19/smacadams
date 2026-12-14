# smacadams portfolio: leaving Webstudio (started 2026-12-14)

Open Claude / VS Code in this folder (`E:\smacadams`) for this project.

## Why
- Webstudio renewal is **$180 on 2027-01-23**. Steve already builds most things as code (hosted scripts on busket), so the plan is to move to **GitHub + Cloudflare** before then.
- Goal: **one portfolio that can show everything Steve has ever done**, including a lot of work that is hidden now. Not a copy of smacadams.com: **new design**; don't replicate the current site or its subpages.
- Start small: the first piece is a **lab/archive gallery**, with the Rebelle 8 paintings as its first entry, plus other things Steve wants to archive.

## Before 2027-01-23 (while Webstudio is still paid)
- Make a list of every Webstudio project and page: smacadams.com, lab.smacadams.com (pages Home, 404, testin, reb8paint, r8_thumb), robotsketchbook, tiltpivotsim. Check Webstudio's own export options and what happens to projects and domains on the free plan. Not verified yet.
- Download anything that lives only in Webstudio's asset manager.
- Plan the DNS changes: smacadams.com and lab are CNAMEs to Webstudio (`madoq-amop-imeh.customers.wstd.io` + `_webstudio_is` TXT). Change them only when the new site is ready.

## Status (2026-12-14)
- **Old site archive already exists:** GitHub `ssmac19/smacadamsWebstudio` is a static Webstudio export of smacadams.com (25 pages, 258 assets, 194 MB, last updated Dec 2025). It's hostable as-is, so no new export is needed unless smacadams.com was changed after Dec 2025. **lab.smacadams.com is NOT in it** (separate Webstudio project): export it separately. robotsketchbook and tiltpivotsim aren't in it either.
- The live sites are behind a Cloudflare bot challenge, so Claude can't fetch them with curl.
- **Landing page** (`site/index.html`), live on the test site https://smacadams.stevemacadams.workers.dev: name, three links (Lab, Writing Robot → robotsketchbook.smacadams.com, Web Experiments), email ssm@smacadams.com. Black/white, Nunito. Background (2026-12-14, "for now"): the lapface v4 clip (vimeo 1200341684; master `E:\ssSM_initials\ssmaecomps.aep_AME\lapfacev4x1280x1280x.mov`) as `site/media/lapface-v4.mp4`, shown whole (contain) with the screen filled in its red `--face-red: #ff453a` (as Chrome draws the clip; ffmpeg reads it as #ff2a25), clip always exactly screen height (Steve didn't like a fade), centred; on phones its red sides run off-screen. Favicon = Steve's S logo (was Webstudio's W). Later the same day: swapped to `site/media/lapface-v5.mp4` (vimeo 1199005564): same timing as v4, face rendered ~1.53x smaller, so `--face-scale: 1.53` scales the video up to v4 size (set 1 for the clip as rendered).
- **Head experiments** (echo, putty, coral, smear, squish) were moved out of this site to `E:\webExperiments\_parked\wonkyheads\` (private parking folder for keepers that don't fit a project yet). Marquee was scrapped.
- **wonkyhead clips**: 28 web mp4s (4.3 GB → 15 MB) in `E:\Houdini_labs\wonkyhead\web_mp4\`. None are in the site now; plan is to move picks to busket.
- Editing: GreenLight is set up in `.vscode/`. Repo: GitHub `ssmac19/smacadams` (new, 2026-12-14). Ctrl+Shift+B = commit + push (Cloudflare Builds deploys once connected); `npx wrangler@4 deploy` still works directly.
- Open: whether lapface v4 stays as the background; whether to upload clips to busket.
- Chat scope: one chat per piece (landing page; Webstudio inventory + lab export; DNS cutover).

## What already exists (reuse, don't rebuild)
- **busket** R2 → media.smacadams.com: all hosted media and scripts. Shared notes: `C:\Users\steve\.claude\notes\web.md`.
- **Rebelle 8 gallery**: `media.smacadams.com/rebelle/rebelle.js`, builds into `<div data-rebelle>`. Source: `E:\rebelle paintins\gallery\` (`EMBED.txt` has the snippets + upload commands).
- **Thumb embeds** (looping thumb + hover, one paste; click behaviour set on the element): `E:\webExperiments\thumbs\` (coldbrew, krang; README there). "Thumb" ≠ "card": see shared notes web.md, "Thumbs vs cards".
- **Rebelle thumb**: `rebelle/thumb.js`, `<a data-reb8-thumb href=…>`. **Card** for the basiccard engine: `cards/rebelle/` (montage popup + link out; `data-link="same"` option).
- **webexperiments.smacadams.com**: repo `E:\webExperiments\lab` (GitHub `ssmac19/lab` → Cloudflare Pages), already the GitHub + Cloudflare route. Decide whether the new portfolio absorbs it or links to it.
- **greenguys** (`E:\greenguys`): a small Cloudflare static site with `wrangler deploy` and custom-domain routes in the config. A working template for the deploy setup.
- Hosted-script pattern: `illustration.js` (`media.smacadams.com/work/illustration/`) builds a whole section into a div.

## Watch out
- **Vimeo embeds are domain-restricted.** Today only lab.smacadams.com plays them. Every new domain or host (and `localhost` for testing) has to be added in Vimeo (Privacy → embed domains), or the media has to move to busket mp4s.
- The Rebelle card's archive link is `lab.smacadams.com/reb8paint`, and the standalone thumb's href says the same. Update both if the gallery's address changes.
- Steve's working style: `C:\Users\steve\.claude\notes\general.md` (touch base before big revisions, bold over polish, no new tools he didn't ask for).
