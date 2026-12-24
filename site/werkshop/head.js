/* Head: the home page's face video as a screen. One piece plays on the head, the next one plays behind it.
   Click the head = open that piece. Click beside it = the one behind moves onto the head.
   Uses site/media/lapflip-v2-tilt.mp4: left half colour, right top matte, right bottom depth (see FACE-HOW-IT-WORKS.md). */
(() => {
  const W = window.Werkshop, PIECES = WERK.filter(p => p.src);
  const SET = { height: 1.32, behind: 0.45, shade: 1.7, bulge: 0.22, lean: 0.05 };
  const FRAG = `precision highp float;
    varying vec2 v; uniform sampler2D face, a, b; uniform vec2 res, mouse; uniform float ra, rb, height, behind, shade, bulge, lean, swap;
    vec2 cover(vec2 uv, float box, float r) { vec2 s = r > box ? vec2(box / r, 1.) : vec2(1., r / box); return (uv - .5) * s + .5; }
    void main() {
      float scr = res.x / res.y;
      vec3 back = texture2D(b, cover(v, scr, rb)).rgb * behind;
      vec2 f = (v - .5) * vec2(scr, 1.) / height / vec2(850. / 1280., 1.) + .5;
      vec3 col = back;
      if (f.x > 0. && f.x < 1. && f.y > 0. && f.y < 1.) {
        float d = texture2D(face, vec2(.5 + clamp(f.x, .004, .996) * .5, .5 + .5 * clamp(f.y, .004, .996))).r;   // depth (bottom right)
        vec2 g = clamp(f + mouse * (d - .5) * lean, .003, .997);
        float m = texture2D(face, vec2(.5 + g.x * .5, g.y * .496)).r;                                                 // matte (top right)
        vec3 skin = texture2D(face, vec2(g.x * .5, g.y)).rgb;
        float l = dot(skin, vec3(.3, .59, .11));
        vec2 u = (g - .5) * (1. - bulge * (d - .3)) + .5 - mouse * d * lean;
        u = (u - .5) * (1. + swap * .6) + .5;
        vec3 clip = texture2D(a, clamp(cover(u, 850. / 1280., ra), 0., 1.)).rgb;
        col = mix(back, clip * (.12 + l * shade) + pow(l, 5.) * .35, smoothstep(.35, .65, m));
      }
      gl_FragColor = vec4(col, 1.);
    }`;
  let raf = 0, off = null, vids = [], gl = null, i = 0;
  function start(stage) {
    off = new AbortController(); const o = { signal: off.signal }; vids = []; i = 0;
    const cv = W.el('canvas', 'head-canvas'), foot = W.el('div', 'head-foot'), name = W.el('h1', 'head-name'), g = W.el('div', 'group');
    const open = W.button('Open'), prev = W.button('Previous'), next = W.button('Next');
    g.append(prev, next, open); foot.append(name, g); stage.append(cv, foot);
    gl = cv.getContext('webgl', { antialias: false });
    if (!gl) { name.textContent = 'This layout needs WebGL'; return; }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x, -p.y) * .5 + .5; gl_Position = vec4(p, 0., 1.); }'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n);
    const tex = [0, 1, 2].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3)); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; });
    ['face', 'a', 'b'].forEach((n, k) => gl.uniform1i(U(n), k));
    for (const k of ['height', 'behind', 'shade', 'bulge', 'lean']) gl.uniform1f(U(k), SET[k]);
    const mk = src => { const v = W.el('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = src; v.play().catch(() => {}); vids.push(v); return v; };
    const face = mk('../media/lapflip-v2-tilt.mp4'), clips = {};
    const clip = k => { const p = PIECES[(k + PIECES.length) % PIECES.length]; return clips[p.id] || (clips[p.id] = mk(p.src)); };
    let A, B, swap = 0; const mouse = [0, 0], aim = [0, 0];
    const show = () => {
      const p = PIECES[i], q = PIECES[(i + 1) % PIECES.length]; name.textContent = p.name; A = clip(i); B = clip(i + 1); swap = W.reduce ? 0 : 1;
      for (const id in clips) if (id !== p.id && id !== q.id) { clips[id].pause(); clips[id].removeAttribute('src'); clips[id].load(); vids = vids.filter(v => v !== clips[id]); delete clips[id]; }
      gl.uniform1f(U('ra'), p.ratio); gl.uniform1f(U('rb'), q.ratio);
    };
    const step = d => { i = (i + d + PIECES.length) % PIECES.length; show(); };
    prev.onclick = () => step(-1); next.onclick = () => step(1); open.onclick = () => W.open(PIECES[i]);
    addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }, o);
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); aim[0] = (e.clientX - r.left) / r.width * 2 - 1; aim[1] = (e.clientY - r.top) / r.height * 2 - 1; }, o);
    cv.addEventListener('click', e => {
      const r = cv.getBoundingClientRect(), on = Math.abs(e.clientX - r.left - r.width / 2) < r.height * SET.height * 0.24;   // the head is about half as wide as its frame is tall
      if (on) W.open(PIECES[i]); else step(1);
    }, o);
    show();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dpr = Math.min(devicePixelRatio || 1, 2), cw = Math.round(cv.clientWidth * dpr), ch = Math.round(cv.clientHeight * dpr);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; gl.viewport(0, 0, cw, ch); }
      [face, A, B].forEach((v, k) => { if (v.readyState < 2) return; gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); });
      swap *= 0.88; for (const k of [0, 1]) mouse[k] += ((W.reduce ? 0 : aim[k]) - mouse[k]) * 0.08;
      gl.uniform1f(U('swap'), swap); gl.uniform2f(U('mouse'), mouse[0], mouse[1]); gl.uniform2f(U('res'), cw, ch);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame();
  }
  function stop() { cancelAnimationFrame(raf); off.abort(); vids.forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); vids = []; if (gl) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); gl = null; } }
  W.layouts.head = { start, stop };
})();
