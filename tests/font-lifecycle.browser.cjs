const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const testOrigin = 'http://font-lifecycle.invalid';
const scriptPath = path.join(__dirname, '..', 'index.js');
const systemFont = [
  process.env.WINDIR && path.join(process.env.WINDIR, 'Fonts', 'arial.ttf'),
  '/System/Library/Fonts/Supplemental/Arial.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
  '/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf',
].find(file => file && fs.existsSync(file));

async function openFixture(t, font, routeResource) {
  const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== testOrigin) return route.abort();
    if (url.pathname === '/') {
      return route.fulfill({ contentType: 'text/html', body: '<div id="extensionsMenu"></div><div id="extensions_settings"></div><div id="sheld"><div id="chat"><div class="mes last_mes" is_user="false"><div class="mes_text"><p>Sample</p></div></div></div></div>' });
    }
    if (url.pathname === '/sample.ttf' && systemFont) {
      return route.fulfill({ path: systemFont, contentType: 'font/ttf' });
    }
    if (routeResource) return routeResource(route, url.pathname);
    return route.abort();
  });
  await page.goto(testOrigin);
  await page.evaluate(font => {
    localStorage.setItem('fm_zijing_v2', JSON.stringify({
      tab: 'fonts', fonts: [font], g: { global: { family: 'f:' + font.id } },
    }));
  }, font);
  return page;
}

async function showLibrary(page) {
  await page.addScriptTag({ path: scriptPath });
  await page.locator('#fm-wand').click();
}

function libraryRow(page, id) {
  return page.locator(`#fm-panel .fm-li[data-id="${id}"]`);
}

async function waitForFace(page, family, present) {
  await page.waitForFunction(({ family, present }) => {
    const faces = [...document.fonts].filter(face => face.family === family);
    return present ? faces.some(face => face.status === 'loaded') : faces.length === 0;
  }, { family, present });
}

test('releases a filtered or closed preview, preserves the active face, and reopens a memory-only upload',
  { skip: !systemFont && 'A system TrueType font is required' }, async t => {
    const active = { id: 'active', name: 'Active', family: 'FM-active', kind: 'url', url: testOrigin + '/sample.ttf' };
    const page = await openFixture(t, active);
    await page.clock.install();
    await page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.transaction.db.name === 'fm_zijing_fonts') throw new DOMException('Full', 'QuotaExceededError');
        return put.apply(this, args);
      };
    });
    await showLibrary(page);
    await waitForFace(page, active.family, true);
    await page.locator('#fm-file').setInputFiles({
      name: 'Preview Only.ttf', mimeType: 'font/ttf', buffer: fs.readFileSync(systemFont),
    });
    const preview = page.locator('#fm-panel .fm-li').filter({ hasText: 'Preview Only' });
    await preview.locator('[data-act="lopen"]').click();
    const id = await preview.getAttribute('data-id');
    const family = 'FM-' + id;
    await waitForFace(page, family, true);

    // Let the initial eviction run while the preview is still displayed.
    await page.clock.runFor(1500);
    await waitForFace(page, family, true);
    const search = page.locator('#fm-lq');
    await search.fill(active.name);
    await preview.waitFor({ state: 'detached' });
    await page.clock.runFor(1000);
    await waitForFace(page, family, false);
    assert.equal(await page.locator('#fm-panel').isVisible(), true);
    await waitForFace(page, active.family, true);
    await search.fill('');
    await waitForFace(page, family, true);

    await page.getByRole('button', { name: '关闭字体管理面板' }).click();
    await page.clock.fastForward(5 * 60_000);
    await waitForFace(page, family, false);
    await waitForFace(page, active.family, true);
    assert.match(await page.locator('.mes_text p').evaluate(p => getComputedStyle(p).fontFamily), /FM-active/);

    await page.locator('#fm-wand').click();
    await waitForFace(page, family, true);
    await preview.locator('.fm-pvt').waitFor({ state: 'visible' });
  });

