import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(pathToFileURL(process.argv[2]).href);
const site = process.argv[3] || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
const errors = [];
const broken = [];
await mkdir('test-results', { recursive: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
page.setDefaultTimeout(10000);
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('response', response => { if (response.status() >= 400) broken.push(`${response.status()} ${response.url()}`); });
try {
  await page.goto(new URL('/?lang=vi', site).href);
  await page.locator('#project-grid > .project-card').last().waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('#project-grid > .project-card').count(), 5);
  assert.equal(await page.getAttribute('html', 'lang'), 'vi');
  assert.match(await page.locator('h1').innerText(), /Hoàng Quân/);
  assert.equal(await page.locator('a[href^="mailto:"]').count(), 1);
  await page.screenshot({ path: 'test-results/desktop-vi.png', fullPage: true });
  console.log('Initial page and screenshot passed.');
  const room = page.locator('#work-room');
  const detail = page.locator('#project-dialog');
  const scopes = {
    web: ['battery', 'ganh', 'area', 'travel'],
    data: ['superstore', 'area'],
    ba: [],
    ai: [],
  };
  for (const [scope, expectedProjects] of Object.entries(scopes)) {
    const entry = page.locator(`[data-room="${scope}"]`);
    await entry.focus();
    await page.keyboard.press('Enter');
    await room.waitFor();
    assert.equal(await room.getAttribute('data-discipline'), scope);
    assert.equal(new URL(page.url()).searchParams.get('room'), scope);
    const bounds = await room.evaluate(element => ({ width: element.offsetWidth, height: element.offsetHeight }));
    assert.deepEqual(bounds, page.viewportSize());
    assert.equal(await room.locator('#room-summary li').count(), 4);
    assert.deepEqual(await room.locator('.project-card').evaluateAll(cards => cards.map(card => card.dataset.project)), expectedProjects);
    if (scope === 'web') {
      await room.locator('.project-links [data-open="area"]').click();
      assert.equal(await detail.locator('#dialog-title').innerText(), 'Cellaxnet');
      await page.keyboard.press('Escape');
      assert.equal(await detail.isVisible(), false);
      assert.equal(await room.isVisible(), true);
    }
    await page.keyboard.press('Escape');
    assert.equal(await room.isVisible(), false);
    assert.equal(await entry.evaluate(element => element === document.activeElement), true);
    await page.waitForURL(url => !url.searchParams.has('room'));
    if (scope === 'web') {
      await page.goForward();
      await room.waitFor();
      await page.goBack();
      await room.waitFor({ state: 'hidden' });
    }
  }
  await page.locator('[data-room="data"]').click();
  await room.waitFor();
  assert.equal(await room.locator('.project-card').count(), 2);
  await page.locator('#close-room').click();
  await page.waitForURL(url => !url.searchParams.has('room'));
  await page.locator('[data-lang="en"]').click();
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.locator('#project-grid > .project-card').count(), 5);
  assert.equal(await page.locator('#work-title').textContent(), 'Explore my work by discipline.');
  const layout = await page.locator('#project-grid > .project-card').evaluateAll(cards => cards.map(card => {
    const cardBox = card.getBoundingClientRect();
    const infoBox = card.querySelector('.project-info').getBoundingClientRect();
    return { id: card.dataset.project, fits: infoBox.bottom <= cardBox.bottom + 1 };
  }));
  assert.ok(layout.every(item => item.fits), JSON.stringify(layout));
  await page.locator('[data-project="area"] .project-links button').click();
  assert.equal(await detail.evaluate(element => element.open), true);
  assert.match(await page.locator('#dialog-title').textContent(), /Cellaxnet/);
  assert.match(await page.locator('#dialog-content').innerText(), /XGBoost/);
  await page.screenshot({ path: 'test-results/project-detail-en.png' });
  await page.keyboard.press('Escape');
  console.log('Filters, language switch, and project dialog passed.');
  assert.equal(await detail.evaluate(element => element.open), false);
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.open), 'area');
  await page.reload();
  await page.locator('#project-grid > .project-card').last().waitFor();
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  await page.locator('#copy-email').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'nguyenphanhoangquan123@gmail.com');
  assert.match(await page.locator('#copy-status').innerText(), /copied/);
  await page.screenshot({ path: 'test-results/desktop-en.png', fullPage: true });
  console.log('Language persistence and clipboard passed.');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const language of ['vi', 'en']) {
      await page.locator(`[data-lang="${language}"]`).click();
      const bounds = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
      assert.ok(bounds.content <= bounds.viewport, `Horizontal overflow: ${JSON.stringify({ width, language, ...bounds })}`);
      results.push({ width, language, horizontalOverflow: false });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-lang="vi"]').click();
  await page.locator('.menu-button').click();
  assert.equal(await page.locator('.menu-button').getAttribute('aria-expanded'), 'true');
  await page.locator('#navigation a[href="#work"]').click();
  assert.equal(await page.locator('.menu-button').getAttribute('aria-expanded'), 'false');
  await page.locator('.menu-button').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.menu-button').getAttribute('aria-expanded'), 'false');
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: 'test-results/mobile-vi.png', fullPage: true });
  await page.locator('[data-project="battery"] .project-cover').click();
  assert.equal(await detail.evaluate(element => element.open), true);
  const dialogBounds = await detail.boundingBox();
  assert.ok(dialogBounds.width <= 390);
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  const imageFailures = await page.locator('img').evaluateAll(images => images.filter(image => image.complete && image.naturalWidth === 0).map(image => image.src));
  assert.deepEqual(imageFailures, []);
  const lastMilestone = page.locator('.story-timeline li').last();
  await lastMilestone.evaluate(item => item.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => document.querySelector('.story-year').textContent === '2024');
  assert.equal(await lastMilestone.getAttribute('aria-current'), 'step');
  assert.equal(await page.locator('#milestones').evaluate(element => element.nextElementSibling.id), 'about');
  for (const [certificate, filename] of [['aisc26', 'cert-aisc26.png'], ['tiktok', 'cert-tiktok.jpg'], ['area303', 'cert-area303.jpg'], ['swin', 'cert-swin-2026.png']]) {
    await page.locator(`.story-timeline [data-cert="${certificate}"]`).click();
    const image = detail.locator('#dialog-content img');
    assert.equal(await image.getAttribute('src'), `./assets/${filename}`);
    await image.evaluate(element => element.decode());
    await page.keyboard.press('Escape');
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(broken, []);
  const report = { passed: true, viewports: results, assertions: ['locale switching and persistence', 'door transitions, discipline rooms, and browser history', 'category filtering across locales', 'project dialog and Escape/focus restore', 'mobile navigation and Escape', 'email clipboard', 'reduced motion', 'no broken assets or browser errors'], errors, broken };
  await writeFile('test-results/browser-report.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally { await browser.close(); }
