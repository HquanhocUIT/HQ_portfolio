export function createApp({ portfolio, loadAsset }) {
  const payload = JSON.stringify(portfolio);
  const security = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'",
  };
  return async function fetch(request) {
    const respond = (body, type, status = 200, extra = {}) => new Response(request.method === 'HEAD' ? null : body, { status, headers: { ...security, 'Content-Type': type, ...extra } });
    if (!['GET', 'HEAD'].includes(request.method)) {
      return respond(JSON.stringify({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Only GET and HEAD are supported.' } }), 'application/json; charset=utf-8', 405, { Allow: 'GET, HEAD' });
    }
    const path = new URL(request.url).pathname;
    if (path === '/api/portfolio') return respond(payload, 'application/json; charset=utf-8', 200, { 'Cache-Control': 'no-cache' });
    if (path === '/api/health') return respond('{"status":"ok"}', 'application/json; charset=utf-8', 200, { 'Cache-Control': 'no-store' });
    if (path.startsWith('/api/')) return respond('{"error":{"code":"NOT_FOUND","message":"Endpoint not found."}}', 'application/json; charset=utf-8', 404);
    const asset = await loadAsset(path === '/' ? '/index.html' : path);
    if (!asset) return respond('Not found', 'text/plain; charset=utf-8', 404);
    const body = asset.base64 ? Uint8Array.from(atob(asset.body), character => character.charCodeAt(0)) : asset.body;
    return respond(body, asset.type, 200, { 'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=3600' : 'no-cache' });
  };
}
