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
  await page.locator('[data-lang=vi]:enabled').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.race([
    Promise.allSettled([...document.images].filter(img => img.loading !== 'lazy').map(img => img.decode())),
    new Promise(resolve => setTimeout(resolve, 1500)),
  ]));
  await page.waitForTimeout(600);

  assert.equal(await page.getAttribute('html', 'lang'), 'vi');
  assert.match(await page.locator('#hero-title').innerText(), /Hoàng Quân/);
  assert.match(await page.locator('.hero-role').innerText(), /Business Data Analyst/);
  assert.deepEqual(await page.locator('.doorway').evaluateAll(doors => doors.map(door => door.dataset.room)), ['data', 'ba', 'web', 'ai']);
  assert.equal(await page.locator('#work').evaluate(el => el.nextElementSibling.id), 'milestones');
  assert.equal(await page.locator('#room').isVisible(), false);
  assert.equal(await page.locator('a[href^="mailto:"]').count(), 1);
  await page.screenshot({ path: 'test-results/desktop-vi.png', fullPage: true });
  console.log('Initial desktop VI page and four doors passed.');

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

  const waitForRoom = async key => {
    await page.waitForURL(url => url.searchParams.get('room') === key);
    await page.waitForFunction(() => !document.documentElement.classList.contains('travelling'));
    assert.equal(await page.locator('#room').isVisible(), Boolean(key));
    assert.equal(await page.locator('#work').isVisible(), !key);
  };
  const ids = () => page.locator('[data-project]').evaluateAll(nodes => nodes.map(el => el.dataset.project));
  const webDoor = page.locator('.doorway[data-room=web]');
  await page.locator('.hero-buttons [href="#work"]').click();
  for (const width of [821, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const key of ['data', 'ba', 'web', 'ai']) {
      const door = page.locator(`[data-room="${key}"]`);
      await door.hover();
      const [doorBounds, previewBounds] = await Promise.all([
        door.boundingBox(), page.locator('.door-preview').boundingBox(),
      ]);
      const gap = Math.max(
        previewBounds.x - doorBounds.x - doorBounds.width,
        doorBounds.x - previewBounds.x - previewBounds.width,
      );
      assert.ok(gap >= 12, `Door preview overlaps ${key} at ${width}px (gap ${gap})`);
    }
  }
  await webDoor.hover();
  await page.locator('.door-stage.previewing').waitFor();
  assert.equal(await page.locator('.door-preview h3').innerText(), 'Web Application');
  assert.equal(await page.locator('.door-preview li').count(), 4);
  await webDoor.click();
  await waitForRoom('web');
  assert.deepEqual(await ids(), ['battery', 'ganh', 'area', 'travel']);
  await page.locator('[data-project=battery] .monitor').click();
  assert.equal(await page.locator('#project-dialog').isVisible(), true);
  await page.keyboard.press('Escape');
  await page.goBack();
  await waitForRoom(null);
  assert.equal(await webDoor.evaluate(el => el === document.activeElement), true);

  await page.locator('[data-room=data]').focus();
  await page.keyboard.press('Enter');
  await waitForRoom('data');
  assert.deepEqual(await ids(), ['superstore']);
  assert.equal(await page.locator('.evidence-figure').count(), 9);
  assert.match(await page.locator('[data-project=superstore] .screen img').getAttribute('src'), /report-bq07-powerbi/);
  const evidenceButton = page.locator('[data-evidence-index="4"]');
  await evidenceButton.click();
  await page.locator('.evidence-dialog img').evaluate(img => img.decode());
  assert.match(await page.locator('#dialog-title').innerText(), /Excel PivotTable/);
  await page.keyboard.press('Escape');
  assert.equal(await evidenceButton.evaluate(el => el === document.activeElement), true);
  await page.locator('[data-lang="en"]').click();
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.match(await page.locator('#room-title').textContent(), /OLAP & BI/);
  await page.reload();
  await page.locator('#room-title').waitFor();
  await waitForRoom('data');
  assert.equal(await page.getAttribute('html', 'lang'), 'en');

  await page.locator('[data-switch=ba]').click();
  await waitForRoom('ba');
  assert.deepEqual(await ids(), ['travel']);
  assert.match(await page.locator('#room').innerText(), /VietJourney/);
  assert.equal(await page.locator('.evidence-figure').count(), 5);
  await page.locator('[data-evidence-index="4"]').click();
  await page.locator('.evidence-dialog img').evaluate(img => img.decode());
  assert.match(await page.locator('#dialog-title').innerText(), /State Diagram/);
  await page.keyboard.press('Escape');
  await page.locator('[data-switch=ai]').click();
  await waitForRoom('ai');
  assert.deepEqual(await ids(), []);
  assert.equal(await page.locator('#room-title').innerText(), 'AI Research');
  assert.equal(await page.locator('.evidence-figure').count(), 0);
  assert.equal(await page.locator('#room-intro').innerText(), 'Ongoing');
  assert.equal(await page.locator('.project-panel').count(), 0);
  await page.locator('[data-lang=vi]').click();
  assert.equal(await page.locator('#room-intro').innerText(), 'Đang thực hiện');
  await page.locator('[data-lang=en]').click();
  await page.locator('.room-back').click();
  await waitForRoom(null);
  assert.equal(await page.getAttribute('html', 'lang'), 'en');

  await page.locator('#copy-email').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'nguyenphanhoangquan123@gmail.com');
  assert.match(await page.locator('#copy-status').innerText(), /copied/);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/desktop-en.png', fullPage: true });
  console.log('Door previews, rooms, history, locale persistence, and clipboard passed.');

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

  const detail = page.locator('#project-dialog');
  await page.locator('[data-dot=ba]').click();
  await page.waitForFunction(() => document.querySelector('[data-room=ba]').classList.contains('selected'));
  await page.locator('[data-room=ba]').click();
  await waitForRoom('ba');
  await page.locator('.room-back').click();
  await waitForRoom(null);
  await page.locator('[data-dot=data]').click();
  await page.waitForFunction(() => document.querySelector('[data-room=data]').classList.contains('selected'));
  await page.locator('[data-room=data]').click();
  await waitForRoom('data');
  await page.locator('[data-project=superstore] .monitor').click();
  assert.equal(await detail.evaluate(element => element.open), true);
  const dialogBounds = await detail.boundingBox();
  assert.ok(dialogBounds.width <= 390);
  await page.keyboard.press('Escape');
  assert.equal(await detail.evaluate(element => element.open), false);

  await page.locator('.room-back').click();
  await waitForRoom(null);
  const returned = await page.locator('[data-room=data]').boundingBox();
  assert.ok(Math.abs(returned.x + returned.width / 2 - 195) < 2, 'Selected mobile door is centered after returning');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('[data-room=data]').click();
  await waitForRoom('data');
  await page.keyboard.press('Escape');
  await waitForRoom(null);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  const imageFailures = await page.locator('img').evaluateAll(images => images.filter(image => image.complete && image.naturalWidth === 0).map(image => image.src));
  assert.deepEqual(imageFailures, []);

  assert.equal(await page.locator('#milestones').evaluate(element => element.nextElementSibling.id), 'about');
  const lastMilestone = page.locator('.story-timeline li').last();
  await lastMilestone.evaluate(item => item.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => document.querySelector('.story-year').textContent === '2024');
  assert.equal(await lastMilestone.getAttribute('aria-current'), 'step');

  const ielts = page.locator('.certificate-grid .cert-score-card');
  assert.equal(await ielts.locator('h3').innerText(), 'IELTS');
  assert.equal(await ielts.locator('.status-badge').innerText(), '5.5');
  assert.equal(await ielts.locator('.score-value').innerText(), '5.5');
  assert.equal(await ielts.locator('button').count(), 0);
  assert.equal(await page.locator('.presence').evaluate(el => getComputedStyle(el).animationName), 'none');

  for (const [certificate, filename] of [['aisc26', 'cert-aisc26.png'], ['tiktok', 'cert-tiktok.jpg'], ['area303', 'cert-area303.jpg'], ['swin', 'cert-swin-2026.png']]) {
    const trigger = page.locator(`.story-timeline [data-cert="${certificate}"]`);
    await trigger.click();
    const image = detail.locator('#dialog-content img');
    assert.equal(await image.getAttribute('src'), `./assets/${filename}`);
    await image.evaluate(element => element.decode());
    await page.keyboard.press('Escape');
    assert.equal(await trigger.evaluate(el => el === document.activeElement), true);
  }

  const aqua = page.locator('[data-cert="oneaquahealth"]');
  await aqua.click();
  assert.equal(await detail.locator('#dialog-title').innerText(), 'OneAquaHealth IEEE Global Hackathon 2026');
  assert.match(await detail.locator('.dialog-description').innerText(), /AquaPass/);
  assert.equal(await detail.locator('img').getAttribute('src'), './assets/cert-oneaquahealth-2026.webp');
  await detail.locator('img').evaluate(image => image.decode());
  await page.keyboard.press('Escape');
  assert.equal(await aqua.evaluate(el => el === document.activeElement), true);

  assert.deepEqual(errors, []);
  assert.deepEqual(broken, []);
  const report = {
    passed: true,
    viewports: results,
    assertions: [
      'hero Business Data Analyst, notebook, light switch, door entrance and project detail',
      'room-specific projects, AI Research status and zoomable BI and UML galleries',
      'hover, keyboard, deep links, history and mobile door return position',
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
