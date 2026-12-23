import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../backend/src/app.mjs';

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
