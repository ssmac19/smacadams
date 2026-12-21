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
assert "from 'three'" not in out and '"media/' not in out and 'url("fonts/' not in out

note = """<!-- smacadams.com home: TILTHUD, the whole page as ONE Webstudio HTML Embed (built from site/tilthud.html by
     make_tilthud_embed.py; don't edit this file, edit tilthud.html and rebuild).
     Face + nav (STEVEMACADAMS, WERK, LAB, ...) + the dog HUD button, HUD and controls, with the baked defaults.
     In Webstudio: HTML Embed, Client Only ON, anywhere on the page (everything in it is position: fixed).
     Remove the native Webstudio nav from this page: the nav is in here.
     Everything loads from the workers.dev test site (fonts, videos) and three.js from jsdelivr. -->
"""
(here / 'site' / 'tilthud-embed.html').write_text(note + out, encoding='utf-8')
print('wrote site/tilthud-embed.html', len(note + out), 'bytes')
