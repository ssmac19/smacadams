// tilthud for Webstudio (built from site/tilthud.html by make_tilthud_embed.py; edit tilthud.html, not this).
// Webstudio HTML Embed (Client Only ON):
//   <script type="module" src="https://smacadams.stevemacadams.workers.dev/tilthud-embed.js"></script>          (whole page: face, nav, dog, HUD)
//   <script type="module" src="https://smacadams.stevemacadams.workers.dev/tilthud-embed.js?nav=0"></script>    (no nav: face, dog, HUD; keep your own nav)
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
if (!window.__tilthud) {
window.__tilthud = 1;
document.head.insertAdjacentHTML('beforeend', "<style id=\"gl-design-system-variables\">\n:root {\n  --black: #000000;\n  --white: #ffffff;\n  --face-red: #ff453a;\n  --font-round: \"NunitoSite\", \"Nunito\", \"Arial Rounded MT Bold\", system-ui, sans-serif;\n  --panel-bg: rgba(0, 0, 0, 0.72);\n  --panel-text: #ffffff;\n  --panel-dim: rgba(255, 255, 255, 0.3);\n  --font-mono: \"JetBrainsSite\", \"JetBrains Mono\", ui-monospace, Consolas, monospace;\n  --hud-ink: #ffffff;\n  --hud-dim: rgba(255, 255, 255, 0.55);\n  --hud-tick: rgba(255, 255, 255, 0.4);\n  --hud-acc: #6e6e6e;\n}\n</style>\n<style>\n* { box-sizing: border-box; margin: 0; }\nhtml { background: var(--black); }\nbody { min-height: 100vh; min-height: 100dvh; overflow: hidden; }\n.bg { position: fixed; inset: 0; z-index: 0; background: var(--face-red); }\n.bg > canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }\n\n.panel {\n  position: fixed; right: 0.75rem; bottom: 0.75rem; z-index: 5;\n  background: var(--panel-bg); color: var(--panel-text);\n  font: 600 12px/1.4 system-ui, sans-serif; padding: 0.7rem 0.8rem; border-radius: 8px;\n  display: grid; gap: 0.4rem; width: min(21rem, calc(100vw - 1.5rem));\n  max-height: calc(100dvh - 1.5rem); overflow-y: auto; overflow-x: hidden;\n}\nbody.hudon .panel { bottom: calc(max(1rem, env(safe-area-inset-bottom)) + 5.3rem); max-height: calc(100dvh - 7rem); }\n.panel label { display: grid; grid-template-columns: 4.6rem 1fr 2.6rem; align-items: center; gap: 0.4rem; }\n.panel label.wide { grid-template-columns: 4.6rem 1fr; }\n.panel input[type=range] { min-width: 0; width: 100%; }\n.panel output { text-align: right; font-variant-numeric: tabular-nums; }\n.panel select { font: inherit; min-width: 0; }\n.panel .row { display: flex; flex-wrap: wrap; gap: 0.3rem; }\n.panel button { font: inherit; padding: 0.2rem 0.5rem; border-radius: 4px; border: 1px solid var(--panel-text); background: none; color: inherit; cursor: pointer; }\n.panel button[aria-pressed=\"true\"] { background: var(--panel-text); color: var(--black); }\n.panel.hidden > :not(.keep) { display: none; }\n\n/* driver rows: name | range (two thumbs + live line) | live value | driver */\n.drv { display: grid; grid-template-columns: 4.6rem 1fr 2.6rem 4.4rem; align-items: center; gap: 0.4rem; }\n.dr { --a: 0; --b: 1; --v: 0.5; position: relative; height: 1.1rem; min-width: 0; }\n.dr::before { content: \"\"; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: var(--panel-dim); }\n.dr .band { position: absolute; top: 50%; height: 4px; margin-top: -2px; background: var(--panel-text);\n  left: calc(5px + (100% - 10px) * min(var(--a), var(--b)));\n  width: calc((100% - 10px) * max(var(--a) - var(--b), var(--b) - var(--a))); }\n.dr .live { position: absolute; top: -2px; bottom: -2px; width: 3px; margin-left: -1.5px; background: var(--face-red);\n  left: calc(5px + (100% - 10px) * var(--v)); z-index: 2; pointer-events: none; }\n.dr input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; background: none;\n  -webkit-appearance: none; appearance: none; pointer-events: none; }\n.dr input::-webkit-slider-runnable-track { background: none; height: 100%; }\n.dr input::-moz-range-track { background: none; }\n.dr input::-webkit-slider-thumb { -webkit-appearance: none; pointer-events: auto; width: 10px; height: 1.1rem; border-radius: 3px; background: var(--panel-text); cursor: ew-resize; }\n.dr input::-moz-range-thumb { pointer-events: auto; width: 10px; height: 1.1rem; border: 0; border-radius: 3px; background: var(--panel-text); cursor: ew-resize; }\n.panel .next { text-align: left; opacity: 0.75; }\n/* tabs + carousel pages */\n.panel .tabs { display: flex; align-items: stretch; border-bottom: 1px solid var(--panel-dim); margin: -0.2rem 0 0.2rem; }\n.panel .tabs button { flex: 1 1 auto; border: 0; border-radius: 0; border-bottom: 2px solid transparent; padding: 0.35rem 0.2rem; opacity: 0.55; }\n.panel .tabs button[aria-selected=\"true\"] { opacity: 1; border-bottom-color: var(--panel-text); }\n.panel .tabs .arw { flex: 0 0 1.6rem; font-size: 15px; opacity: 0.8; }\n.panel .pages { display: flex; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory; scroll-behavior: smooth;\n  overscroll-behavior-x: contain; scrollbar-width: none; align-items: start; }\n.panel .pages::-webkit-scrollbar { display: none; }\n.panel .page { flex: 0 0 100%; min-width: 0; scroll-snap-align: start; display: grid; gap: 0.4rem; align-content: start; }\n.drv.hand .hi, .drv.hand .band { display: none; }\n\n/* ---------- HUD: the same live values drawn as telemetry on the page ---------- */\n/* One column of horizontal meters. Each meter's ruler = the parameter's whole range (min .. max, labelled under it);\n   the bracket above it = the range set on the panel; the fill runs from 0 (or the min) to the live value; % = where the\n   live value sits inside the set range. */\n@font-face { font-family: \"JetBrainsSite\"; src: url(\"https://smacadams.stevemacadams.workers.dev/fonts/JetBrainsMono-Regular.woff2\") format(\"woff2\"); font-display: swap; }\n.hud { position: fixed; inset: 0; z-index: 1; pointer-events: none; color: var(--hud-ink);\n  font: 11px/1.4 var(--font-mono); font-variant-numeric: tabular-nums; letter-spacing: 0.02em; }\nbody:not(.hudon) .hud, body.hudon .navwrap, body:not(.panelon) .panel { display: none; }\n.hbtn { pointer-events: auto; font: inherit; color: var(--hud-ink); background: none; border: 1px solid var(--hud-ink); padding: 2px 8px; margin-right: 6px; cursor: pointer; }\n.hbtn:focus-visible { outline: 2px solid var(--hud-ink); outline-offset: 2px; }\n.navwrap { position: fixed; left: 0; right: 0; top: 50%; transform: translateY(-50%); z-index: 2; }\n.navwrap .hbtn { position: absolute; right: 1.25rem; top: -2.2rem; font: 11px/1.4 var(--font-mono); }\n/* HUD button = the paddle loop; its black background is keyed out in the page (no alpha in the file) */\n.navwrap .hbtn.icon { border: 0; padding: 0; right: 0.5rem; top: auto; bottom: 100%; background: none; } /* sits right on the nav's top line */\n.hbtn.icon canvas { display: block; width: 8rem; height: 8rem; }\n.hud .dim { color: var(--hud-dim); }\n.col { position: absolute; left: 1.2rem; bottom: max(1.2rem, env(safe-area-inset-bottom));\n  width: min(30rem, calc(100vw - 2.4rem)); display: grid; gap: 9px; }\nbody.hudwide .col { right: 1.2rem; width: auto; }\n.row { display: grid; grid-template-columns: 3.6rem minmax(0, 1fr) 4.4rem 3.4rem; gap: 2px 10px; align-items: end; }\n.row .k { color: var(--hud-dim); }\n.row .val, .row .pc { text-align: right; }\n.row .pc { color: var(--hud-dim); }\n.row .wide { grid-column: 2 / 5; }\n.row.head { border-bottom: 1px solid var(--hud-tick); padding-bottom: 4px; }\n\n.m { --z: 0; --v: 0; --a: 0; --b: 1; position: relative; height: 14px; border-bottom: 1px solid var(--hud-ink);\n  background-image: linear-gradient(90deg, var(--hud-ink) 1px, transparent 1px), linear-gradient(90deg, var(--hud-tick) 1px, transparent 1px);\n  background-size: calc(100% / 4) 9px, calc(100% / 8) 4px; background-position: 0 100%; background-repeat: repeat-x; }\n.m .fill { position: absolute; bottom: 0; height: 5px; background: var(--hud-ink);\n  left: calc(100% * min(var(--z), var(--v))); width: calc(100% * max(var(--z) - var(--v), var(--v) - var(--z))); }\n.m .set { position: absolute; top: -5px; height: 0; border-top: 2px dotted var(--hud-acc);\n  left: calc(100% * min(var(--a), var(--b))); width: calc(100% * max(var(--a) - var(--b), var(--b) - var(--a))); }\n.m .zero { position: absolute; top: -2px; bottom: -4px; width: 1px; left: calc(100% * var(--z)); background: var(--hud-ink); }\n.m .head { position: absolute; top: -3px; bottom: -1px; width: 1px; left: calc(100% * var(--v)); background: var(--hud-acc); }\n.m .head::before { content: \"\"; position: absolute; left: -4px; top: -2px; border: 4.5px solid transparent; border-top-color: var(--hud-acc); }\n.m .set::before, .m .set::after { content: \"\"; position: absolute; top: -4px; width: 6px; height: 6px; background: var(--hud-acc); }\n.m .set::before { left: -3px; } .m .set::after { right: -3px; }\n.m.noset .set { display: none; }\n.sub { grid-column: 2; display: flex; justify-content: space-between; color: var(--hud-dim); font-size: 9.5px; line-height: 1.2; }\n.sub .rng { color: var(--hud-ink); }\n.key { display: inline-flex; gap: 14px; flex-wrap: wrap; }\n.key i { display: inline-block; vertical-align: 1px; margin-right: 5px; }\n.key .ks { width: 14px; height: 0; border-top: 2px dotted var(--hud-acc); position: relative; }\n.key .kf { width: 12px; height: 5px; background: var(--hud-ink); }\n.key .kh { width: 1px; height: 9px; background: var(--hud-acc); vertical-align: -1px; }\n.scope { width: 100%; height: 3rem; display: block; border-bottom: 1px solid var(--hud-ink); }\n\n.par { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n.par line, .par path { stroke: var(--hud-ink); stroke-width: 1; fill: none; vector-effect: non-scaling-stroke; }\n.par circle { stroke: var(--hud-ink); stroke-width: 1; fill: none; }\n.par .acc { stroke: var(--hud-acc); }\n.par text { fill: var(--hud-ink); font: 10px var(--font-mono); }\n/* A/B split divider + labels (labels follow Swap) */\n.splitline { display: none; position: fixed; top: 0; bottom: 0; left: 50%; width: 1px; background: var(--hud-ink); z-index: 1; pointer-events: none;\n  font: 10px/1 var(--font-mono); color: var(--hud-ink); }\nbody.splitview .splitline { display: block; }\n.splitline span { position: absolute; top: max(1rem, env(safe-area-inset-top)); white-space: nowrap; }\n.splitline .sa { right: 8px; } .splitline .sb { left: 8px; }\nbody.splitswap .splitline .sa { right: auto; left: 8px; } body.splitswap .splitline .sb { left: auto; right: 8px; }\n/* round buttons, lower right: controls (bottom) and HUD size (above it) */\n.rbtn { position: fixed; right: max(1rem, env(safe-area-inset-right)); z-index: 6; width: 4.6rem; height: 4.6rem; border-radius: 50%;\n  border: 1px solid var(--hud-ink); background: rgba(0, 0, 0, 0.18); color: var(--hud-ink); font: 10px/1.25 var(--font-mono);\n  letter-spacing: 0.02em; cursor: pointer; padding: 0; }\n.rbtn:focus-visible { outline: 2px solid var(--hud-ink); outline-offset: 3px; }\n#ctl { bottom: max(1rem, env(safe-area-inset-bottom)); }\n#hudsize { bottom: calc(max(1rem, env(safe-area-inset-bottom)) + 5.3rem); }\nbody:not(.hudon) .rbtn, body.panelon #hudsize { display: none; }\n/* HUD sizes: full (as built) / mini (meters + values) / micro (bare meters) */\nbody.hud-mini .hud .sub, body.hud-mini .hud .rk, body.hud-mini .hud .row.head, body.hud-mini .hud .rt, body.hud-mini .hud .rx,\nbody.hud-micro .hud .sub, body.hud-micro .hud .rk, body.hud-micro .hud .row.head, body.hud-micro .hud .rt, body.hud-micro .hud .rx,\nbody.hud-micro .hud .val, body.hud-micro .hud .pc, body.hud-mini .hud .pc { display: none; }\nbody.hud-mini .col { width: min(17rem, calc(100vw - 7.5rem)); gap: 7px; }\nbody.hud-mini .row { grid-template-columns: 3rem minmax(0, 1fr) 3.6rem; }\nbody.hud-micro .hud { font-size: 9px; }\nbody.hud-micro .col { width: 8.5rem; gap: 4px; }\nbody.hud-micro .row { grid-template-columns: 2.6rem minmax(0, 1fr); gap: 0 6px; }\nbody.hud-micro .m { height: 8px; background-size: calc(100% / 4) 5px, calc(100% / 8) 2px; }\nbody.hud-micro .m .fill { height: 3px; }\nbody.hud-micro .m .set { top: -3px; }\nbody.hud-micro .m .set::before, body.hud-micro .m .set::after { top: -3px; width: 4px; height: 4px; }\nbody.hud-micro .m .head::before { border-width: 3px; left: -3px; }\n.m.burst .fill { background: var(--hud-acc); }\n@media (max-width: 640px) {\n  .hud { font-size: 10px; }\n  .col { left: 0.8rem; width: calc(100vw - 7rem); gap: 6px; }\n  .row { grid-template-columns: 3rem minmax(0, 1fr) 3.6rem 2.8rem; gap: 1px 6px; }\n}\n@font-face { font-family: \"NunitoSite\"; src: url(\"https://smacadams.stevemacadams.workers.dev/fonts/Nunito.ttf\") format(\"truetype\"); font-weight: 200 1000; font-display: swap; }\n.ssmn {\n  --white: #ffffff;\n  --black: #000000;\n  --word-weight: 900;\n  display: flex; flex-direction: column; justify-content: center; width: 100%;\n  font-family: \"NunitoSite\", \"Nunito\", \"Arial Rounded MT Bold\", system-ui, sans-serif; font-weight: 700;\n}\n.ssmn-door {\n  position: relative; display: flex; align-items: center; justify-content: space-between; gap: 1rem;\n  padding: 0.1em 1.25rem; border-top: 2px solid var(--white);\n  color: var(--white); text-decoration: none; overflow: hidden; isolation: isolate; box-sizing: border-box;\n}\n.ssmn-door:last-child { border-bottom: 2px solid var(--white); }\n.ssmn-door::before {\n  content: \"\"; position: absolute; inset: 0; background: var(--white);\n  transform: scaleX(0); transform-origin: var(--from, left);\n  transition: transform 0.35s cubic-bezier(.7,0,.2,1); z-index: -1;\n}\n.ssmn-door:hover::before, .ssmn-door:focus-visible::before { transform: scaleX(1); }\n.ssmn-word {\n  margin: 0; font-size: clamp(2rem, 10vw, 11rem); font-weight: var(--word-weight); line-height: 1.05;\n  letter-spacing: -0.02em; white-space: nowrap;\n  transition: transform 0.35s cubic-bezier(.7,0,.2,1), color 0.2s;\n}\n.ssmn-door:hover .ssmn-word, .ssmn-door:focus-visible .ssmn-word { transform: translateX(0.1em); color: var(--black); }\n/* the name: one line, sized by script to fill the width */\n.ssmn-name { justify-content: center; }\n.ssmn-name .ssmn-word { letter-spacing: -0.03em; }\n.ssmn-name::before { display: none; } /* the name is a title, not a door: no hover */\n.ssmn-name:hover .ssmn-word { transform: none; color: var(--white); }\n.ssmn-where { font-size: 0.85rem; white-space: nowrap; opacity: 0; transition: opacity 0.25s; color: var(--black); }\n.ssmn-door:hover .ssmn-where, .ssmn-door:focus-visible .ssmn-where { opacity: 1; }\n.ssmn-door:focus-visible { outline: none; }\n@media (max-width: 640px) { .ssmn-where { display: none; } }\n@media (prefers-reduced-motion: reduce) { .ssmn-door::before, .ssmn-word, .ssmn-where { transition: none; } }\n</style>\n\n");
const __before = new Set(document.body.children);
document.body.insertAdjacentHTML('beforeend', "<div class=\"bg\" id=\"bg\"></div>\n<video id=\"src\" src=\"https://smacadams.stevemacadams.workers.dev/media/lapflip-v2-tilt.mp4\" autoplay muted loop playsinline preload=\"auto\" crossorigin=\"anonymous\" hidden></video>\n\n<div class=\"navwrap\">\n  <button type=\"button\" class=\"hbtn icon\" id=\"toHud\" aria-label=\"Show the HUD\" title=\"HUD\"><canvas id=\"icon\" width=\"160\" height=\"160\"></canvas></button>\n  <video id=\"paddle\" crossorigin=\"anonymous\" src=\"https://smacadams.stevemacadams.workers.dev/media/paddle-icon-160.mp4\" autoplay muted loop playsinline preload=\"auto\" hidden></video>\n  <nav class=\"ssmn\">\n  <div class=\"ssmn-door ssmn-name\"><span class=\"ssmn-word\" id=\"nameWord\">STEVEMACADAMS</span></div>\n  <a class=\"ssmn-door\" href=\"https://smacadams.com/werk\"><span class=\"ssmn-word\">WERK</span><span class=\"ssmn-where\">stuff i made &rarr;</span></a>\n  <a class=\"ssmn-door\" href=\"https://lab.smacadams.com\"><span class=\"ssmn-word\">LAB</span><span class=\"ssmn-where\">stuff i'm making &rarr;</span></a>\n  <a class=\"ssmn-door\" href=\"https://robotsketchbook.smacadams.com\"><span class=\"ssmn-word\">Writing Robot</span><span class=\"ssmn-where\">robotsketchbook &rarr;</span></a>\n  <a class=\"ssmn-door\" href=\"https://webexperiments.smacadams.com\"><span class=\"ssmn-word\">Web Experiments</span><span class=\"ssmn-where\">webexperiments &rarr;</span></a>\n</nav>\n</div>\n<div class=\"splitline\" aria-hidden=\"true\"><span class=\"sa\">effect</span><span class=\"sb\">plain</span></div>\n<div class=\"hud\" id=\"hud\">\n  <svg class=\"par\" id=\"par\" aria-hidden=\"true\">\n    <line id=\"parL\"></line>\n    <circle id=\"parB\" r=\"3\"></circle>\n    <path id=\"parF\" class=\"acc\"></path>\n    <text id=\"parT\"></text>\n  </svg>\n  <div class=\"col\" id=\"col\">\n    <div class=\"row\"><span class=\"k\">view</span><span class=\"wide\"><button type=\"button\" class=\"hbtn\" id=\"toNav\">nav</button></span></div>\n    <div class=\"row rk\"><span class=\"k\">key</span><span class=\"wide key dim\"><span><i class=\"ks\"></i>set range</span><span><i class=\"kf\"></i>0 \u2192 live</span><span><i class=\"kh\"></i>live</span></span></div>\n    <div class=\"row head\"><span class=\"k\">param</span><span class=\"dim\">ruler = full range</span><span class=\"val dim\">live</span><span class=\"pc\">% set</span></div>\n    <div id=\"meters\"></div>\n    <div class=\"row rt\"><span class=\"k\">trace</span><canvas class=\"scope\" id=\"scope\"></canvas><span class=\"val dim\">4 s</span><span class=\"pc\"></span><span class=\"sub\"><span>depth \u2500\u2500 lens \u2504\u2504 (each on its full range)</span></span></div>\n    <div class=\"row rx\"><span class=\"k\">swell</span><span class=\"wide\" id=\"hSwell\">\u2014</span></div>\n    <div class=\"row rx\"><span class=\"k\">ptr</span><span class=\"wide\" id=\"hPtr\"></span></div>\n    <div class=\"row rx\"><span class=\"k\">tc</span><span class=\"wide\"><span id=\"tc\">00:00:00:00</span> <span class=\"dim\" id=\"fr\">F 000000</span> <span class=\"dim\">lapflip-v2</span></span></div>\n  </div>\n</div>\n\n<button type=\"button\" class=\"rbtn\" id=\"hudsize\" aria-label=\"HUD size\">hud<br>full</button>\n<button type=\"button\" class=\"rbtn\" id=\"ctl\" aria-expanded=\"false\">show<br>controls</button>\n\n<div class=\"panel\" id=\"panel\">\n  <!-- controls as a carousel: tabs on top, pages swipe sideways (or click a tab / the arrows) -->\n  <div class=\"tabs\" role=\"tablist\">\n    <button type=\"button\" class=\"arw\" id=\"tabPrev\" aria-label=\"previous page\">\u2039</button>\n    <button type=\"button\" role=\"tab\" aria-selected=\"true\">move</button>\n    <button type=\"button\" role=\"tab\" aria-selected=\"false\">click</button>\n    <button type=\"button\" role=\"tab\" aria-selected=\"false\">look</button>\n    <button type=\"button\" role=\"tab\" aria-selected=\"false\">compare</button>\n    <button type=\"button\" class=\"arw\" id=\"tabNext\" aria-label=\"next page\">\u203a</button>\n  </div>\n  <div class=\"pages\" id=\"pages\">\n    <section class=\"page\" role=\"tabpanel\" aria-label=\"move\">\n      <div id=\"drivers\"></div>\n      <output id=\"next\" class=\"next\"></output>\n    </section>\n    <section class=\"page\" role=\"tabpanel\" aria-label=\"click\">\n  <label title=\"clicks it takes to fill the energy meter (each click goes further; full = a burst to the extremes)\">Clicks to full<input id=\"clicks\" type=\"range\" min=\"3\" max=\"14\" step=\"1\" value=\"4\"><output></output></label>\n  <label title=\"how long one click swell takes, out and back\">Swell (s)<input id=\"swell\" type=\"range\" min=\"0.3\" max=\"3\" step=\"0.05\" value=\"2.1\"><output></output></label>\n  <label title=\"how far the spring overshoots coming back to base\">Bounce<input id=\"bounce\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\" value=\"0.1\"><output></output></label>\n  <label>Ease<input id=\"ease\" type=\"range\" min=\"0.5\" max=\"12\" step=\"0.5\" value=\"0.5\"><output></output></label>\n    </section>\n    <section class=\"page\" role=\"tabpanel\" aria-label=\"look\">\n  <label class=\"wide\">Take<select id=\"take\">\n    <option value=\"https://smacadams.stevemacadams.workers.dev/media/lapflip-v2-tilt.mp4\">lapflip-v2 (Houdini/AE)</option>\n    <option value=\"https://smacadams.stevemacadams.workers.dev/media/phone1507-tilt.mp4\">phone IMG_1507</option>\n    <option value=\"https://smacadams.stevemacadams.workers.dev/media/phone1509-tilt.mp4\">phone IMG_1509</option>\n  </select></label>\n  <label class=\"wide\" title=\"keep both eyes where they sit on screen; depth, lens and tilt move the rest of the face round them\">Pin eyes<select id=\"pin\">\n    <option value=\"on\" selected>on (head stays put)</option>\n    <option value=\"off\">off</option>\n  </select></label>\n  <label class=\"wide\">Page colour<input id=\"col\" type=\"color\" value=\"#ff453a\"></label>\n      <div class=\"row\"><button type=\"button\" id=\"showdepth\" aria-pressed=\"false\">Show depth</button></div>\n    </section>\n    <section class=\"page\" role=\"tabpanel\" aria-label=\"compare\">\n      <div class=\"row\">\n        <button type=\"button\" id=\"split\" aria-pressed=\"false\">Split A/B</button>\n        <button type=\"button\" id=\"swap\" aria-pressed=\"false\">Swap sides</button>\n        <button type=\"button\" id=\"flat\" aria-pressed=\"false\">Flat (all off)</button>\n      </div>\n      <div class=\"row\">\n        <button type=\"button\" id=\"hudwide\" aria-pressed=\"false\">HUD full width</button>\n        <button type=\"button\" id=\"gyro\" hidden>Phone tilt</button>\n      </div>\n      <div class=\"row\"><button type=\"button\" id=\"reset\" title=\"forget the saved settings and go back to the page defaults\">Reset to defaults</button></div>\n    </section>\n  </div>\n  <!-- fixed now (Steve 2026-12-21: snap only, no focus/hold, no drift/variety sliders); the focus version lives on in tiltfocus.html -->\n  <div hidden>\n    <input id=\"fish\" type=\"range\" min=\"-0.2\" max=\"0.6\" step=\"0.01\" value=\"0.01\"><output></output>\n    <select id=\"curve\"><option value=\"snap\" selected>snap</option></select>\n    <select id=\"focus\"><option value=\"off\" selected>off</option></select>\n    <select id=\"burst\"><option value=\"on\" selected>on</option></select>\n    <select id=\"hold\"><option value=\"off\" selected>off</option></select>\n    <input id=\"speed\" type=\"range\" min=\"0.1\" max=\"3\" step=\"0.05\" value=\"1\"><output></output>\n    <input id=\"variety\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\" value=\"0\"><output></output>\n    <input id=\"push\" type=\"range\" min=\"0\" max=\"0.7\" step=\"0.01\" value=\"0\"><output></output>\n    <input id=\"turnx\" type=\"range\" min=\"0\" max=\"25\" step=\"0.5\" value=\"0\"><output></output>\n    <input id=\"offc\" type=\"range\" min=\"0\" max=\"0.45\" step=\"0.01\" value=\"0\"><output></output>\n  </div>\n</div>\n\n");
for (const el of document.body.children) if (!__before.has(el)) el.dataset.tilthud = '1';
// ?nav=0 on the script URL: face + dog button + HUD only, for a page that keeps its own (Webstudio native) nav.
// The dog sits top right; the HUD's "nav" button just hides the HUD again.
if (new URL(import.meta.url).searchParams.get('nav') === '0') {
  document.body.classList.add('tilthud-nonav');
  document.head.insertAdjacentHTML('beforeend', '<style>body.tilthud-nonav .navwrap { top: max(0.5rem, env(safe-area-inset-top)); transform: none; left: auto; right: 0; } body.tilthud-nonav .navwrap .hbtn.icon { position: static; } body.tilthud-nonav .navwrap .ssmn { display: none; }</style>');
  // The face is a full-screen fixed layer: lift the page's own nav (and any loose links) above it so they show and click.
  const ours = el => el.closest('[data-tilthud]');
  const lift = () => document.querySelectorAll('nav, header, [role="navigation"], a').forEach(el => {
    if (ours(el) || el.closest('[data-tilthud-lifted]')) return;
    const top = el.tagName === 'A' ? (el.closest('nav, header, [role="navigation"]') || el) : el;
    if (top.dataset.tilthudLifted) return;
    top.dataset.tilthudLifted = '1';
    const cs = getComputedStyle(top);
    if (cs.position === 'static') top.style.position = 'relative';
    if (cs.zIndex === 'auto' || +cs.zIndex < 1) top.style.zIndex = '1';
  });
  lift(); setTimeout(lift, 1000); setTimeout(lift, 3000);
}

document.querySelectorAll('.ssmn-door:not([data-ready])').forEach(function (d) {
  d.setAttribute('data-ready', '');
  d.addEventListener('pointerenter', function (e) {
    var r = d.getBoundingClientRect();
    d.style.setProperty('--from', e.clientX - r.left < r.width / 2 ? 'left' : 'right');
  });
});



const $ = id => document.getElementById(id);
const video = $('src');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
$('bg').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 1000);
const D = 10; // camera distance to the face plane

