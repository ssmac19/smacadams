// Runs only for /media/* (see run_worker_first in wrangler.jsonc); everything else is served straight from site/.
// Why: Workers static assets answer a byte-range request with the whole file (200). iPhone/iOS Safari only plays
// <video> from servers that answer ranges with 206 + Content-Range, so the tilt face showed nothing on iPhones (2026-12-21).
// Also sets CORS on the videos: the face embeds on Webstudio pages draw them in WebGL.
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    if (!res.ok) return res;
    const headers = new Headers(res.headers);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Access-Control-Allow-Origin', '*');
    const range = request.headers.get('Range');
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m || (m[1] === '' && m[2] === '')) return new Response(res.body, { status: res.status, headers });

    const buf = await res.arrayBuffer();
    const size = buf.byteLength;
    let start, end;
    if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }      // bytes=-N: the last N bytes
    else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
    if (start >= size || start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      headers.delete('Content-Length');
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(request.method === 'HEAD' ? null : buf.slice(start, end + 1), { status: 206, headers });
  },
};
