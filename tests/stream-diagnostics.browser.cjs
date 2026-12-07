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
      window.streamCoverageScans = 0;
      const queryAll = Element.prototype.querySelectorAll;
      Element.prototype.querySelectorAll = function (selector) {
        if (selector === '*' && this.id === 'stream-wrapper' && document.body.dataset.generating === 'true') streamCoverageScans++;
        return queryAll.call(this, selector);
      };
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
    assert.equal(await page.evaluate(() => streamCoverageScans), 0);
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

test('keeps the first paragraph drop and distinguishes exact input changes across finish stages', async t => {
  const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: '<div id="chat"><div class="mes last_mes" mesid="0"><div class="mes_text"></div></div></div><div id="extensions_settings"></div>',
  }));
  await page.goto('https://font-finish-fixture.invalid');
  await page.clock.install();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: false });
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(report) { window.qaReport = report; } } });
    const eventTypes = { MESSAGE_RECEIVED: 'received', CHARACTER_MESSAGE_RENDERED: 'rendered' };
    const listeners = { received: [], rendered: [] };
    const eventSource = {
      on(type, handler) { listeners[type].push(handler); },
      removeListener(type, handler) { listeners[type] = listeners[type].filter(current => current !== handler); },
      makeFirst(type, handler) { this.removeListener(type, handler); listeners[type].unshift(handler); },
      makeLast(type, handler) { this.removeListener(type, handler); listeners[type].push(handler); },
      async emit(type) { for (const handler of [...listeners[type]]) await handler(0); },
    };
    const body = document.querySelector('.mes_text');
    const paragraphs = Array.from({ length: 12 }, (_, i) => `private paragraph ${i + 10}.`);
    const model = { mes: `private-original-AAA<div>\n${paragraphs.join('\n')}` };
    const fullReply = paragraphs.map(text => `<p>${text}</p>`).join('');
    body.innerHTML = fullReply;
    eventSource.on('received', () => { model.mes = model.mes.replace('AAA', 'BBB'); });
    const context = {
      chat: [model], eventTypes, eventSource, streamingProcessor: null,
      messageFormatter: {
        stage: { BEFORE_REGEX: 'before', AFTER_REGEX: 'after', AFTER_MARKDOWN: 'markdown' },
        hasHooks: stage => stage === 'markdown',
        runStage(_stage, text) { return text; },
      },
    };
    window.__TAURITAVERN__ = { api: { chatSurface: { protocolVersion: 1, isManagedOwnershipRequired: () => false } } };
    window.SillyTavern = { getContext: () => context };
    const format = (processed, html) => {
      const formatter = context.messageFormatter;
      const base = { messageId: 0 };
      formatter.runStage('before', model.mes, base);
      formatter.runStage('after', processed, base);
      return formatter.runStage('markdown', html, base);
    };
    const writeMesText = () => {
      body.innerHTML = format(model.mes.replace(paragraphs[9], ''), body.innerHTML);
    };
    const finalizeIntermediaryMessage = async () => {
      writeMesText();
      context.streamingProcessor.isFinished = true;
      document.body.dataset.generating = 'false';
      await eventSource.emit('received');
      // Mimic a content processor briefly marking this same live body as pending.
      body.replaceChildren();
      body.setAttribute('aria-busy', 'true');
      body.innerHTML = format(model.mes, fullReply);
      body.removeAttribute('aria-busy');
      eventSource.on('rendered', () => setTimeout(() => body.append(document.createElement('p')), 0));
      await eventSource.emit('rendered');
    };
    const originalRunStage = context.messageFormatter.runStage;
    window.qaStage = {
      start() {
        context.streamingProcessor = { messageId: 0, messageTextDom: body, result: model.mes, isFinished: false,
          writeMesText, finalizeIntermediaryMessage };
        document.body.dataset.generating = 'true';
      },
      scroll() { document.querySelector('#chat').dispatchEvent(new Event('scroll')); },
      collapse() {
        const chunk = '</DIV><details><summary>private summary</summary>';
        context.streamingProcessor.result += chunk;
        model.mes += chunk;
        body.innerHTML = '<p>private paragraph</p>'.repeat(3) +
          `<pre><code>${paragraphs[3]}</code></pre><details class="custom-rbt-think" data-rbt-mesid="0"><summary>private summary</summary><p>${paragraphs[6]}</p></details>`;
      },
      write() { context.streamingProcessor.writeMesText(0); },
      async finish() {
        const processor = context.streamingProcessor;
        await processor.finalizeIntermediaryMessage(0);
        window.qaNativeRestored = processor.writeMesText === writeMesText &&
          processor.finalizeIntermediaryMessage === finalizeIntermediaryMessage && context.messageFormatter.runStage === originalRunStage;
        context.streamingProcessor = null;
      },
    };
  });
  await page.addScriptTag({ path: path.join(__dirname, '..', 'index.js') });
  await page.evaluate(() => qaStage.start());
  await page.evaluate(() => qaStage.scroll());
  await page.clock.fastForward(800);
  await page.evaluate(() => { qaStage.collapse(); qaStage.scroll(); });
  await page.clock.fastForward(800);
  await page.evaluate(() => qaStage.write());
  await page.evaluate(() => qaStage.finish());
  await page.clock.fastForward(200);
  await page.evaluate(() => document.querySelector('#fm-diag-copy').click());
  const exported = await page.evaluate(() => qaReport);
  const log = JSON.parse(exported);
  assert.equal(log.rows.filter(row => row.event === 'scroll').length, 2);
  assert.equal(log.previewChanges.length, 1);
  const change = log.previewChanges[0];
  assert.equal(change.event, 'paragraph-drop');
  assert.equal(change.previousReply.paragraphs, 12);
  assert.equal(change.reply.paragraphs, 4);
  assert.deepEqual(change.tailDetails, { redBird: true, umbrellaControl: false, paragraphs: 1, codeBlock: false });
  assert.deepEqual(change.formatterHooks, { beforeRegex: false, afterRegex: false, afterMarkdown: true });
  assert.equal(change.markup.message.details, 1);
  assert.equal(change.previousMarkup.div, 1);
  assert.equal(change.previousMarkup.divEnd, 0);
  assert.equal(change.markup.message.divEnd, 1);
  assert.equal(change.rawStartsWithPrevious, true);
  assert.equal(change.messageStartsWithPrevious, true);
  assert.deepEqual(change.textPresence, { sampled: 3, inParagraph: 1, inReply: 2, inClosedTail: 1, inPre: 1 });
  assert.deepEqual(log.phases.map(phase => phase.event),
    ['message-received-before', 'message-received-after', 'message-rendered', 'message-rendered-after', 'render-settled']);
  assert.equal(log.phases[0].messageChars, log.phases[1].messageChars);
  assert.equal(log.phases[1].sameInput.message, false);
  assert.equal(log.phases[1].sameInput.raw, true);
  assert.equal(log.phases[2].activity.sawAriaBusy, true);
  assert.ok(log.phases[2].activity.addedChildNodes > 0);
  assert.equal(log.phases.at(-1).reply.paragraphs, 13);
  assert.deepEqual(log.phases.at(-1).textPresence, { sampled: 3, inParagraph: 3, inReply: 3, inClosedTail: 0, inPre: 0 });
  assert.deepEqual(log.nativeWrites.map(write => write.event), ['preview-write', 'finalize-write']);
  assert.equal(log.nativeWrites[0].before.textPresence.inReply, 2);
  assert.equal(log.nativeWrites[0].after.textPresence.inReply, 2);
  assert.equal(log.nativeWrites[0].passes[0].input.excerptMatches, 3);
  assert.equal(log.nativeWrites[0].passes[0].regexBlocks.excerptMatches, 2);
  assert.deepEqual(log.nativeWrites[1].passes.map(pass => [pass.generating, pass.regexBlocks.excerptMatches]), [[true, 2], [false, 3]]);
  assert.equal(await page.evaluate(() => qaNativeRestored), true);
  assert.ok(!exported.includes('private'));
});