const tex = new THREE.VideoTexture(video);
tex.minFilter = tex.magFilter = THREE.LinearFilter;
tex.generateMipmaps = false;
tex.colorSpace = THREE.NoColorSpace;

// 850x1280 face; packed video is 1700x1280: colour on the left, matte top-right, depth bottom-right (white = near)
const ASPECT = 850 / 1280;
const geo = new THREE.PlaneGeometry(ASPECT, 1, 170, 256);
const mat = new THREE.ShaderMaterial({
  transparent: true,
  premultipliedAlpha: true,
  uniforms: { map: { value: tex }, uDepth: { value: 0 }, uShowDepth: { value: 0 } },
  vertexShader: /* glsl */`
    uniform sampler2D map; uniform float uDepth;
    varying vec2 vUv;
    float depthAt(vec2 uv) { return texture2D(map, vec2(0.5 + uv.x * 0.5, uv.y * 0.5)).r; }
    void main() {
      vUv = uv;
      vec2 e = vec2(2.0 / 850.0, 2.0 / 1280.0);
      float d = depthAt(uv) * 0.4 + (depthAt(uv + vec2(e.x, 0.0)) + depthAt(uv - vec2(e.x, 0.0)) + depthAt(uv + vec2(0.0, e.y)) + depthAt(uv - vec2(0.0, e.y))) * 0.15;
      vec3 p = position; p.z += d * uDepth;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: /* glsl */`
    uniform sampler2D map; uniform float uShowDepth;
    varying vec2 vUv;
    void main() {
      vec3 c = texture2D(map, vec2(vUv.x * 0.5, vUv.y)).rgb;
      float a = texture2D(map, vec2(0.5 + vUv.x * 0.5, 0.5 + vUv.y * 0.5)).r;
      float d = texture2D(map, vec2(0.5 + vUv.x * 0.5, vUv.y * 0.5)).r;
      c = mix(c, vec3(d) * a, uShowDepth);
      if (a < 0.004) discard;
      gl_FragColor = vec4(c, a);
    }`,
});
const face = new THREE.Mesh(geo, mat);
scene.add(face);

// lens pass (fisheye); no chromatic aberration (Steve)
const rt = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  blending: THREE.NoBlending, depthTest: false, depthWrite: false,
  uniforms: { tDiffuse: { value: rt.texture }, uFish: { value: 0 }, uAspect: { value: 1 }, uC: { value: new THREE.Vector2(0.5, 0.5) } },
  vertexShader: /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uFish, uAspect; uniform vec2 uC;
    varying vec2 vUv;
    vec2 lens(vec2 uv, float k) {
      vec2 p = (uv - uC) * 2.0; p.x *= uAspect;
      p *= (1.0 + k * dot(p, p)) / (1.0 + k * 0.5);
      p.x /= uAspect; return p * 0.5 + uC;
    }
    vec4 tap(vec2 uv) { return (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? vec4(0.0) : texture2D(tDiffuse, uv); }
    void main() { gl_FragColor = tap(lens(vUv, uFish)); }`,
}));
const postScene = new THREE.Scene(); postScene.add(post);
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ---------- driven controls ----------
// lo/hi = the range (the two thumbs); mode = what moves the value inside it. Defaults = Steve's settings from tilttest
// (tilt 1.5 each way, depth .30, fov 29, size 150, each drifting round that the way the ~ drift did).
const P = {
  tilt:  { name: 'Tilt (deg)', min: -12, max: 12, step: 0.5, lo: -8, hi: 4.5, mode: 'click', dp: 1, rate: 0.74 },
  depth: { name: 'Depth', min: -0.5, max: 0.5, step: 0.01, lo: -0.4, hi: 0.19, mode: 'sine', dp: 2, rate: 0.55 },
  fov:   { name: 'Lens (fov)', min: 10, max: 60, step: 1, lo: 16, hi: 49, mode: 'cursor', dp: 0, rate: 0.35 },
  size:  { name: 'Size (%)', min: 80, max: 200, step: 1, lo: 111, hi: 176, mode: 'cycle', dp: 0, rate: 0.4 },
  fish:  { name: 'Fisheye', min: -0.2, max: 0.6, step: 0.01, lo: 0.01, hi: 0.6, mode: 'hand', dp: 2, rate: 0.5 },
};
// settings you change on the panel are kept in this browser (localStorage) and come back on reload; Reset forgets them
const SAVE = 'tilthud-v2';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) {}
for (const [k, v] of Object.entries(saved.P || {})) if (P[k]) Object.assign(P[k], v);
// cycle: every click steps to the next stop (left thumb, middle, right thumb, then round again) and stays there
const MODES = ['hand', 'cursor', 'sine', 'click', 'cycle'];
const STOPS = [0, 0.5, 1];
for (const [k, p] of Object.entries(P)) {
  const row = document.createElement('div');
  row.className = 'drv';
  const nm = document.createElement('span'); nm.textContent = p.name;
  const dr = document.createElement('div'); dr.className = 'dr';
  const band = document.createElement('div'); band.className = 'band';
  const live = document.createElement('div'); live.className = 'live';
  const mk = (cls, v, title) => {
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: p.min, max: p.max, step: p.step, value: v, className: cls, title });
    return i;
  };
  const lo = mk('lo', p.lo, 'range start (in hand mode: the value)'), hi = mk('hi', p.hi, 'range end');
  dr.append(band, live, lo, hi);
  const out = document.createElement('output');
  const sel = document.createElement('select');
  sel.title = 'what moves it';
  sel.addEventListener('change', () => showNext());
  for (const m of MODES) sel.add(new Option(m, m, false, m === p.mode));
  row.append(nm, dr, out, sel);
  $('drivers').append(row);
  const f = v => (v - p.min) / (p.max - p.min);
  const sync = () => {
    p.lo = parseFloat(lo.value); p.hi = parseFloat(hi.value); p.mode = sel.value;
    dr.style.setProperty('--a', f(p.lo)); dr.style.setProperty('--b', f(p.hi));
    row.classList.toggle('hand', p.mode === 'hand');
  };
  lo.addEventListener('input', sync); hi.addEventListener('input', sync); sel.addEventListener('change', sync);
  sync();
  Object.assign(p, { el: { dr, out }, f, v: p.lo, vy: 0, vel: 0, t0: -1e9, amp: 1 });
}

