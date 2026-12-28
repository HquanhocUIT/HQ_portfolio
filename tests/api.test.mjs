import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createApp } from '../backend/src/app.mjs';
import { copy, projects } from '../backend/src/content.mjs';

const portfolio = { copy: { vi: {}, en: {} }, projects: [{ id: 'battery' }] };
const app = createApp({ portfolio, loadAsset: async path => path === '/index.html' ? { body: '<h1>Portfolio</h1>', type: 'text/html' } : null });

test('portfolio API serves the public content and rejects mutation methods', async () => {
  const response = await app(new Request('https://portfolio.test/api/portfolio'));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), portfolio);
  assert.match(response.headers.get('content-type'), /application\/json/);
  const rejected = await app(new Request('https://portfolio.test/api/portfolio', { method: 'POST' }));
  assert.equal(rejected.status, 405);
  assert.equal(rejected.headers.get('allow'), 'GET, HEAD');
});

test('assets, health, HEAD and missing paths have correct HTTP behavior', async () => {
  assert.match(await (await app(new Request('https://portfolio.test/'))).text(), /Portfolio/);
  assert.equal((await app(new Request('https://portfolio.test/api/health'))).status, 200);
  assert.equal(await (await app(new Request('https://portfolio.test/', { method: 'HEAD' }))).text(), '');
  assert.equal((await app(new Request('https://portfolio.test/api/unknown'))).status, 404);
  assert.equal((await app(new Request('https://portfolio.test/.env'))).status, 404);
});

test('responses set basic browser protections without allowing cross-origin API access', async () => {
  const response = await app(new Request('https://portfolio.test/'));
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
  assert.match(response.headers.get('content-security-policy'), /default-src 'self'/);
});

test('SEO serves preferred URLs and project summaries in the original HTML', async () => {
  const template = await readFile(new URL('../frontend/index.html', import.meta.url), 'utf8');
  const site = createApp({
    portfolio: { copy, projects },
    loadAsset: async path => path === '/index.html' ? { type: 'text/html', body: template } : null,
  });
  const origin = 'https://nguyenphanhoangquan.id.vn';
  const response = path => site(new Request('https://preview.test' + path));
  const body = async path => (await response(path)).text();

  assert.ok((await body('/?lang=en')).includes(`rel="canonical" href="${origin}/"`));
  const room = await body('/?room=data&lang=en&ref=example');
  assert.ok(room.includes(`rel="canonical" href="${origin}/?room=data"`));
  assert.match(room, /<h1 id="room-title" tabindex="-1">OLAP &amp; BI<\/h1>/);
  assert.match(room, /<h2>Superstore Retail Analytics<\/h2>/);
  assert.match(await body('/?room=ai'), /name="robots" content="noindex, follow"/);

  const sitemap = await response('/sitemap.xml');
  assert.match(sitemap.headers.get('Content-Type'), /^application\/xml/);
  const listing = await sitemap.text();
  for (const path of ['/', '/?room=data', '/?room=ba', '/?room=web']) {
    assert.ok(listing.includes(`<loc>${origin}${path}</loc>`));
  }
  assert.doesNotMatch(listing, /room=ai/);
  assert.ok((await body('/robots.txt')).includes(`Sitemap: ${origin}/sitemap.xml`));
});
