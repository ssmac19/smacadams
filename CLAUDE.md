# smacadams (new portfolio, replacing Webstudio)

Read `HANDOFF.md` for the why and the deadline (Webstudio renewal 2027-01-23).
**Start every chat by reading `NOW.md`; before finishing, update it and commit** (git is the record of what each chat did).

- Site files are in `site/`, plain HTML/CSS/JS, no bundler. Same setup as `E:\greenguys`: a Worker with static assets (`wrangler.jsonc`).
- Publish: `npx wrangler@4 deploy`. No custom domain yet; test on workers.dev. Don't touch smacadams.com DNS until Steve says go.
- Design tokens live in `<style id="gl-design-system-variables">` (GreenLight-friendly). Use the vars; no inline styles.
- Font: Nunito (variable, OFL, `site/fonts/Nunito.ttf`). Bebas/JetBrains files there are from the old Webstudio export, unused now.
- Background: the full-screen `.bg` div holds the laplacian filter face (from smacadams.com/laplacianfilterface, a Webstudio page made after the Dec 2025 export). Steve: no jokey copy unless he writes it.
- Old site archive (static Webstudio export, Dec 2025): GitHub `ssmac19/smacadamsWebstudio`.