// ---------- plain sliders + buttons ----------
const S = {};
const plain = ['fish', 'ease', 'speed', 'variety', 'bounce', 'swell', 'push', 'turnx', 'offc', 'clicks'];
$('curve').addEventListener('change', () => { S.curve = $('curve').value; });
S.curve = $('curve').value;
$('hudwide').addEventListener('click', () => $('hudwide').setAttribute('aria-pressed', document.body.classList.toggle('hudwide')));
$('toHud').addEventListener('click', () => document.body.classList.add('hudon'));
$('toNav').addEventListener('click', () => { document.body.classList.remove('hudon'); setPanel(false); });
// controls carousel: tabs jump, swipe/scroll moves, the tab follows the page in view
const pages = $('pages'), tabs = [...document.querySelectorAll('.panel .tabs [role="tab"]')];
let pageAt = 0;
const goPage = i => { pageAt = (i + tabs.length) % tabs.length; pages.scrollTo({ left: pageAt * pages.clientWidth }); };
tabs.forEach((t, i) => t.addEventListener('click', () => goPage(i)));
$('tabPrev').addEventListener('click', () => goPage(pageAt - 1));
$('tabNext').addEventListener('click', () => goPage(pageAt + 1));
pages.addEventListener('scroll', () => {
  const i = Math.round(pages.scrollLeft / Math.max(1, pages.clientWidth));
  if (i === pageAt && tabs[i].getAttribute('aria-selected') === 'true') return;
  pageAt = i; tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i));
});
const setPanel = on => {
  document.body.classList.toggle('panelon', on);
  $('ctl').innerHTML = on ? 'hide<br>controls' : 'show<br>controls';
  $('ctl').setAttribute('aria-expanded', on);
};
$('ctl').addEventListener('click', () => setPanel(!document.body.classList.contains('panelon')));
const SIZES = ['full', 'mini', 'micro'];
let hudSize = matchMedia('(max-width: 640px)').matches ? 'mini' : 'full';
const setHudSize = z => {
  hudSize = z;
  document.body.classList.remove('hud-mini', 'hud-micro');
  if (z !== 'full') document.body.classList.add('hud-' + z);
  $('hudsize').innerHTML = 'hud<br>' + z;
};
setHudSize(hudSize);
$('hudsize').addEventListener('click', () => setHudSize(SIZES[(SIZES.indexOf(hudSize) + 1) % 3]));
const readPlain = () => plain.forEach(k => { S[k] = parseFloat($(k).value); $(k).nextElementSibling.textContent = $(k).value; });
plain.forEach(k => $(k).addEventListener('input', readPlain));
for (const k of ['fish', 'ease', 'bounce', 'swell', 'clicks', 'pin']) if (saved.S && saved.S[k] != null) $(k).value = saved.S[k];
S.curve = $('curve').value;
readPlain();
function save() {
  try {
    localStorage.setItem(SAVE, JSON.stringify({
      P: Object.fromEntries(Object.entries(P).map(([k, p]) => [k, { lo: p.lo, hi: p.hi, mode: p.mode }])),
      S: Object.fromEntries(['fish', 'ease', 'bounce', 'swell', 'clicks', 'pin'].map(k => [k, $(k).value])),
    }));
  } catch (e) {}
}
$('panel').addEventListener('input', save);
$('panel').addEventListener('change', save);
$('reset').addEventListener('click', () => { try { localStorage.removeItem(SAVE); } catch (e) {} location.reload(); });
$('take').addEventListener('change', e => { video.src = e.target.value; video.play().catch(() => {}); });
$('col').addEventListener('input', e => document.documentElement.style.setProperty('--face-red', e.target.value));
const toggles = {};
$('split').addEventListener('click', () => { SPLIT.on = document.body.classList.toggle('splitview'); $('split').setAttribute('aria-pressed', SPLIT.on); });
$('swap').addEventListener('click', () => { SPLIT.swap = document.body.classList.toggle('splitswap'); $('swap').setAttribute('aria-pressed', SPLIT.swap); });
for (const id of ['flat', 'showdepth']) {
  const b = $(id);
  toggles[id] = false;
  b.addEventListener('click', () => { toggles[id] = !toggles[id]; b.setAttribute('aria-pressed', toggles[id]); });
}
const hide = () => { document.body.classList.add('hudon'); setPanel(!document.body.classList.contains('panelon')); };
addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') hide(); });

