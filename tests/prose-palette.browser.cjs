const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

const plugin = path.join(__dirname, '..', 'index.js');
const markup = `<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style id="custom-style">
:root { --paper: #f2f2f0; --ink: #101010; --muted: #505050; }
@media (prefers-color-scheme:dark) { :root { --paper:#262625; --ink:#ededed; --muted:#bcbcbc; } }
:root { --SmartThemeBodyColor: var(--ink) !important; --SmartThemeEmColor: var(--muted) !important; }
body,#chat { background: var(--paper); color: var(--ink); }
.mes_text em { color: var(--muted); }
</style>
<div id="extensions_settings"></div><div id="extensionsMenu"></div>
<div id="chat"><div class="mes" is_user="false"><div class="mes_text">
<p id="prose">Example <em id="accent">emphasis</em></p>
</div></div></div>`;

test('refreshes followed prose through live theme changes without rebuilding typography', async t => {
  const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
  t.after(() => browser.close());
  const setup = async settings => {
    const page = await browser.newPage({ viewport: { width: 360, height: 751 }, isMobile: true, hasTouch: true, colorScheme: 'light' });
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: markup }));
    await page.goto('http://prose-palette-fixture.invalid/');
    await page.evaluate(options => localStorage.setItem('fm_zijing_v2', JSON.stringify({
      g: { text: { size: 24 } }, colorFollow: true, ui: { bg: 'gray', ballFollow: false }, ...options,
    })), settings);
    await page.addScriptTag({ path: plugin });
    return page;
  };
  const palette = page => page.evaluate(() => [
    getComputedStyle(document.getElementById('prose')).color,
    getComputedStyle(document.getElementById('accent')).color,
  ]);
  const awaitInk = (page, rgb) => page.waitForFunction(
    color => getComputedStyle(document.getElementById('prose')).color === color, rgb, { timeout: 1500 },
  );
  const page = await setup({});
  const first = await palette(page);
  const style = await page.locator('#fm-style-top').textContent();
  assert.equal(first[0], 'rgb(16, 16, 16)');
  await page.emulateMedia({ colorScheme: 'dark' });
  await awaitInk(page, 'rgb(237, 237, 237)');
  assert.notEqual((await palette(page))[1], first[1]);
  assert.equal(await page.locator('#fm-style-top').textContent(), style);
  assert.equal(await page.locator('#prose').evaluate(el => getComputedStyle(el).fontSize), '24px');
  await page.emulateMedia({ colorScheme: 'light' });
  await awaitInk(page, 'rgb(16, 16, 16)');
  assert.deepEqual(await palette(page), first);
  await page.evaluate(() => {
    document.getElementById('custom-style').textContent += ':root{--ink:#304050}';
  });
  await awaitInk(page, 'rgb(48, 64, 80)');
  await page.evaluate(() => window.__fm_cleanup());
  assert.equal(await page.locator('#fm-prose-palette').count(), 0);
  await page.close();

  const custom = await setup({ colors: { text: '#316b52' } });
  const customStart = await palette(custom);
  assert.equal(customStart[0], 'rgb(49, 107, 82)');
  await custom.emulateMedia({ colorScheme: 'dark' });
  await custom.waitForFunction(old => getComputedStyle(document.getElementById('accent')).color !== old, customStart[1], { timeout: 1500 });
  assert.equal((await palette(custom))[0], customStart[0]);
  await custom.close();

  const off = await setup({ colorFollow: false });
  await off.emulateMedia({ colorScheme: 'dark' });
  await awaitInk(off, 'rgb(237, 237, 237)');
  assert.equal(await off.locator('#fm-prose-palette').textContent(), '');
  await off.close();
});

