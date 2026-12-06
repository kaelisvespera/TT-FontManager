const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

test('records distinct swipe/generation and visible post-run samples without chat text', async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 751 }, isMobile: true, hasTouch: true });
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<meta name="viewport" content="width=device-width,initial-scale=1"><style>#chat{width:100%;height:560px;overflow:auto}.mes_text p{min-height:160px} #overlay{position:fixed;inset:0;background:white;z-index:99999;}</style><div id="sheld"><div id="chat"><div class="mes last_mes" mesid="0"><div class="mes_text"></div></div></div></div><div id="extensions_settings"></div><div id="extensionsMenu"></div><dialog id="overlay">Synthetic overlay</dialog>' }));
    await page.goto('http://font-fixture.invalid');
    await page.evaluate(() => {
      document.querySelector('.mes_text').innerHTML = '<p>private-marker-not-in-log</p>'.repeat(12);
      localStorage.setItem('fm_zijing_v2', JSON.stringify({
        g: { global: { sbFamily: 'f:private-font-id' } },
        fonts: [{ id: 'private-font-id', name: 'private-font-name', kind: 'css',
          fams: ['DiagnosticStatusFace'], styles: ['@font-face{font-family:DiagnosticStatusFace;src:local("Arial")}'] }],
      }));
      Object.defineProperty(navigator, 'clipboard', { value: { writeText() { throw Error('synthetic denial'); } } });
      Object.defineProperty(document, 'hidden', { value: false });
    });
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '..', 'index.js'), 'utf8') });
    await page.evaluate(() => {
      const box = document.querySelector('#fm-ext-settings');
      const start = box.querySelector('#fm-diag-start');
      start.closest('details').open = true;
      start.click();
    });
    const transition = (key, value) => page.evaluate(async ([key, value]) => {
      document.body.dataset[key] = value;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, [key, value]);
    await transition('swiping', 'true');
    await transition('swiping', 'false');
    await page.waitForTimeout(670);
    await transition('generating', 'true');
    await page.evaluate(() => { document.querySelector('.mes_text p').remove(); });
    await transition('generating', 'false');
    await page.waitForTimeout(650);
    await page.evaluate(() => {
      document.querySelector('#overlay').showModal();
      document.querySelector('#fm-diag-copy').click();
    });
    const raw = await page.locator('#fm-diag-log').inputValue();
    const report = JSON.parse(raw);
    assert.equal(report.schema, 2);
    assert.ok(report.rows.some(row => row.event === 'swipe-start' && !row.generating));
    const swipeEnd = report.rows.find(row => row.event === 'swipe-end');
    assert.ok(swipeEnd);
    assert.ok(report.rows.filter(row => row.event === 'after-swipe').length >= 2);
    assert.ok(report.rows.some(row => row.event === 'generation-start' && !row.swiping));
    assert.ok(report.rows.some(row => row.event === 'generation-end' && row.removed >= 1));
    assert.ok(report.rows.filter(row => row.event === 'after-generation').length >= 2);
    assert.equal(report.rows.at(-1).event, 'copy');
    assert.equal(report.rows.at(-1).chat.overlay, 'dialog');
    assert.ok(report.rows.some(row => row.chat?.center === 'reply'));
    assert.equal(report.display[0].event, 'start');
    const display = report.display.at(-1);
    assert.equal(display.event, 'stop');
    assert.deepEqual(display.statusFonts, [{ scope: 'global', source: 'css', ready: true, rule: true }]);
    assert.match(display.panelBg, /^#[\da-f]{6}$/i);
    assert.match(display.ballBg, /^#[\da-f]{6}$/i);
    assert.ok(!raw.includes('private-marker-not-in-log'));
    assert.ok(!raw.includes('private-font-'));
    assert.ok(!raw.includes('DiagnosticStatusFace'));
  } finally { await browser.close(); }
});