// size: the face plane is size % of the screen height at the plane
function layout(fov, size) {
  const w = innerWidth, h = innerHeight;
  if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    const pr = renderer.getPixelRatio();
    rt.setSize(Math.round(w * pr), Math.round(h * pr));
  }
  post.material.uniforms.uAspect.value = w / h;
  camera.aspect = w / h;
  camera.fov = fov;
  camera.updateProjectionMatrix();
  const visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const H = visH * size / 100;
  face.scale.set(H, H, H);
  return H;
}

// ---------- pointer (-1..1), clicks, phone tilt ----------
const ptr = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  ptr.x = (e.clientX / innerWidth) * 2 - 1;
  ptr.y = (e.clientY / innerHeight) * 2 - 1;
});
addEventListener('pointerdown', e => {
  if (e.target.closest('.panel, a, button, select, input, label')) return;
  ptr.x = (e.clientX / innerWidth) * 2 - 1;
  ptr.y = (e.clientY / innerHeight) * 2 - 1;
  rage();
  HOLD.down = true; HOLD.t0 = performance.now();
  tiltKick();
  for (const q of Object.values(P)) if (q.mode === 'cycle') q.stop = ((q.stop || 0) + 1) % STOPS.length;
  if (performance.now() < busyUntil) queued = true; else fire();
});

