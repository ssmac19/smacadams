"""Build site/tilthud-embed.html (one-paste Webstudio HTML Embed) from site/tilthud.html: face + nav + HUD + controls.

Run after changing tilthud.html:  python make_tilthud_embed.py   (then deploy). Same page, so nothing to keep in step by hand.
It keeps tilthud's <style> blocks and <body>, and makes every path absolute on the workers.dev site (fonts and /media send CORS).
"""
import re
from pathlib import Path

BASE = 'https://smacadams.stevemacadams.workers.dev/'  # swap when smacadams.com moves to this site
THREE = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'
here = Path(__file__).parent
src = (here / 'site' / 'tilthud.html').read_text(encoding='utf-8')

head = src.split('</head>')[0]
styles = ''.join(re.findall(r'<style[^>]*>.*?</style>\s*', head, re.S))
body = src.split('<body>', 1)[1].rsplit('</body>', 1)[0]

out = styles + body
out = out.replace('url("fonts/', f'url("{BASE}fonts/')
out = re.sub(r'(src|value)="media/', rf'\1="{BASE}media/', out)
out = out.replace("import * as THREE from 'three';", f"import * as THREE from '{THREE}';")
# the paddle icon is read back from a canvas: cross-site, it needs CORS
out = out.replace('<video id="paddle" ', '<video id="paddle" crossorigin="anonymous" ')
# on a Webstudio page the Body has its own background, which would paint over a z-index -2 layer: lift the face to 0
# (it's first in the markup, so the nav / HUD that follow still sit on top)
assert out.count('.bg { position: fixed; inset: 0; z-index: -2;') == 1
out = out.replace('.bg { position: fixed; inset: 0; z-index: -2;', '.bg { position: fixed; inset: 0; z-index: 0;')
assert "from 'three'" not in out and '"media/' not in out and 'url("fonts/' not in out

note = """<!-- smacadams.com home: TILTHUD, the whole page as ONE Webstudio HTML Embed (built from site/tilthud.html by
     make_tilthud_embed.py; don't edit this file, edit tilthud.html and rebuild).
     Face + nav (STEVEMACADAMS, WERK, LAB, ...) + the dog HUD button, HUD and controls, with the baked defaults.
     In Webstudio: HTML Embed, Client Only ON, anywhere on the page (everything in it is position: fixed).
     Remove the native Webstudio nav from this page: the nav is in here.
     Everything loads from the workers.dev test site (fonts, videos) and three.js from jsdelivr. -->
"""
(here / 'site' / 'tilthud-embed.html').write_text(note + out, encoding='utf-8')

# ---- loader version: Webstudio's HTML Embed rejects the big paste, so the embed is ONE line that loads this .js ----
# The .js puts tilthud's styles + body into the page, then runs its scripts. Deploying updates it: no re-paste.
import json
mod = re.search(r'<script type="module">\s*(.*?)</script>', out, re.S).group(1)
imp = f"import * as THREE from '{THREE}';"
assert mod.startswith(imp)
mod = mod[len(imp):]
inline = re.findall(r'<script>(.*?)</script>', out, re.S)
markup = re.sub(r'<script[^>]*>.*?</script>\s*', '', out, flags=re.S)
css = ''.join(re.findall(r'<style[^>]*>.*?</style>\s*', markup, re.S))
html = re.sub(r'<style[^>]*>.*?</style>\s*', '', markup, flags=re.S)
js = f"""// tilthud for Webstudio (built from site/tilthud.html by make_tilthud_embed.py; edit tilthud.html, not this).
// Webstudio HTML Embed (Client Only ON):
//   <script type="module" src="{BASE}tilthud-embed.js"></script>          (whole page: face, nav, dog, HUD)
//   <script type="module" src="{BASE}tilthud-embed.js?nav=0"></script>    (no nav: face, dog, HUD; keep your own nav)
{imp}
if (!window.__tilthud) {{
window.__tilthud = 1;
document.head.insertAdjacentHTML('beforeend', {json.dumps(css)});
const __before = new Set(document.body.children);
document.body.insertAdjacentHTML('beforeend', {json.dumps(html)});
for (const el of document.body.children) if (!__before.has(el)) el.dataset.tilthud = '1';
// ?nav=0 on the script URL: face + dog button + HUD only, for a page that keeps its own (Webstudio native) nav.
// The dog sits top right; the HUD's "nav" button just hides the HUD again.
if (new URL(import.meta.url).searchParams.get('nav') === '0') {{
  document.body.classList.add('tilthud-nonav');
  document.head.insertAdjacentHTML('beforeend', '<style>body.tilthud-nonav .navwrap {{ top: max(0.5rem, env(safe-area-inset-top)); transform: none; left: auto; right: 0; }} body.tilthud-nonav .navwrap .hbtn.icon {{ position: static; }} body.tilthud-nonav .navwrap .ssmn {{ display: none; }}</style>');
  // The face is a full-screen fixed layer: lift the page's own nav (and any loose links) above it so they show and click.
  const ours = el => el.closest('[data-tilthud]');
  const lift = () => document.querySelectorAll('nav, header, [role="navigation"], a').forEach(el => {{
    if (ours(el) || el.closest('[data-tilthud-lifted]')) return;
    const top = el.tagName === 'A' ? (el.closest('nav, header, [role="navigation"]') || el) : el;
    if (top.dataset.tilthudLifted) return;
    top.dataset.tilthudLifted = '1';
    const cs = getComputedStyle(top);
    if (cs.position === 'static') top.style.position = 'relative';
    if (cs.zIndex === 'auto' || +cs.zIndex < 1) top.style.zIndex = '1';
  }});
  lift(); setTimeout(lift, 1000); setTimeout(lift, 3000);
}}
{''.join(inline)}
{mod}
}}
"""
(here / 'site' / 'tilthud-embed.js').write_text(js, encoding='utf-8')
print('wrote site/tilthud-embed.js', len(js), 'bytes')
print('wrote site/tilthud-embed.html', len(note + out), 'bytes')
