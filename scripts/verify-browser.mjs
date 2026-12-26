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
  await page.locator('#star-nodes [data-star]').last().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].filter(img => img.offsetParent !== null).map(img => img.complete ? Promise.resolve() : Promise.race([new Promise(r => { img.onload = r; img.onerror = r; }), new Promise(r => setTimeout(r, 1500))]))));
  await page.waitForTimeout(600);

  assert.equal(await page.getAttribute('html', 'lang'), 'vi');
  assert.match(await page.locator('h1').innerText(), /Hoàng Quân/);
  assert.match(await page.locator('.hero-role').innerText(), /Business Data Analyst/);
  assert.equal(await page.locator('#star-nodes [data-star]').count(), 5);
  assert.equal(await page.locator('#star-nodes [data-star="superstore"]').getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('#star-inspector h3').innerText(), /Superstore Retail Analytics/);
  assert.equal(await page.locator('a[href^="mailto:"]').count(), 1);
  await page.screenshot({ path: 'test-results/desktop-vi.png', fullPage: true });
  console.log('Initial desktop VI page and default Superstore star passed.');

  const notebook = page.locator('.notebook');
  await notebook.click();
  assert.match(await page.locator('.hero-role').innerText(), /Power BI/);
  await notebook.click();
  await notebook.click();
  assert.match(await page.locator('.hero-role').innerText(), /Business Data Analyst/);
  const cord = page.locator('.cord');
  await cord.click();
  assert.equal(await cord.getAttribute('aria-pressed'), 'true');
  await cord.press('Enter');
  assert.equal(await cord.getAttribute('aria-pressed'), 'false');

  await page.locator('.doors [data-room="web"]').click();
  await page.waitForURL(url => url.hash === '#projects');
  await page.locator('.door-flight').waitFor({ state: 'detached' });
  assert.equal(await page.locator('[data-filter="web"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#star-inspector [data-open]').click();
  assert.equal(await page.locator('#project-dialog').isVisible(), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#star-nodes [data-star]').count(), 4);
  await page.locator('#star-nodes [data-star="area"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#star-nodes [data-star="area"]').getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('#star-inspector h3').innerText(), /Cellaxnet/);

  await page.locator('.filter-pill[data-filter="data"]').click();
  assert.equal(await page.locator('#star-nodes [data-star]').count(), 2);
  assert.equal(await page.locator('#star-nodes [data-star="superstore"]').getAttribute('aria-pressed'), 'true');

  await page.locator('.filter-pill[data-filter="ba"]').click();
  assert.equal(await page.locator('#star-nodes [data-star]').count(), 0);
  assert.match(await page.locator('#star-inspector').innerText(), /Business Analyst/);
  assert.match(await page.locator('#star-inspector').innerText(), /UML/);

  await page.locator('.filter-pill[data-filter="ai"]').click();
  assert.equal(await page.locator('#star-nodes [data-star]').count(), 3);
  assert.match(await page.locator('#star-inspector').innerText(), /y khoa|medical/i);

  await page.locator('.filter-pill[data-filter="all"]').click();
  assert.equal(await page.locator('#star-nodes [data-star]').count(), 5);
  assert.equal(await page.locator('#star-nodes [data-star="superstore"]').getAttribute('aria-pressed'), 'true');

  await page.locator('[data-lang="en"]').click();
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.locator('#work-title').textContent(), 'Project star map.');
  assert.match(await page.locator('#star-inspector h3').innerText(), /Superstore Retail Analytics/);

  await page.reload();
  await page.locator('#star-nodes [data-star]').last().waitFor();
  assert.equal(await page.getAttribute('html', 'lang'), 'en');

  await page.locator('#copy-email').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'nguyenphanhoangquan123@gmail.com');
  assert.match(await page.locator('#copy-status').innerText(), /copied/);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/desktop-en.png', fullPage: true });
  console.log('Filters, star selection, language persistence, and clipboard passed.');

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const language of ['vi', 'en']) {
      await page.locator(`[data-lang="${language}"]`).click();
      const bounds = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
      assert.ok(bounds.content <= bounds.viewport, `Horizontal overflow: ${JSON.stringify({ width, language, ...bounds })}`);
      results.push({ width, language, horizontalOverflow: false });
    }
  }

  await page.setViewportSize({ width: 768, height: 900 });
  assert.equal(await page.locator('.starmap-workspace').isVisible(), false);
  assert.equal(await page.locator('#project-grid').isVisible(), true);
  assert.equal(await page.locator('#project-grid > .project-card').count(), 5);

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

  const detail = page.locator('#project-dialog');
  await page.locator('[data-project="battery"] .project-cover').click();
  assert.equal(await detail.evaluate(element => element.open), true);
  const dialogBounds = await detail.boundingBox();
  assert.ok(dialogBounds.width <= 390);
  await page.keyboard.press('Escape');
  assert.equal(await detail.evaluate(element => element.open), false);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  const imageFailures = await page.locator('img').evaluateAll(images => images.filter(image => image.complete && image.naturalWidth === 0).map(image => image.src));
  assert.deepEqual(imageFailures, []);

  assert.equal(await page.locator('#milestones').evaluate(element => element.nextElementSibling.id), 'about');
  const lastMilestone = page.locator('.story-timeline li').last();
  await lastMilestone.evaluate(item => item.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => document.querySelector('.story-year').textContent === '2024');
  assert.equal(await lastMilestone.getAttribute('aria-current'), 'step');

  for (const [certificate, filename] of [['aisc26', 'cert-aisc26.png'], ['tiktok', 'cert-tiktok.jpg'], ['area303', 'cert-area303.jpg'], ['swin', 'cert-swin-2026.png']]) {
    const trigger = page.locator(`.story-timeline [data-cert="${certificate}"]`);
    await trigger.click();
    const image = detail.locator('#dialog-content img');
    assert.equal(await image.getAttribute('src'), `./assets/${filename}`);
    await image.evaluate(element => element.decode());
    await page.keyboard.press('Escape');
    assert.equal(await trigger.evaluate(el => el === document.activeElement), true);
  }

  assert.deepEqual(errors, []);
  assert.deepEqual(broken, []);
  const report = {
    passed: true,
    viewports: results,
    assertions: [
      'hero Business Data Analyst, notebook, light switch, door entrance and project detail',
      'navy project star map with default Superstore selection',
      'discipline filtering across web, data, ba (ongoing), and ai',
      'desktop 2-column star map + inspector & mobile card list priority',
      'achievements timeline before about & certificate dialog focus restore',
      'locale switching and persistence across vi/en',
      'reduced motion & zero horizontal overflow at 320/390/768/1024/1440',
      'no broken assets or browser errors',
    ],
    errors,
    broken,
  };
  await writeFile('test-results/browser-report.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally { await browser.close(); }