// click: one swell per click (left thumb = base, right thumb = how far it goes), taking turns: each click-mode control on
// its own, then all of them together (depth, lens, both). A click during a swell waits for it to finish (one queued).
// The value follows on a spring, so it overshoots a little coming back to base (the rebound).
let step = 0, busyUntil = 0, queued = false, last = null;
// burst: each click adds charge, charge leaks away; only fast, sustained clicking fills it. Full = depth throws to the
// far end of its whole range (the glitchy extremes), then the meter is locked while it rebuilds.
let tiltGain = 1; // cursor tilt x (1 + 3 x energy): clicking makes the head follow the cursor harder
const RAGE = { v: 0, t0: -1e9, dur: 0, val: 0, until: 0, n: 0 };
const RAGE_LEAK = 0.12, RAGE_REBUILD = 6000; // energy drains in ~8 s of no clicks
// hold: press and hold builds the fisheye toward the top of its range (after a short wait, so a click isn't a hold).
// Let go = it springs back. Held till full = it lets go by itself and the hold is locked while it rebuilds.
const HOLD = { down: false, t0: 0, v: 0, until: 0, fish: 0.07, vel: 0, full: 0 };
const HOLD_WAIT = 220, HOLD_BUILD = 1.8, HOLD_REBUILD = 5000;
addEventListener('pointerup', () => { HOLD.down = false; });
addEventListener('pointercancel', () => { HOLD.down = false; });
// tilt on click (baked, Steve 2026-12-21): rest is 0 (face straight on). Every click kicks the turn out to one end of
// the range (sides take turns; further with more energy), with a small random nod, then it springs back to 0 and
// bounces. The range thumbs set how far each side goes. Its spring is its own (not Ease/Bounce): ~1.2 Hz, damping .3.
const TK = { t0: -1e9, side: -1, x: 0, y: 0, DUR: 450, HZ: 1.2, DAMP: 0.3 };
function tiltKick() {
  const p = P.tilt;
  if (p.mode !== 'click') return;
  TK.side = -TK.side;
  const amp = 0.45 + 1.15 * RAGE.v, end = TK.side > 0 ? p.hi : p.lo;
  TK.x = THREE.MathUtils.clamp(end * amp, p.min, p.max);
  TK.y = THREE.MathUtils.clamp((Math.random() * 2 - 1) * 0.35 * Math.abs(TK.x), p.min, p.max);
  TK.t0 = performance.now();
}
function rage() {
  const now = performance.now();
  if ($('burst').value !== 'on' || now < RAGE.until) return;
  RAGE.v = Math.min(1, RAGE.v + 1 / S.clicks);
  if (RAGE.v >= 1) {
    RAGE.n++; RAGE.t0 = now; RAGE.dur = swellDur() * 1.8;
    RAGE.val = Math.random() < 0.6 ? P.depth.max : P.depth.min;
    RAGE.until = now + RAGE.dur + RAGE_REBUILD;
  }
}
// Variety: how far this swell goes, as a share of the range. Some swells always go the whole way; the rest fall short.
function pickAmp() {
  const v = S.variety;
  if (Math.random() < 0.2 + 0.3 * (1 - v)) return 1;
  return 1 - v * (0.25 + 0.55 * Math.random());
}
// Curve: the swell's shape over u = 0..1 (then the spring smooths it and adds the bounce)
const CURVES = {
  sine:  u => Math.sin(Math.PI * u),
  punch: u => u < 0.12 ? 1 - (1 - u / 0.12) ** 3 : 0.5 + 0.5 * Math.cos(Math.PI * (u - 0.12) / 0.88),
  hold:  u => u < 0.2 ? 0.5 - 0.5 * Math.cos(Math.PI * u / 0.2) : u < 0.55 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * (u - 0.55) / 0.45),
  snap:  u => u < 0.4 ? 1 : 0,
};
const swellDur = () => S.swell * 1000;
function sequence() {
  const ks = Object.keys(P).filter(k => k !== 'tilt' && P[k].mode === 'click');
  return ks.length > 1 ? [...ks.map(k => [k]), ks] : ks.map(k => [k]);
}
// ---------- focus: each click points the camera at a feature (fixed spots on the face, no tracking: the face wobbles
// under them, which is fine). Spots in face units: x -0.33..0.33 across, y -0.5..0.5 up; z = share of the depth there.
const SPOTS = {
  'L eye': { x: -0.086, y: 0.09, z: 0.7 }, 'R eye': { x: 0.08, y: 0.09, z: 0.7 },
  mouth: { x: 0, y: -0.07, z: 0.8 }, brow: { x: 0, y: 0.17, z: 0.6 },
};
const FOC = { name: '', u0: -1e9, amp: 1, n: 0,
  tgt: { x: 0, y: 0, z: 0.45, ox: 0, oy: 0, turn: 0, amt: 0 },
  cur: { x: 0, y: 0, z: 0.45, ox: 0, oy: 0, turn: 0, amt: 0 }, vel: {} };