test('retries a failed CSS font from its library row', async t => {
  let available = false;
  const font = { id: 'css', name: 'Recoverable CSS', kind: 'css', fams: ['RecoveredCssFace'], links: [testOrigin + '/font.css'] };
  const page = await openFixture(t, font, (route, pathname) => {
    if (pathname !== '/font.css') return route.abort();
    return route.fulfill({
      status: available ? 200 : 503, contentType: 'text/css',
      body: available ? '@font-face{font-family:RecoveredCssFace;src:local("Arial"),local("DejaVu Sans")}' : '',
    });
  });
  await showLibrary(page);
  const row = libraryRow(page, font.id);
  await row.locator('[data-act="lopen"]').click();
  const retry = row.getByRole('button', { name: '重新加载' });
  await retry.waitFor({ state: 'visible' });
  available = true;
  await retry.click();
  await page.waitForFunction(() => [...document.fonts].some(face => face.family === 'RecoveredCssFace'));
  await retry.waitFor({ state: 'hidden' });
  assert.equal(await row.locator('.bad').count(), 0);
});

test('keeps working CSS in use while retrying the missing part of a font', async t => {
  const cssRule = family => `@font-face{font-family:${family};src:local("Arial"),local("DejaVu Sans")}`;
  const font = {
    id: 'partial', name: 'Two Sources', kind: 'css',
    styles: [cssRule('InlineFace')], links: [testOrigin + '/partial.css'],
  };
  let retrying = false, finishResponse;
  const responseGate = new Promise(resolve => { finishResponse = resolve; });
  const page = await openFixture(t, font, async (route, pathname) => {
    if (pathname !== '/partial.css') return route.abort();
    if (!retrying) return route.fulfill({ status: 503, contentType: 'text/css', body: '' });
    await responseGate;
    return route.fulfill({ contentType: 'text/css', body: cssRule('ExternalFace') });
  });
  await showLibrary(page);
  const row = libraryRow(page, font.id);
  await row.locator('[data-act="lopen"]').click();
  const retry = row.getByRole('button', { name: '重新加载' });
  await retry.waitFor({ state: 'visible' });
  const families = () => page.evaluate(() => [...document.fonts].map(face => face.family)
    .filter(family => family === 'InlineFace' || family === 'ExternalFace').sort());
  assert.deepEqual(await families(), ['InlineFace']);
  retrying = true;
  try {
    await Promise.all([page.waitForRequest(testOrigin + '/partial.css'), retry.click()]);
    assert.deepEqual(await families(), ['InlineFace']);
  } finally {
    finishResponse();
  }
  await page.waitForFunction(() => [...document.fonts].some(face => face.family === 'ExternalFace'));
  assert.deepEqual(await families(), ['ExternalFace', 'InlineFace']);
  await retry.waitFor({ state: 'hidden' });
  assert.equal(await row.locator('.bad').count(), 0);
});

test('retries a missing local font after its IndexedDB source returns',
  { skip: !systemFont && 'A system TrueType font is required' }, async t => {
    const font = { id: 'restored', name: 'Restored File', kind: 'file', family: 'FM-restored' };
    const page = await openFixture(t, font);
    await showLibrary(page);
    const row = libraryRow(page, font.id);
    await row.locator('[data-act="lopen"]').click();
    const retry = row.getByRole('button', { name: '重新加载' });
    await retry.waitFor({ state: 'visible' });
    await page.evaluate(async id => {
      const bytes = await (await fetch('/sample.ttf')).arrayBuffer();
      await new Promise((resolve, reject) => {
        const open = indexedDB.open('fm_zijing_fonts', 1);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('f', 'readwrite');
          tx.objectStore('f').put(bytes, id);
          tx.oncomplete = () => { db.close(); resolve(); };
          tx.onabort = () => { db.close(); reject(tx.error); };
        };
      });
    }, font.id);
    await retry.click();
    await waitForFace(page, font.family, true);
    await retry.waitFor({ state: 'hidden' });
    assert.equal(await row.locator('.bad').count(), 0);
  });
