const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

const script = path.join(__dirname, '..', 'index.js');
const origin = 'http://prose-font-fixture.invalid/';
const markup = `<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
.mes_text {font-size:20px;line-height:1.6}
.mes_text p {text-indent:7px;margin-inline:3px}
</style><div id="extensionsMenu"></div><div id="extensions_settings"></div>
<div id="sheld"><div id="chat">
  <div class="mes last_mes" is_user="false"><div class="mes_text">
    <div class="fate-card"><p id="card">卡片内容</p></div><p></p><p><br></p>
    <p id="story">春寒刚退，园子里有几只新孵化的仙鹤。它们沿着石栏排成一队，等守园人出来喂食。那日回来得晚，院子里满是落花。</p>
    <p id="later">第二段 <em id="em">划线和高亮跨行示例文字</em> 正常缩进。</p>
    <div data-statusbar>状态栏</div><details><summary>折叠内容</summary><p id="fold">保持主机原样。</p></details>
    <blockquote><p id="quote">引用原样。</p></blockquote>
    <p id="code"><code>literal</code></p>
    <p id="inline">有 <code>inline code</code> 的普通段落。</p>
  </div></div>
  <div class="mes" is_user="true"><div class="mes_text"><p id="user">这是用户输入。</p></div></div>
</div></div>`;

async function open(t, mobile, settings = {}) {
  const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: mobile ? 360 : 1050, height: 751 }, isMobile: mobile, hasTouch: mobile });
  await page.route('**/*', route => route.request().url() === origin
    ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: markup })
    : route.abort());
  await page.goto(origin);
  await page.evaluate(settings => localStorage.setItem('fm_zijing_v2', JSON.stringify(settings)), settings);
  await page.addScriptTag({ path: script });
  return page;
}

const indent = (page, id) => page.locator('#' + id).evaluate(p => getComputedStyle(p).textIndent);
const initial = (page, id) => page.locator('#' + id).evaluate(p => getComputedStyle(p, '::first-letter').initialLetter);
async function layout(page, scope) {
  await page.locator('#fm-wand').click();
  await page.locator(`[data-act="scope"][data-v="${scope}"]`).click();
  await page.locator('.fm-advanced > summary').click();
}


const margin = (page, id) => page.locator('#' + id).evaluate(p => getComputedStyle(p).marginInlineStart);
const bg = (page, id) => page.locator('#' + id).evaluate(p => getComputedStyle(p).backgroundSize);
const stableBlocks = page => page.locator('.mes_text :is(.fate-card,details,blockquote,[data-statusbar])').evaluateAll(els => els.map(el => {
  const {x, width} = el.getBoundingClientRect(); return [x, width, getComputedStyle(el).color];
}));
test('mobile controls only apply to prose, preserve theme/card/fold, and never wrap the first letter', async t => {
  const page = await open(t, true, { useThemeInitialStyles: true, g: { text: { dropLines: 3 } } });
  const html = (await page.locator('.last_mes .mes_text').innerHTML()).replaceAll(' data-fm-with-p=""', '');
  const geometry = await stableBlocks(page);
  await page.locator('#story').evaluate(p => { window.storyFirstText = p.firstChild; });
  assert.equal(await indent(page, 'story'), '7px');
  assert.equal(await margin(page, 'story'), '3px');
  assert.equal(await initial(page, 'story'), 'normal');
  await layout(page, 'text');
  assert.equal(await page.getByRole('spinbutton', { name: '首字下沉', exact: true }).count(), 0);
  await page.getByRole('spinbutton', { name: '首行缩进', exact: true }).fill('2');
  await page.getByRole('spinbutton', { name: '正文左右边距', exact: true }).fill('16');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#story')).marginInlineStart === '16px');
  assert.equal(await indent(page, 'story'), '40px');
  assert.deepEqual(await stableBlocks(page), geometry);
  for (const id of ['card', 'fold', 'quote', 'code', 'inline']) assert.equal(await indent(page, id), '7px', id);
  assert.equal((await page.locator('.last_mes .mes_text').innerHTML()).replaceAll(' data-fm-with-p=""', ''), html);
  assert.equal(await page.locator('#story').evaluate(p => p.firstChild === window.storyFirstText), true);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('fm_zijing_v2')).g.text.insetPx === 16);
  await page.getByRole('button', { name: '清除正文左右边距设置' }).click();
  assert.equal(await margin(page, 'story'), '3px');
  await page.getByRole('button', { name: '清除首行缩进设置' }).click();
  assert.equal(await indent(page, 'story'), '7px');
});

test('role override does not stack; native streaming updates use existing stylesheet', async t => {
  const page = await open(t, false, { g: { text: { indentEm: 2, insetPx: 20 }, char: { insetPx: 8 }, user: { indentEm: 0, insetPx: 0 } } });
  assert.equal(await margin(page, 'story'), '8px');
  assert.equal(await margin(page, 'user'), '0px');
  assert.equal(await indent(page, 'user'), '0px');
  const css = await page.locator('#fm-style').textContent();
  await page.locator('#story').evaluate(p => {
    document.body.dataset.generating = 'true';
    p.outerHTML = '<p id="new">重新生成的正文仍可排版。</p>';
  });
  assert.equal(await margin(page, 'new'), '8px');
  assert.equal(await page.locator('#new').innerHTML(), '重新生成的正文仍可排版。');
  assert.equal(await page.locator('#fm-style').textContent(), css);
  await layout(page, 'char');
  await page.getByRole('button', { name: '清除正文左右边距设置' }).click();
  assert.equal(await margin(page, 'new'), '20px');
});

test('decoration controls update real inline text and accept bounded values only', async t => {
  const page = await open(t, true, { fx: { em: { line: 'solid', mark: 'half' } } });
  await page.locator('#fm-wand').click();
  await page.locator('[data-act="tab"][data-v="color"]').click();
  const card = page.locator('.fm-ci[data-c="em"]');
  await card.locator('button[data-act="cmore"]').click();
  await card.locator('input[data-fxn="linePct"]').fill('76');
  await card.locator('input[data-fxn="markWidth"]').fill('82');
  await card.locator('input[data-fxn="markHeight"]').fill('28');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#em')).backgroundSize.includes('82%'));
  assert.match(await bg(page,'em'), /76%/);
  assert.match(await bg(page,'em'), /28%/);
  await card.locator('input[data-fxn="markWidth"]').fill('999');
  assert.equal(await card.locator('input[data-fxn="markWidth"]').getAttribute('aria-invalid'), 'true');
  assert.match(await bg(page,'em'), /82%/);
  await card.locator('[data-act="fxset"][data-v="dotmark"]').click();
  await card.locator('input[data-fxn="dotPx"]').fill('5');
  await card.locator('input[data-fxn="dotGap"]').fill('4');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#em')).backgroundSize.includes('9px 5px'));
  await card.locator('[data-act="fxrs"][data-w="line"]').click();
  assert.doesNotMatch(await bg(page, 'em'), /9px 5px/);
});

test('invalid recipe values do not override the theme', async t => {
  const page = await open(t, false, {
    bind: { '': 'recipe' },
    recipes: [{ id: 'recipe', name: 'fixture', data: { g: { text: { indentEm: '2; color:red', insetPx: 999, dropLines: 3 } }, fx: { em: { line: 'solid', linePct: 999 } } } }],
  });
  assert.equal(await indent(page, 'story'), '7px');
  assert.equal(await margin(page, 'story'), '3px');
  assert.equal(await initial(page, 'story'), 'normal');
  assert.equal(await bg(page, 'em'), 'auto');
});