for (const k in FOC.cur) FOC.vel[k] = 0;
const rnd = (a, b) => a + (b - a) * Math.random();
function focusFire() {
  const mode = $('focus').value;
  if (mode === 'off') return;
  let name;
  if (mode.startsWith('eyes')) name = FOC.n % 2 ? 'R eye' : 'L eye';
  else { const ks = Object.keys(SPOTS).filter(k => k !== FOC.name); name = ks[Math.floor(Math.random() * ks.length)]; }
  FOC.n++; FOC.name = name; FOC.u0 = performance.now();
  const sp = SPOTS[name], a = pickAmp(), side = Math.sign(sp.x);
  // a little slop on every pick keeps it hand-held, not tracked
  Object.assign(FOC.tgt, { x: sp.x + rnd(-0.015, 0.015), y: sp.y + rnd(-0.015, 0.015), z: sp.z,
    ox: rnd(-1, 1) * S.offc, oy: rnd(-0.6, 0.6) * S.offc, turn: side * S.turnx * a * rnd(0.6, 1.1), amt: a });
}
function fire() {
  focusFire();
  const seq = sequence();
  if (!seq.length) return;
  const now = performance.now();
  // swell size grows with the energy: first click ~half the set range, a full meter ~1.6x (past the bracket)
  const keys = seq[step % seq.length], amp = 0.45 + 1.15 * RAGE.v;
  for (const k of keys) { P[k].t0 = now; P[k].amp = amp; }
  last = { n: step + 1, keys, amp };
  step++;
  busyUntil = now + swellDur();
  showNext();
}
function showNext() {
  const seq = sequence();
  $('next').textContent = seq.length ? 'next click: ' + seq[step % seq.length].map(k => P[k].name.split(' ')[0].toLowerCase()).join(' + ') : '';
}
let gyroBase = null;
function onOrient(e) {
  if (e.beta == null) return;
  if (!gyroBase) gyroBase = { b: e.beta, g: e.gamma };
  ptr.x = THREE.MathUtils.clamp((e.gamma - gyroBase.g) / 20, -1, 1);
  ptr.y = THREE.MathUtils.clamp((e.beta - gyroBase.b) / 20, -1, 1);
}
if (matchMedia('(pointer: coarse)').matches && 'DeviceOrientationEvent' in window) {
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    $('gyro').hidden = false;
    $('gyro').addEventListener('click', async () => {
      if (await DeviceOrientationEvent.requestPermission() === 'granted') addEventListener('deviceorientation', onOrient);
    });
  } else addEventListener('deviceorientation', onOrient);
}

