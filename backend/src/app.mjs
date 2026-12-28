export function createApp({ portfolio, loadAsset }) {
  const origin = 'https://nguyenphanhoangquan.id.vn';
  const rooms = ['data', 'ba', 'web', 'ai'];
  const copy = portfolio.copy.vi;
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
  const canonicalFor = room => origin + (room ? '/?room=' + room : '/');

  function renderHtml(template, requestedRoom) {
    const room = rooms.includes(requestedRoom) ? requestedRoom : null;
    const roomTitle = room ? copy[room] : '';
    const title = room ? roomTitle + ' — ' + copy.title : copy.title;
    const intro = room === 'ai' ? copy.ongoingStatusLabel : copy[room + 'Intro'];
    const description = room
      ? roomTitle + ' · Nguyễn Phan Hoàng Quân. ' + intro
      : copy.meta;
    const canonical = canonicalFor(room);
    const metadata = `<title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin}/assets/hoang-quan.jpg">
  <meta property="og:image:alt" content="${escapeHtml(copy.portraitAlt)}">
  <meta name="twitter:card" content="summary">
  ${room === 'ai' ? '<meta name="robots" content="noindex, follow">' : ''}`;
    const html = template.replace('<!-- page-metadata -->', () => metadata);
    if (!room) return html;

    // Keep a readable room on direct requests while the interactive UI loads.
    const projects = portfolio.projects.filter(project => project.categories?.includes(room)).map(project => {
      const summary = room === 'ba' ? project.gallery?.summary?.vi : project.description.vi;
      return `<article class="room-summary">
        <h2>${escapeHtml(project.title.vi)}</h2>
        <p>${escapeHtml(summary || project.description.vi)}</p>
      </article>`;
    }).join('');
    return html.replace('<body id="top">', '<body id="top" class="in-room">')
      .replace('<section id="room" aria-labelledby="room-title" hidden>', '<section id="room" aria-labelledby="room-title">')
      .replace('<!-- room-title -->', () => escapeHtml(roomTitle))
      .replace('<!-- room-intro -->', () => escapeHtml(intro))
      .replace('<!-- room-projects -->', () => projects);
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[null, ...rooms.filter(room => room !== 'ai')].map(room => `  <url><loc>${canonicalFor(room)}</loc></url>`).join('\n')}
</urlset>
`;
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
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/robots.txt') return respond(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, 'text/plain; charset=utf-8');
    if (path === '/sitemap.xml') return respond(sitemap, 'application/xml; charset=utf-8');
    if (path === '/api/portfolio') return respond(payload, 'application/json; charset=utf-8', 200, { 'Cache-Control': 'no-cache' });
    if (path === '/api/health') return respond('{"status":"ok"}', 'application/json; charset=utf-8', 200, { 'Cache-Control': 'no-store' });
    if (path.startsWith('/api/')) return respond('{"error":{"code":"NOT_FOUND","message":"Endpoint not found."}}', 'application/json; charset=utf-8', 404);
    const asset = await loadAsset(path === '/' ? '/index.html' : path);
    if (!asset) return respond('Not found', 'text/plain; charset=utf-8', 404);
    const body = asset.type.startsWith('text/html')
      ? renderHtml(asset.body, url.searchParams.get('room'))
      : asset.base64 ? Uint8Array.from(atob(asset.body), character => character.charCodeAt(0)) : asset.body;
    return respond(body, asset.type, 200, { 'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=3600' : 'no-cache' });
  };
}
