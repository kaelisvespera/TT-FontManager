const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

test('keeps dock-owned ball placement and restores custom colors after following the ST theme', async t => {
  const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 751 } });
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: '<style>#send_form{min-height:40px;background:var(--test-surface);color:var(--test-ink)}</style><div id="send_form"></div><div id="extensions_settings"></div><div id="extensionsMenu"></div>',
  }));
  await page.goto('https://font-ball-fixture.invalid');

  const setTheme = colors => page.evaluate(values => {
    for (const [key, value] of Object.entries(values)) document.documentElement.style.setProperty(key, value);
  }, colors);
  await setTheme({
    '--test-surface': '#e8edf1', '--test-ink': '#203040',
    '--SmartThemeBorderColor': '#687786', '--SmartThemeQuoteColor': '#934a6d',
  });
  await page.evaluate(() => {
    localStorage.setItem('fm_zijing_v2', JSON.stringify({
      tab: 'look',
      ui: {
        ballV: 2, v6: 1, v7: 1, ball: true, ballDotOn: true,
        ballColor: '#112233', ballIconColor: '#ffeeaa', ballBorderColor: '#446688', ballDot: '#eebb22',
      },
    }));
  });
  await page.addScriptTag({ path: path.join(__dirname, '..', 'index.js') });
  const ball = page.locator('#fm-btn');
  const colors = () => ball.evaluate(node => ({
    body: getComputedStyle(node.querySelector('.bgs g > *')).fill,
    border: getComputedStyle(node.querySelector('.bgs g > *')).stroke,
    icon: getComputedStyle(node.querySelector('svg:not(.bgs)')).color,
    dot: getComputedStyle(node.querySelector('i')).backgroundColor,
  }));
  const custom = { body: 'rgb(17, 34, 51)', border: 'rgb(68, 102, 136)', icon: 'rgb(255, 238, 170)', dot: 'rgb(238, 187, 34)' };
  assert.deepEqual(await colors(), custom);

  await ball.evaluate(node => {
    // The dock projects its slot using important inline position and hit-test styles.
    for (const [key, value] of Object.entries({
      left: '54px', top: '110px', transform: 'none', 'pointer-events': 'none', visibility: 'visible',
    })) node.style.setProperty(key, value, 'important');
    node.click();
  });
  const follow = page.getByRole('switch', { name: '悬浮球跟随 ST 主题' });
  await follow.click();
  assert.equal(await follow.getAttribute('aria-checked'), 'true');
  assert.deepEqual(await colors(), {
    body: 'rgb(232, 237, 241)', border: 'rgb(104, 119, 134)', icon: 'rgb(32, 48, 64)', dot: 'rgb(147, 74, 109)',
  });

  await setTheme({
    '--test-surface': '#15202b', '--test-ink': '#dae6ed',
    '--SmartThemeBorderColor': '#536475', '--SmartThemeQuoteColor': '#78c59f',
  });
  await page.waitForFunction(() => document.getElementById('fm-btn').style.getPropertyValue('--bbg') === '#15202b');
  assert.deepEqual(await colors(), {
    body: 'rgb(21, 32, 43)', border: 'rgb(83, 100, 117)', icon: 'rgb(218, 230, 237)', dot: 'rgb(120, 197, 159)',
  });

  const projected = await ball.evaluate(node => {
    window.dispatchEvent(new Event('resize'));
    document.getElementById('fm-panel').shadowRoot.querySelector('[data-act="rsball"]').click();
    document.getElementById('send_form').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    return ['left', 'top', 'transform', 'pointer-events', 'visibility'].map(key =>
      [node.style.getPropertyValue(key), node.style.getPropertyPriority(key)]);
  });
  assert.deepEqual(projected, [
    ['54px', 'important'], ['110px', 'important'], ['none', 'important'],
    ['none', 'important'], ['visible', 'important'],
  ]);
  assert.equal(await ball.evaluate(node => node.style.display), 'flex');
  await follow.click();
  assert.equal(await follow.getAttribute('aria-checked'), 'false');
  assert.deepEqual(await colors(), custom);

  const dropped = await ball.evaluate(node => {
    for (const key of ['pointer-events', 'visibility', 'transform']) node.style.removeProperty(key);
    node.style.setProperty('left', '148px', 'important');
    node.style.setProperty('top', '215px', 'important');
    window.dispatchEvent(new Event('resize'));
    return [node.style.left, node.style.top, node.style.getPropertyPriority('left')];
  });
  assert.deepEqual(dropped, ['148px', '215px', '']);
});