// ---------- frame ----------
// Where each driver puts the value, as 0..1 across lo -> hi:
//   cursor: tilt follows x (and y for the nod); depth/lens/size follow how far the cursor is from the middle
//   sine:   a sine sweep at its own rate (drift speed scales them all)
//   click:  one swell base -> far -> base per click, in turns (see fire())
// pin eyes: after the camera is placed, slide and scale the picture so both eyes land where they sit in the flat,
// straight-on face. Whatever depth / lens / tilt do, the eyes stay put and the rest of the face moves round them.
const pinM = new THREE.Matrix4(), eA = new THREE.Vector3(), eB = new THREE.Vector3();
function pinEyes(planeH, depth) {
  const L = SPOTS['L eye'], R = SPOTS['R eye'], k = P.size.v / 100 * 2, asp = camera.aspect;
  const ax = L.x * k / asp, ay = L.y * k, bx = R.x * k / asp, by = R.y * k;          // where they sit flat-on (NDC)
  eA.set(L.x * planeH, L.y * planeH, depth * planeH * L.z).project(camera);
  eB.set(R.x * planeH, R.y * planeH, depth * planeH * R.z).project(camera);
  const now = Math.hypot(eB.x - eA.x, eB.y - eA.y) || 1e-6;
  const sc = THREE.MathUtils.clamp(Math.hypot(bx - ax, by - ay) / now, 0.3, 3);
  const tx = (ax + bx) / 2 - sc * (eA.x + eB.x) / 2, ty = (ay + by) / 2 - sc * (eA.y + eB.y) / 2;
  pinM.set(sc, 0, 0, tx,  0, sc, 0, ty,  0, 0, 1, 0,  0, 0, 0, 1);
  camera.projectionMatrix.premultiply(pinM);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  post.material.uniforms.uC.value.set(((ax + bx) / 2 + 1) / 2, ((ay + by) / 2 + 1) / 2);
}
// paddle icon: draw the loop small and turn brightness into opacity (black -> clear), tinted with the HUD ink
const paddle = $('paddle'), icx = $('icon').getContext('2d', { willReadFrequently: true });
paddle.play().catch(() => {});
function drawIcon() {
  if (paddle.readyState < 2) return;
  const W = 160;
  icx.drawImage(paddle, 0, 0, W, W);
  const img = icx.getImageData(0, 0, W, W), d = img.data;
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--hud-ink').trim();
  const c = ink.startsWith('#') && ink.length === 7 ? [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16)) : [255, 255, 255];
  for (let i = 0; i < d.length; i += 4) {
    const a = Math.max(d[i], d[i + 1], d[i + 2]);
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a < 12 ? 0 : a;
  }
  icx.putImageData(img, 0, 0);
}
// fit STEVEMACADAMS to the nav's full width
function fitName() {
  const w = $('nameWord'), door = w.parentElement;
  const cs = getComputedStyle(door), room = door.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  w.style.fontSize = '100px';
  w.style.fontSize = (100 * room / w.scrollWidth).toFixed(2) + 'px';
}
addEventListener('resize', fitName);
document.fonts.ready.then(fitName);
// Nunito loads late (only once text uses it), so measure again when it arrives and whenever the bar changes size
document.fonts.load('900 100px NunitoSite').then(fitName).catch(() => {});
document.fonts.addEventListener('loadingdone', fitName);
new ResizeObserver(fitName).observe($('nameWord').parentElement);
fitName();
// A/B split: one half drawn plain (no depth, straight on, base lens, no fisheye), the other half with every effect
const SPLIT = { on: false, swap: false };
const flatCam = new THREE.PerspectiveCamera(28, 1, 0.1, 1000);
function drawPlainHalf() {
  const W = innerWidth, Hh = innerHeight, half = Math.round(W / 2), x0 = SPLIT.swap ? 0 : half;
  renderer.setScissorTest(true);
  renderer.setScissor(x0, 0, W - half, Hh);
  renderer.clear();
  flatCam.fov = P.fov.lo; flatCam.aspect = W / Hh; flatCam.updateProjectionMatrix();
  flatCam.position.set(0, 0, D); flatCam.lookAt(0, 0, 0);
  const keepS = face.scale.x, keepD = mat.uniforms.uDepth.value;
  const visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(P.fov.lo / 2));
  face.scale.setScalar(visH * P.size.lo / 100);
  mat.uniforms.uDepth.value = 0;
  renderer.render(scene, flatCam);
  face.scale.setScalar(keepS); mat.uniforms.uDepth.value = keepD;
  renderer.setScissorTest(false);
}
const clock = new THREE.Clock();
const v3f = new THREE.Vector3();
let t = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1);
  const still = toggles.flat || reduced;
  t += dt * S.speed;
  const k = 1 - Math.exp(-S.ease * dt);
  const r = Math.min(1, Math.hypot(ptr.x, ptr.y) / Math.SQRT2);
  const now = performance.now();
  if (queued && now >= busyUntil) { queued = false; fire(); }
  if (now >= RAGE.t0 && now < RAGE.until) RAGE.v = 0; else RAGE.v = Math.max(0, RAGE.v - RAGE_LEAK * dt);
  tiltGain += ((1 + 3 * RAGE.v) - tiltGain) * Math.min(1, dt * 3);
  for (const [key, p] of Object.entries(P)) {
    let x, y = 0.5;
    if (p.mode === 'hand') x = 0;
    else if (p.mode === 'cursor') { if (key === 'tilt') { x = (ptr.x + 1) / 2; y = (ptr.y + 1) / 2; } else x = r; }
    else if (p.mode === 'sine') {
      // the sweep's reach wanders slowly between (1 - variety) and the full range, so it only sometimes hits the ends
      const env = 1 - S.variety * (0.5 + 0.5 * Math.sin(t * 0.21 + p.rate * 7)) * (0.5 + 0.5 * Math.sin(t * 0.077 + p.rate * 3));
      x = 0.5 + 0.5 * env * Math.sin(t * p.rate * 2); y = 0.5 + 0.5 * env * Math.sin(t * p.rate * 2 * 1.43 + 1.1);
    }
    else if (p.mode === 'cycle') { x = STOPS[p.stop || 0]; }
    else { const u = (now - p.t0) / swellDur(); x = u > 0 && u < 1 ? p.amp * CURVES[S.curve](u) : 0; y = 0.5; }
    let tv = p.lo + (p.hi - p.lo) * x;
    if (p.mode === 'click') tv = THREE.MathUtils.clamp(tv, p.min, p.max);
    if (key === 'tilt' && p.mode === 'cursor') { const mid = (p.lo + p.hi) / 2; tv = THREE.MathUtils.clamp(mid + (tv - mid) * tiltGain, p.min, p.max); }
    if (key === 'depth') { const ru = (now - RAGE.t0) / RAGE.dur; if (ru > 0 && ru < 1) tv = p.lo + (RAGE.val - p.lo) * CURVES[S.curve](ru); }
    let ty = p.mode === 'hand' || p.mode === 'click' || p.mode === 'cycle' ? 0 : p.lo + (p.hi - p.lo) * y;
    if (key === 'tilt' && p.mode === 'cursor') { const mid = (p.lo + p.hi) / 2; ty = THREE.MathUtils.clamp(mid + (ty - mid) * tiltGain, p.min, p.max); }
    if (key === 'tilt' && p.mode === 'click') { const held = now - TK.t0 < TK.DUR; tv = held ? TK.x : 0; ty = held ? TK.y : 0; }
    if (still && key !== 'fov' && key !== 'size') { tv = 0; ty = 0; }
    if (key === 'tilt' && p.mode === 'click') {
      const w = 2 * Math.PI * TK.HZ, z = TK.DAMP;
      p.vel += (w * w * (tv - p.v) - 2 * z * w * p.vel) * dt; p.v += p.vel * dt;
      p.vely = (p.vely || 0) + (w * w * (ty - p.vy) - 2 * z * w * (p.vely || 0)) * dt; p.vy += p.vely * dt;
    } else if (p.mode === 'click' || p.mode === 'cycle') {
      // spring: ease sets how stiff, bounce sets the damping (0 = no overshoot, 1 = wobbly)
      const w = 2 * Math.PI * (0.4 + S.ease * 0.2), z = 1 - 0.85 * S.bounce;
      p.vel += (w * w * (tv - p.v) - 2 * z * w * p.vel) * dt;
      p.v += p.vel * dt;
    } else { p.v += (tv - p.v) * k; p.vel = 0; }
    if (!(key === 'tilt' && p.mode === 'click')) p.vy += (ty - p.vy) * k;
    p.el.dr.style.setProperty('--v', THREE.MathUtils.clamp(p.f(p.v), 0, 1));
    p.el.out.textContent = p.v.toFixed(p.dp);
  }

  const planeH = layout(P.fov.v, P.size.v);
  const depth = P.depth.v; // in face-heights; negative = hollow face
  mat.uniforms.uDepth.value = depth;
  mat.uniforms.uShowDepth.value = toggles.showdepth ? 1 : 0;

  // orbit the camera round a point inside the head. Tilt value + = the face turns toward the cursor side.
  const yaw = -THREE.MathUtils.degToRad(P.tilt.v);
  const pitch = THREE.MathUtils.degToRad(P.tilt.vy);
  // focus: springs toward the picked spot (stay) or out and back (swell); off = everything eases back to the middle
  const fm = $('focus').value, fu = (now - FOC.u0) / swellDur();
  const fx = fm === 'off' ? 0 : fm === 'eyes-swell' ? (fu > 0 && fu < 1 ? CURVES[S.curve](fu) : 0) : (FOC.n ? 1 : 0);
  {
    const w = 2 * Math.PI * (0.3 + S.ease * 0.15), z = 1 - 0.85 * S.bounce, c = FOC.cur, t = FOC.tgt;
    for (const k in c) {
      const goal = k === 'z' ? 0.45 + (t.z - 0.45) * fx : t[k] * fx;
      FOC.vel[k] += (w * w * (goal - c[k]) - 2 * z * w * FOC.vel[k]) * dt;
      c[k] += FOC.vel[k] * dt;
    }
  }
  const F = FOC.cur;
  const pivot = new THREE.Vector3(F.x * planeH, F.y * planeH, depth * planeH * F.z);
  const yawF = yaw - THREE.MathUtils.degToRad(F.turn);
  const Dd = D * (1 - S.push * THREE.MathUtils.clamp(F.amt, 0, 1.2));
  camera.position.set(
    pivot.x + Dd * Math.sin(yawF) * Math.cos(pitch),
    pivot.y + Dd * Math.sin(pitch),
    pivot.z + Dd * Math.cos(yawF) * Math.cos(pitch));
  camera.lookAt(pivot);
  // off-centre: slide the picture so the focus lands away from the middle (crops the face at the edge)
  camera.setViewOffset(innerWidth, innerHeight, -F.ox * innerWidth / 2, -F.oy * innerHeight / 2, innerWidth, innerHeight);
  { v3f.copy(pivot).project(camera); post.material.uniforms.uC.value.set((v3f.x + 1) / 2, (v3f.y + 1) / 2); }
  if ($('pin').value === 'on') pinEyes(planeH, depth);

  {
    const holding = HOLD.down && $('hold').value === 'on' && now - HOLD.t0 > HOLD_WAIT && now >= HOLD.until;
    HOLD.v = holding ? Math.min(1, HOLD.v + dt / HOLD_BUILD) : 0;
    if (HOLD.v >= 1) { HOLD.v = 0; HOLD.down = false; HOLD.full++; HOLD.until = now + HOLD_REBUILD; }
    const top = +$('fish').max, goal = S.fish + (top - S.fish) * HOLD.v * HOLD.v;
    if (holding && HOLD.v > 0) { HOLD.fish += (goal - HOLD.fish) * Math.min(1, dt * 12); HOLD.vel = 0; }
    else { const w = 2 * Math.PI * (0.4 + S.ease * 0.2), z = 1 - 0.85 * S.bounce;
      HOLD.vel += (w * w * (goal - HOLD.fish) - 2 * z * w * HOLD.vel) * dt; HOLD.fish += HOLD.vel * dt; }
  }
  post.material.uniforms.uFish.value = P.fish.v; // fisheye is a driven row now (flat mode already sends it to 0)
  renderer.setRenderTarget(rt);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
  if (SPLIT.on) drawPlainHalf();
  if (document.body.classList.contains('hudon')) drawHud(planeH, depth); else drawIcon();
  requestAnimationFrame(frame);
}

