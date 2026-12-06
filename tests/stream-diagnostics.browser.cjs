const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

test('automatically records recent feature and stream events without polling layout or exporting private values', async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 751 }, isMobile: true, hasTouch: true });
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<meta name="viewport" content="width=device-width,initial-scale=1"><style>#chat{width:100%;height:560px;overflow:auto}.mes_text p{min-height:160px} #overlay{position:fixed;inset:0;background:white;z-index:99999;}</style><div id="sheld"><div id="chat"><div class="mes last_mes" mesid="0"><div class="mes_text"></div></div></div></div><div id="extensions_settings"></div><div id="extensionsMenu"></div><dialog id="overlay">Synthetic overlay</dialog>' }));
    await page.goto('http://font-fixture.invalid');
    await page.evaluate(() => {
      document.querySelector('.mes_text').innerHTML = '<p>private-marker-not-in-log</p>'.repeat(12);
      localStorage.setItem('fm_zijing_v2', JSON.stringify({
        g: { global: { family: 'f:private-font-id', sbFamily: 'f:private-font-id' } },
        extraPluginPanels: '#private-panel-marker',
        fonts: [{ id: 'private-font-id', name: 'private-font-name', kind: 'css',
          fams: ['DiagnosticStatusFace'], styles: ['@font-face{font-family:DiagnosticStatusFace;src:local("Arial")}'] }],
      }));
      Object.defineProperty(navigator, 'clipboard', { value: { writeText() { throw Error('synthetic denial'); } } });
      Object.defineProperty(document, 'hidden', { value: false });
      window.diagLayoutReads = 0;
      window.diagIntervals = 0;
      const readBounds = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function () {
        if (new Error().stack.includes('sampleStreamDiag')) diagLayoutReads++;
        return readBounds.call(this);
      };
      const interval = window.setInterval.bind(window);
      window.setInterval = (callback, ...args) => {
        if (String(callback).includes('sampleStreamDiag')) diagIntervals++;
        return interval(callback, ...args);
      };
    });
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '..', 'index.js'), 'utf8') });
    await page.evaluate(() => {
      const copy = document.querySelector('#fm-diag-copy');
      copy.closest('details').open = true;
      document.querySelector('#chat').dispatchEvent(new Event('scroll'));
      document.querySelector('#fm-ext-ball').click();
      document.querySelector('#fm-btn').click();
    });
    const transition = (key, value) => page.evaluate(async ([key, value]) => {
      document.body.dataset[key] = value;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, [key, value]);
    await transition('swiping', 'true');
    await transition('swiping', 'false');
    await transition('generating', 'true');
    await page.evaluate(() => {
      const body = document.querySelector('.mes_text');
      body.firstElementChild.remove();
      body.insertAdjacentHTML('beforeend', '<section id="stream-wrapper"><p style="font-family:serif!important">Wrapped paragraph</p></section>');
      for (let n = 0; n < 100; n++) document.querySelector('#chat').dispatchEvent(new Event('scroll'));
    });
    const wrapper = page.locator('#stream-wrapper');
    await page.waitForTimeout(850);
    assert.equal(await wrapper.getAttribute('data-fm-with-p'), null);
    assert.equal(await wrapper.locator('p').evaluate(p => p.style.fontFamily), 'serif');
    await page.evaluate(() => document.querySelector('#fm-diag-copy').click());
    const first = JSON.parse(await page.locator('#fm-diag-log').inputValue());
    assert.ok(first.rows.some(row => row.event === 'copy' && row.generating));
    await transition('generating', 'false');
    await page.waitForFunction(() => {
      const wrapper = document.querySelector('#stream-wrapper');
      return wrapper?.hasAttribute('data-fm-with-p') && wrapper.firstElementChild.style.fontFamily.includes('DiagnosticStatusFace');
    });
    await page.evaluate(() => {
      document.querySelector('#fm-ext-sw').click();
      document.querySelector('#fm-diag-copy').click();
    });
    const raw = await page.locator('#fm-diag-log').inputValue();
    const report = JSON.parse(raw);
    assert.equal(report.kind, 'TT-FontManager diagnostic');
    assert.equal(report.schema, 4);
    assert.deepEqual(report.phases, []);
    assert.ok(report.rows.some(row => row.event === 'swipe-start' && !row.generating));
    assert.ok(report.rows.some(row => row.event === 'swipe-end'));
    assert.ok(report.rows.some(row => row.event === 'generation-start' && !row.swiping));
    assert.equal(report.rows.filter(row => row.event === 'scroll').length, 1);
    const scroll = report.rows.find(row => row.event === 'scroll');
    assert.equal(scroll.reply.tailTag, 'section');
    assert.equal(scroll.reply.paragraphs, 12);
    assert.ok(scroll.reply.sampleNodes.length <= 3);
    assert.deepEqual(scroll.fontWrites, {});
    assert.equal(report.rows.at(-1).event, 'generation-end');
    assert.equal(report.settings.enabled, false);
    assert.equal(report.settings.protection.customPanels, 1);
    assert.ok(report.features.some(row => row.event === 'ball-click' && row.source === 'forwarded-or-keyboard'));
    assert.ok(report.features.some(row => row.event === 'panel' && row.outcome === 'opened'));
    assert.ok(report.features.some(row => row.event === 'settings' && row.sections.includes('enabled')));
    assert.deepEqual(await page.evaluate(() => [diagLayoutReads, diagIntervals]), [0, 0]);
    assert.equal(report.display[0].event, 'start');
    const display = report.display.at(-1);
    assert.equal(display.event, 'copy');
    assert.ok(report.display.some(row => row.statusFonts.some(font => font.scope === 'global' && font.source === 'css')));
    assert.match(display.panelBg, /^#[\da-f]{6}$/i);
    assert.match(display.ballBg, /^#[\da-f]{6}$/i);
    assert.ok(!raw.includes('private-marker-not-in-log'));
    assert.ok(!raw.includes('private-font-'));
    assert.ok(!raw.includes('DiagnosticStatusFace'));
    assert.ok(!raw.includes('private-panel-marker'));
    assert.ok(!raw.includes('Wrapped paragraph'));
  } finally { await browser.close(); }
});