// ---------- HUD ----------
// meters: ruler = whole range (min..max), bracket = set range (lo..hi), fill = 0 (or min) -> live, % = live inside the set range
const fishIn = $('fish');
const METERS = [
  { k: 'turn',  p: P.tilt,  get: () => P.tilt.v,  u: '°', sign: true },
  { k: 'nod',   p: P.tilt,  get: () => P.tilt.vy, u: '°', sign: true },
  { k: 'depth', p: P.depth, get: () => P.depth.v, u: '',  sign: true },
  { k: 'lens',  p: P.fov,   get: () => P.fov.v,   u: '°' },
  { k: 'size',  p: P.size,  get: () => P.size.v,  u: '%' },
  { k: 'fish',  p: P.fish,  get: () => P.fish.v,  u: '', sign: true },
  // charge: fills with fast clicks; after a burst it shows the rebuild (refilling, locked)
  { k: 'energy', p: { min: 0, max: 1, dp: 2 }, get: () => { const n = performance.now(); return n < RAGE.until ? THREE.MathUtils.clamp((n - RAGE.t0 - RAGE.dur) / RAGE_REBUILD, 0, 1) : RAGE.v; }, u: '', noset: true },
];
$('meters').outerHTML = METERS.map(m => `<div class="row"><span class="k">${m.k}</span><div class="m${m.noset ? ' noset' : ''}" data-k="${m.k}"><i class="fill"></i><i class="set"></i><i class="zero"></i><i class="head"></i></div><span class="val"></span><span class="pc"></span>`
  + `<span class="sub"><span class="mn"></span><span class="rng"></span><span class="mx"></span></span></div>`).join('');
for (const m of METERS) {
  m.el = document.querySelector(`.m[data-k="${m.k}"]`);
  const row = m.el.parentElement;
  [m.val, m.pc, m.mn, m.rng, m.mx] = ['.val', '.pc', '.mn', '.rng', '.mx'].map(s => row.querySelector(s));
}
const num = (v, dp, sign) => (sign && v > 0 ? '+' : '') + v.toFixed(dp);
const pad = (n, l = 2) => String(n).padStart(l, '0');
const FPS = 30;
const scope = $('scope'), sctx = scope.getContext('2d'), HIST = 240, hist = [];
function drawScope() {
  const pr = Math.min(devicePixelRatio, 2), w = scope.clientWidth, h = scope.clientHeight;
  if (!w) return;
  if (scope.width !== Math.round(w * pr) || scope.height !== Math.round(h * pr)) { scope.width = Math.round(w * pr); scope.height = Math.round(h * pr); }
  sctx.setTransform(pr, 0, 0, pr, 0, 0);
  sctx.clearRect(0, 0, w, h);
  const css = getComputedStyle(document.documentElement);
  const line = (key, color, dash) => {
    sctx.strokeStyle = color; sctx.lineWidth = 1; sctx.setLineDash(dash); sctx.beginPath();
    hist.forEach((s, i) => { const x = (i / (HIST - 1)) * w, y = h - s[key] * (h - 2) - 1; i ? sctx.lineTo(x, y) : sctx.moveTo(x, y); });
    sctx.stroke();
  };
  line('f', css.getPropertyValue('--hud-dim'), [2, 3]);
  line('d', css.getPropertyValue('--hud-ink'), []);
  sctx.setLineDash([]);
}
const v3 = new THREE.Vector3();
// (v3f is declared up top for the frame loop)
const toScreen = (x, y, z) => { v3.set(x, y, z).project(camera); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; };
function drawHud(planeH, depth) {
  for (const m of METERS) {
    const p = m.p, v = m.get(), f = x => THREE.MathUtils.clamp((x - p.min) / (p.max - p.min), 0, 1);
    const st = m.el.style;
    st.setProperty('--v', f(v));
    st.setProperty('--z', p.min < 0 && p.max > 0 ? f(0) : 0);
    m.mn.textContent = num(p.min, p.dp, m.sign) + m.u; m.mx.textContent = num(p.max, p.dp, m.sign) + m.u;
    m.val.textContent = num(v, p.dp, m.sign) + m.u;
    if (m.k === 'energy') {
      const n = performance.now(), bursting = n >= RAGE.t0 && n < RAGE.t0 + RAGE.dur, rebuild = n < RAGE.until && !bursting;
      m.el.classList.toggle('burst', bursting);
      m.pc.textContent = bursting ? 'burst' : rebuild ? 'rebuild' : v >= 0.01 ? 'click' : '—';
      m.rng.textContent = `${RAGE.n ? 'bursts ' + RAGE.n + ' · ' : ''}tilt x${tiltGain.toFixed(1)}`; m.mn.textContent = '0'; m.mx.textContent = 'full';
      m.val.textContent = Math.round(v * 100) + '%';
      continue;
    }
    if (m.k === 'fish-hold') {
      const n = performance.now();
      m.pc.textContent = HOLD.v > 0 ? 'hold' : n < HOLD.until ? 'rebuild' : '—';
      m.rng.textContent = HOLD.v > 0 ? `hold ${Math.round(HOLD.v * 100)}%` : n < HOLD.until ? 'rebuilding' : 'hold to build';
      continue;
    }
    if (m.noset) { m.rng.textContent = ''; m.pc.textContent = '—'; continue; }
    st.setProperty('--a', f(p.lo)); st.setProperty('--b', f(p.hi));
    m.rng.textContent = `set ${num(p.lo, p.dp, m.sign)} → ${num(p.hi, p.dp, m.sign)}`;
    m.pc.textContent = p.hi === p.lo ? '—' : Math.round((v - p.lo) / (p.hi - p.lo) * 100) + '%';
  }
  $('hSwell').textContent = last ? `${pad(last.n, 3)} · ${last.keys.map(k => k === 'fov' ? 'lens' : k).join('+')} · ${Math.round(last.amp * 100)}% of set range · ${S.curve}` : '—';
  if ($('hFocus')) $('hFocus').textContent = FOC.n && $('focus').value !== 'off' ? `${FOC.name} · push ${Math.round(S.push * FOC.cur.amt * 100)}% · turn ${FOC.cur.turn >= 0 ? '+' : ''}${FOC.cur.turn.toFixed(1)}° · off ${FOC.cur.ox.toFixed(2)} ${FOC.cur.oy.toFixed(2)}` : 'middle';
  $('hPtr').textContent = `x ${num(ptr.x, 2, true)}  y ${num(ptr.y, 2, true)}`;
  const ct = video.currentTime || 0, fr = Math.floor(ct * FPS);
  $('tc').textContent = `${pad(Math.floor(ct / 3600))}:${pad(Math.floor(ct / 60) % 60)}:${pad(Math.floor(ct) % 60)}:${pad(fr % FPS)}`;
  $('fr').textContent = `F ${pad(fr, 6)}`;
  hist.push({ d: P.depth.f(P.depth.v), f: P.fov.f(P.fov.v) });
  if (hist.length > HIST) hist.shift();
  drawScope();
  // parallax marks: the same point at the back of the head (circle) and at the nose (cross); the gap is the depth you see
  const F = FOC.cur, [bx, by] = toScreen(F.x * planeH, F.y * planeH, 0), [fx, fy] = toScreen(F.x * planeH, F.y * planeH, depth * planeH * F.z);
  $('parL').setAttribute('x1', bx); $('parL').setAttribute('y1', by); $('parL').setAttribute('x2', fx); $('parL').setAttribute('y2', fy);
  $('parB').setAttribute('cx', bx); $('parB').setAttribute('cy', by);
  $('parF').setAttribute('d', `M${fx - 7} ${fy}H${fx + 7}M${fx} ${fy - 7}V${fy + 7}`);
  $('parT').setAttribute('x', fx + 10); $('parT').setAttribute('y', fy - 8);
  $('parT').textContent = `z ${(depth * 100).toFixed(0)}`;
}
showNext();
video.play().catch(() => addEventListener('pointerdown', () => video.play(), { once: true }));
frame();

}
