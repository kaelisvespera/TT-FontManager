(function () {
  const P = (() => {
    try {
      if (!document.getElementById('chat') && window.parent.document.getElementById('chat')) return window.parent;
    } catch { /* 宿主也可能嵌在另一个网页内。 */ }
    return window;
  })();
  const doc = P.document;
  if (P.__fm_cleanup) { try { P.__fm_cleanup(); } catch (e) {} }

  /* ========== 工具 ========== */
  const NAME = '字体管理';
  const VERSION = '1.9.17';
  let streamDiag = null;
  const KEY = 'fm_zijing_v2';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const later = (fn, ms) => P.setTimeout(fn, ms);
  const isHex6 = v => /^#[0-9a-f]{6}$/i.test(v || '');
  /* 渐变文字颜色：直接存成 linear-gradient(90deg|180deg,起点色,终点色) 字符串，放在原来的颜色字段里 */
  const GTOK = '((?:[^,()]|\\([^)]*\\))+?)';
  const GRE = new RegExp('^linear-gradient\\((90|180)deg,\\s*' + GTOK + '\\s*,\\s*' + GTOK + '\\s*\\)$', 'i');
  const gParse = v => { const m = GRE.exec(String(v || '').trim()); return m ? { dir: m[1] === '180' ? 'v' : 'h', c1: m[2], c2: m[3] } : { dir: '', c1: v || '', c2: '' }; };
  const gBuild = (dir, c1, c2) => `linear-gradient(${dir === 'v' ? 180 : 90}deg,${c1},${c2})`;
  const gDecls = g => ['color:transparent', `background-image:${gBuild(g.dir, g.c1, g.c2)}`, '-webkit-background-clip:text', 'background-clip:text', '-webkit-box-decoration-break:clone', 'box-decoration-break:clone'];
  const GD1 = '#000000', GD2 = '#d3d3d3';
  const gPvO = v => { const g = gParse(v); return `color:${g.dir ? g.c1 : (v || 'inherit')}`; };
  const gPv = v => { const g = gParse(v); return g.dir ? `color:transparent;background-image:${gBuild(g.dir, g.c1, g.c2)};-webkit-background-clip:text;background-clip:text` : `color:${v || 'inherit'}`; };

  /* ========== SVG 图标 ========== */
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const APPLE = 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
  const IC = {
    aa: I('<path d="M2.5 19L8 5.5 13.5 19M4.4 14.6h7.2"/><circle cx="17.8" cy="15.4" r="2.6"/><path d="M20.4 12.6V18"/>'),
    /* 太阳：实心圆 + 长短相间的光芒 */
    sun: I('<circle cx="12" cy="12" r="4.1" fill="currentColor" stroke="none"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M17.2 6.8l1.3-1.3M6.8 6.8L5.5 5.5M17.2 17.2l1.3 1.3M6.8 17.2l-1.3 1.3"/>'),
    moon: I('<path d="M20.4 13.6A8.6 8.6 0 1 1 10.4 3.6a6.8 6.8 0 0 0 10 10z"/>'),
    close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    chevR: I('<path d="M9 6l6 6-6 6"/>'),
    chevD: I('<path d="M6 9l6 6 6-6"/>'),
    chevU: I('<path d="M6 15l6-6 6 6"/>'),
    back: I('<path d="M15 6l-6 6 6 6"/>'),
    search: I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5h6V7"/>'),
    reset: I('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>'),
    rcol: I('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/>'),
    upload: I('<path d="M12 16V4M7 9l5-5 5 5M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15"/>'),
    ext: I('<path d="M7 17L17 7M8.5 7H17v8.5"/>'),
    type: I('<path d="M4 7V5h16v2M12 5v14M9 19h6"/>'),
    palette: I('<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.3-1-1.4-1-2.7 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
    /* 字体库：三本书脊，最右一本斜靠 */
    lib: I('<path d="M4 4v16M8 6v14M12 4v16M16.2 5.6l3.8 14.4"/>'),
    sliders: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeoff: I('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.7A16.6 16.6 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.2-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    edit: I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    bin: I('<path d="M4.5 7h15"/><path d="M6.5 7l1 12a1.6 1.6 0 0 0 1.6 1.5h5.8a1.6 1.6 0 0 0 1.6-1.5l1-12"/><path d="M9.5 4.5h5"/>'),
    quill: I('<path d="M20 4c-7 0-12 4-13 11l-2 5 5-2c7-1 10-6 10-14z"/><path d="M9 15l6-6"/>'),
    globe: I('<path d="M4 6h9M8.5 4v2M6 6c.4 3 2.6 5.6 6 7M12 6c-.5 3.6-3.4 6.4-7 7.6"/><path d="M13.5 20l3.8-9 3.7 9M14.9 17h4.8"/>'),
    grip: I('<path d="M19 9L9 19M19 15l-4 4"/>'),
    apple: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="${APPLE}"/></svg>`,
    appleO: `<svg viewBox="-1.5 -1.5 27 27" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="${APPLE}"/></svg>`,
  };

  /* ========== 数据 ========== */
  const GROUPS = ['global', 'chat', 'text', 'user', 'char'];
  const GNAME = { global: '全界面', chat: '聊天区域', text: '消息正文', user: '我的消息', char: '角色消息' };
  const PARENT_SCOPE = { chat: 'global', text: 'chat', user: 'text', char: 'text' };
  const CITEMS = [['text', '正文'], ['em', '斜体'], ['strong', '粗体'], ['quote', '对话'], ['blockquote', '引用'], ['u', '下划线'], ['del', '删除线'], ['code', '代码']];
  const CKEYS = CITEMS.map(c => c[0]);
  const STYLE_ITEMS = CITEMS.filter(c => c[0] !== 'text');
  const STYLE_KEYS = STYLE_ITEMS.map(c => c[0]);
  const newGroup = () => ({ family: '', size: null, lineHeight: null, para: null, ls: null, indentEm: null, insetPx: null, weight: null, bold: false, thin: false, sys: false, sbar: false, numSys: true, sbFamily: '', sbSize: null, sbWeight: null });
  const PROSE_FIELDS = [['indentEm', '首行缩进', 'em'], ['insetPx', '正文左右边距', 'px']];
  const isProseScope = key => key === 'text' || key === 'user' || key === 'char';
  const proseNumber = (key, v) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) return null;
    return v >= 0 && v <= (key === 'indentEm' ? 4 : 48) ? v : null;
  };
  const newFx = () => ({ line: '', lineColor: '', lpos: '', lth: null, loff: null, linePct: null, dotPx: null, dotGap: null, lround: '', lrad: null, mark: '', markColor: '', grad: '', markColor2: '', markWidth: null, markHeight: null, round: '', rad: null, mwrap: false });
  const FX_LIMITS = { linePct: [10, 100], dotPx: [1, 12], dotGap: [0, 24], markWidth: [10, 100], markHeight: [5, 100] };
  const fxNumber = (key, v) => {
    if (!Number.isFinite(v)) return null;
    const range = FX_LIMITS[key];
    return !range || (v >= range[0] && v <= range[1]) ? v : null;
  };
  const newCx = () => ({ family: '', size: null, weight: null, bold: false, thin: false });
  const UD = { fs: 13, pw: 330, ph: 520, ballTr: 0, ballSize: 44, ballIconSize: 50, panelTr: 0 };
  const DEFUI = () => ({ bg: 'gray', custom: '#f4f4f5', panel: null, btn: null, pw: null, ph: null, fs: null, fc: '', pf: '', ball: false, ballV: 2, v3: 1, ballHidden: false, ballColor: '', ballFollow: false, ballTr: null, ballSize: null, ballShape: 'circle', ballBorder: true, ballBorderColor: '', ballDot: '', ballDotOff: '', ballDotOn: false, ballDotBorder: true, ballDotBorderColor: '', ballIcon: 'star', ballIconSolid: false, panelTr: null, ballIconSize: null, ballIconColor: '', v5: 1, v6: 1, v7: 1, fold: { builtin: true, mine: false, libMine: false, libBuiltin: true, lang: true, pv: false, pvSaved: false, theme: false, recipe: false, fontList: false, ballShape: true, ballColorSec: true, ballSizeSec: true, ballTrSec: true, ballBorderSec: true, ballDotSec: true, ballIconSec: true } });
  const DEF = () => ({
    enabled: true, tab: 'type', useThemeInitialStyles: false, preservePluginFonts: true, extraPluginPanels: '',
    g: Object.fromEntries(GROUPS.map(k => [k, { ...newGroup(), sbar: k === 'global' }])),
    colors: Object.fromEntries(CKEYS.map(k => [k, ''])),
    cx: Object.fromEntries(CKEYS.map(k => [k, newCx()])),
    fonts: [], bfams: {}, bdel: [], lang: {},
    pv: { lang: 'zh', custom: '', saved: [], pAll: false, src: 'auto', tgt: 'en' },
    ui: DEFUI(), eye: false, colorFollow: false, cats: [], bind: {}, recipes: [], use: null, sbarSel: '', resetProps: '', lastTheme: undefined, fx: Object.fromEntries(STYLE_KEYS.map(k => [k, newFx()])),
  });

  /* 内置字体：ZeoSeven 网络字体（安卓 / 苹果通用），用到或预览时才加载，字体名自动从样式表里读取并缓存 */
  const ZS = [
    [285, '思源宋体'],
    [69, '思源黑体'],
    [256, '汇文明朝体'],
    [309, '京华老宋体'],
    [438, '汇文正楷'],
    [237, '香萃打字机体'],
    [79, '屏显臻宋'],
    [467, '纳米老宋'],
    [292, '霞鹜文楷'],
    [547, '昭源黑体'],
    [710, '台湾圆体'],
    [3, '寒蝉全圆体'],
    [5, '寒蝉正楷体'],
    [7, '朱雀仿宋'],
    [871, '寒蝉活仿宋'],
    [522, '致一宋体'],
    [639, 'YShi-NewHei'],
    [2103, '朝华打字机'],
    [244, '秋水书体'],
    [481, '仓耳舒圆体'],
    [646, '香萃等粗宋'],
    [379, '全字库正宋体'],
    [585, '繁媛明朝'],
    [1, '金字社统方体'],
    [589, '学参明体'],
    [892, '思印宋'],
    [10, '文泉驿点阵宋体'],
    [273, '月星楷'],
    [2173, '宋骨黑体'],
    [427, '原侠正楷'],
    [831, '猫啃网故障宋'],
    [110, '点点像素（方）'],
    [318, '仙人掌明体'],
    [363, '寒蝉无机体'],
    [35, '澹雅明体'],
    [813, '有梦体'],
    [2198, '猫啃网扛重族（宋）'],
    [240, '香萃潮汐宋'],
    [45, '润植家如印奏章楷'],
    [439, '汇文港黑'],
  ];
  const PRE = ZS.map(([n, t]) => ['z' + n, t, '', 'sans-serif']);
  const BI = new Map(PRE.map(p => [p[0], { id: 'bi-' + p[0], key: p[0], kind: 'css', links: ['https://fontsapi.zeoseven.com/' + p[0].slice(1) + '/main/result.css'], styles: [], fams: [] }]));
  const preFam = key => { const e = BI.get(key); return (e && e.fams && e.fams.length) ? e.fams.map(n => '"' + String(n).replace(/"/g, '') + '"').join(',') + ',sans-serif' : ''; };
  const isBI = e => !!(e && e.key && BI.get(e.key) === e);
  const PRE_MAP = Object.fromEntries(PRE.map(p => [p[0], p]));
  const OLD_KEYS = ['sys', 'serif', 'mono', 'pingfang', 'song', 'kai', 'hei', 'fang', 'round'];
  const fixVal = v => { const m = /^p:(\d+)$/.exec(v || ''); return m ? 'p:' + (OLD_KEYS[+m[1]] || 'sys') : (v || ''); };
  const statusFontValue = value => typeof value === 'string' && /^[pf]:/.test(value) ? fixVal(value) : '';

  /* ========== 预览文字（默认：雨季不再来） ========== */
  const LANGS = [['zh', '简体'], ['tc', '繁體'], ['en', 'English'], ['ja', '日本語'], ['ko', '한국어'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español'], ['it', 'Italiano'], ['pt', 'Português'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'], ['id', 'Indonesia'], ['ar', 'العربية'], ['pl', 'Polski'], ['nl', 'Nederlands'], ['sv', 'Svenska'], ['el', 'Ελληνικά'], ['hi', 'हिन्दी'], ['num', '数字']];
  const TLANGS = LANGS.filter(l => l[0] !== 'num');
  const TCODE = { zh: 'zh-CN', tc: 'zh-TW', en: 'en', ja: 'ja', ko: 'ko', fr: 'fr', de: 'de', es: 'es', it: 'it', pt: 'pt', ru: 'ru', tr: 'tr', vi: 'vi', th: 'th', id: 'id', ar: 'ar', pl: 'pl', nl: 'nl', sv: 'sv', el: 'el', hi: 'hi' };
  const SAMP = {
    zh: '雨季不再来',
    tc: '雨季不再來',
    en: 'The rainy season will never return',
    ja: '雨季はもう戻らない',
    ko: '우기는 다시 돌아오지 않아',
    fr: 'La saison des pluies ne reviendra plus',
    de: 'Die Regenzeit kehrt nicht zurück',
    es: 'La temporada de lluvias no volverá',
    it: 'La stagione delle piogge non tornerà più',
    pt: 'A estação das chuvas não voltará',
    ru: 'Сезон дождей больше не вернётся',
    tr: 'Yağmur mevsimi bir daha gelmeyecek',
    vi: 'Mùa mưa sẽ không trở lại',
    th: 'ฤดูฝนจะไม่กลับมาอีก',
    id: 'Musim hujan tidak akan kembali',
    ar: 'موسم الأمطار لن يعود',
    pl: 'Pora deszczowa już nie wróci',
    nl: 'Het regenseizoen komt nooit meer terug',
    sv: 'Regnperioden kommer aldrig tillbaka',
    el: 'Η εποχή των βροχών δεν θα επιστρέψει',
    hi: 'बरसात का मौसम अब नहीं लौटेगा',
    num: '0123456789',
  };
  const langName = k => (LANGS.find(l => l[0] === k) || [0, '中文'])[1];

  const SHAPES = [['circle', '圆形'], ['round', '圆角'], ['square', '方形'], ['heart', '爱心'], ['star', '星星'], ['diamond', '菱形'], ['hexagon', '六边形'], ['octagon', '八边形'], ['drop', '水滴'], ['flower', '花朵']];
  const polyPts = pts => pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const regPoly = (n, r, rot) => Array.from({ length: n }, (_, i) => { const a = (rot + 360 / n * i) * Math.PI / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; });
  function ballShapeEl(k) {
    switch (k) {
      case 'round': return '<rect x="3" y="3" width="94" height="94" rx="28"/>';
      case 'square': return '<rect x="3" y="3" width="94" height="94" rx="8"/>';
      case 'heart': return '<path d="M50 90C20 68 4 50 4 33C4 18 15 8 28 8C38 8 46 14 50 22C54 14 62 8 72 8C85 8 96 18 96 33C96 50 80 68 50 90Z"/>';
      case 'star': return `<polygon points="${polyPts(Array.from({ length: 10 }, (_, i) => { const a = (-90 + 36 * i) * Math.PI / 180, r = i % 2 ? 24 : 48; return [50 + r * Math.cos(a), 53 + r * Math.sin(a)]; }))}"/>`;
      case 'diamond': return '<polygon points="50,3 97,50 50,97 3,50"/>';
      case 'hexagon': return `<polygon points="${polyPts(regPoly(6, 47, 0))}"/>`;
      case 'octagon': return `<polygon points="${polyPts(regPoly(8, 47, 22.5))}"/>`;
      case 'drop': return '<path d="M50 4C50 4 16 44 16 64A34 34 0 0 0 84 64C84 44 50 4 50 4Z"/>';
      case 'flower': return `<polygon points="${polyPts(Array.from({ length: 96 }, (_, i) => { const a = i / 96 * 2 * Math.PI, r = 40 + 7 * Math.cos(8 * a); return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; }))}"/>`;
      default: return '<circle cx="50" cy="50" r="47"/>';
    }
  }

  /* 悬浮球中央图标：全部边角圆润，可选实心 / 空心 */
  const roundPoly = (pts, t) => { const n = pts.length; let d = ''; for (let i = 0; i < n; i++) { const A = pts[(i + n - 1) % n], B = pts[i], C = pts[(i + 1) % n]; const p1 = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t], p2 = [B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t]; d += (i ? 'L' : 'M') + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + 'Q' + B[0].toFixed(2) + ' ' + B[1].toFixed(2) + ' ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2); } return d + 'Z'; };
  const starPts = (n, R, r, cx, cy) => Array.from({ length: n * 2 }, (_, i) => { const a = (-90 + 180 / n * i) * Math.PI / 180, k = i % 2 ? r : R; return [cx + k * Math.cos(a), cy + k * Math.sin(a)]; });
    const BICONS = [
    ['star', '圆角星星', () => `<path d="${roundPoly(starPts(5, 9.8, 5, 12, 12.9), 0.34)}"/>`],
    ['paw', '狗爪印', () => '<ellipse cx="5" cy="11.2" rx="1.8" ry="2.4" transform="rotate(-25 5 11.2)"/><ellipse cx="9" cy="6.6" rx="1.9" ry="2.6" transform="rotate(-10 9 6.6)"/><ellipse cx="15" cy="6.6" rx="1.9" ry="2.6" transform="rotate(10 15 6.6)"/><ellipse cx="19" cy="11.2" rx="1.8" ry="2.4" transform="rotate(25 19 11.2)"/><path d="M12 12.4c-3.2 0-6 3.5-6 6 0 1.7 1.2 2.5 2.8 2.5 1.1 0 2-.6 3.2-.6s2.1.6 3.2.6c1.6 0 2.8-.8 2.8-2.5 0-2.5-2.8-6-6-6z"/>'],
    ['heart', '爱心', () => '<path d="M12 20.4C5.2 15.6 3 12.3 3 9a4.6 4.6 0 0 1 9-1.6A4.6 4.6 0 0 1 21 9c0 3.3-2.2 6.6-9 11.4z"/>'],
    ['bone', '骨头', () => {
      const r = 2.5, dy = 2.1, h = 1.9, xl = 4.8, xr = 19.2;
      const js = Math.sqrt(r * r - (h - dy) * (h - dy)), jn = Math.sqrt(r * r - dy * dy), f = v => v.toFixed(2);
      const d = `M${f(xl + js)} ${f(12 - h)}H${f(xr - js)}A${r} ${r} 0 1 1 ${f(xr + jn)} 12A${r} ${r} 0 1 1 ${f(xr - js)} ${f(12 + h)}H${f(xl + js)}A${r} ${r} 0 1 1 ${f(xl - jn)} 12A${r} ${r} 0 1 1 ${f(xl + js)} ${f(12 - h)}Z`;
      return `<g transform="rotate(-45 12 12)"><path d="${d}"/></g>`;
    }],
    ['flower', '小花', F => {
      const pts = [];
      for (let k = 0; k < 220; k++) {
        const th = k / 220 * 2 * Math.PI;
        let r = 10.2 * (0.34 + 0.66 * Math.pow(Math.abs(Math.cos(2.5 * th)), 0.55));
        for (let p = 0; p < 5; p++) { let dd = th - (p * 72 * Math.PI / 180); dd = Math.atan2(Math.sin(dd), Math.cos(dd)); r -= 1.7 * Math.exp(-(dd * dd) / 0.012); }
        pts.push((12 + r * Math.sin(th)).toFixed(2) + ' ' + (12 - r * Math.cos(th)).toFixed(2));
      }
      return `<path d="M${pts.join('L')}Z"/><circle cx="12" cy="12" r="1.5" fill="${F}" stroke="none"/>`;
    }],
    ['cloud', '云朵', () => '<path d="M7.2 18.5a4.2 4.2 0 0 1-.6-8.4 5.6 5.6 0 0 1 10.7 1.2 3.6 3.6 0 0 1-.5 7.2z"/>'],
    ['moon', '月亮', () => '<path d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.4 6.4 0 0 0 9.7 9.7z"/>'],
    ['sparkle', '闪光', () => `<path d="${roundPoly(starPts(4, 10, 3.8, 12, 12), 0.3)}"/>`],
    ['smile', '笑脸', F => `<circle cx="12" cy="12" r="8.6"/><circle cx="9" cy="10.4" r="1.1" fill="${F}" stroke="none"/><circle cx="15" cy="10.4" r="1.1" fill="${F}" stroke="none"/><path d="M8.6 14.2c1 1.6 2.2 2.3 3.4 2.3s2.4-.7 3.4-2.3" fill="none" stroke="${F}"/>`],
    ['drop', '水滴', () => '<path d="M12 3.5c3 4 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.5 6-10.5z"/>'],
  ];
  const ballIconSvg = (k, solid) => { const it = BICONS.find(x => x[0] === k) || BICONS[0]; return `<svg viewBox="0 0 24 24" fill="${solid ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${it[2](solid ? 'var(--bbg,#fff)' : 'currentColor')}</svg>`; };
  const readLS = () => { try { return JSON.parse(P.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  function loadState(o) {
    const s = DEF();
    try {
      if (o) {
        s.enabled = o.enabled !== false; s.tab = o.tab || s.tab;
        for (const k of GROUPS) Object.assign(s.g[k], o.g && o.g[k]);
        for (const k of CKEYS) Object.assign(s.cx[k], o.cx && o.cx[k]);
        Object.assign(s.colors, o.colors);
        s.fonts = Array.isArray(o.fonts) ? o.fonts : [];
        Object.assign(s.ui, o.ui);
        s.ui.fold = Object.assign(DEFUI().fold, o.ui && o.ui.fold);
        Object.assign(s.pv, o.pv);
        if (!Array.isArray(s.pv.saved)) s.pv.saved = [];
        s.eye = !!o.eye;
        s.cats = Array.isArray(o.cats) ? o.cats.filter(c => c && c.id) : [];
        s.fx = Object.fromEntries(STYLE_KEYS.map(k => [k, Object.assign(newFx(), o.fx && o.fx[k])]));
        s.recipes = Array.isArray(o.recipes) ? o.recipes.filter(r => r && r.id && r.data && typeof r.name === 'string') : [];
        s.lastTheme = typeof o.lastTheme === 'string' ? o.lastTheme : undefined;
        s.bind = {};
        if (o.bind && typeof o.bind === 'object') for (const th of Object.keys(o.bind)) {
          const v = o.bind[th]; if (!v || typeof v !== 'string') continue;
          if (/^[pf]:/.test(v)) s.bind[th] = 'font:' + fixVal(v);
          else if (v.startsWith('font:') || s.recipes.some(r => r.id === v)) s.bind[th] = v;
        }
        s.use = (o.use && typeof o.use === 'object' && o.use.id) ? { id: String(o.use.id), theme: String(o.use.theme || '') } : null;
        s.sbarSel = typeof o.sbarSel === 'string' ? o.sbarSel : '';
        s.useThemeInitialStyles = o.useThemeInitialStyles === true;
        s.preservePluginFonts = o.preservePluginFonts !== false;
        s.extraPluginPanels = typeof o.extraPluginPanels === 'string' ? o.extraPluginPanels : '';
        s.bdel = Array.isArray(o.bdel) ? o.bdel.filter(k => PRE_MAP[k]) : []; s.lang = {}; if (o.lang && typeof o.lang === 'object') for (const k of ['en', 'ja', 'ko', 'ru', 'th', 'ar']) if (typeof o.lang[k] === 'string' && /^[pf]:/.test(o.lang[k])) s.lang[k] = o.lang[k];
        s.bfams = {}; if (o.bfams && typeof o.bfams === 'object') for (const k of Object.keys(o.bfams)) if (PRE_MAP[k] && Array.isArray(o.bfams[k])) s.bfams[k] = o.bfams[k].filter(x => typeof x === 'string' && x).slice(0, 8);
        s.resetProps = typeof o.resetProps === 'string' ? o.resetProps : '';
      }
    } catch (e) {}
    delete s.pv.active; delete s.pv.lAll; delete s.ui.fw;
    if (!SAMP[s.pv.lang]) s.pv.lang = 'zh';
    if (s.pv.src !== 'auto' && !TCODE[s.pv.src]) s.pv.src = 'auto';
    if (!TCODE[s.pv.tgt]) s.pv.tgt = 'en';
    if (typeof s.pv.custom !== 'string') s.pv.custom = '';
    for (const k of GROUPS) { s.g[k].family = fixVal(s.g[k].family); s.g[k].bold = !!s.g[k].bold; s.g[k].thin = !!s.g[k].thin && !s.g[k].bold; s.g[k].sys = !!s.g[k].sys; s.g[k].sbar = !!s.g[k].sbar; s.g[k].numSys = s.g[k].numSys !== false; for (const p of ['sbSize', 'sbWeight']) { const v = s.g[k][p]; s.g[k][p] = (typeof v === 'number' && isFinite(v)) ? v : null; } }
    for (const k of GROUPS) {
      s.g[k].sbFamily = statusFontValue(s.g[k].sbFamily);
      for (const [p] of PROSE_FIELDS) s.g[k][p] = isProseScope(k) ? proseNumber(p, s.g[k][p]) : null;
      delete s.g[k].dropLines; // Retire the 1.9.15 preview option.
    }
    for (const k of STYLE_KEYS) {
      const f = s.fx[k], pick = (v, arr) => arr.includes(v) ? v : '', num = v => (typeof v === 'number' && isFinite(v)) ? v : null;
      f.line = pick(f.line, ['', 'none', 'solid', 'double', 'wavy', 'dashed', 'ddash', 'dotted', 'ddot', 'dotmark', 'box', 'dbox']); f.lround = pick(f.lround, ['', 'sq', 'rd']); f.lrad = num(f.lrad); f.lpos = pick(f.lpos, ['', 'under', 'over', 'through', 'both']);
      f.mark = pick(f.mark, ['', 'none', 'full', 'half', 'third', 'upper']); f.grad = pick(f.grad, ['', 'h', 'v']); f.round = pick(f.round, ['', 'sq', 'rd']);
      for (const p of Object.keys(FX_LIMITS)) f[p] = fxNumber(p, f[p]);
      f.lth = num(f.lth); f.loff = num(f.loff); f.rad = num(f.rad); f.mwrap = !!f.mwrap;
      for (const c of ['lineColor', 'markColor', 'markColor2']) if (typeof f[c] !== 'string') f[c] = '';
    }
    for (const k of CKEYS) { s.cx[k].family = fixVal(s.cx[k].family); s.cx[k].bold = !!s.cx[k].bold; s.cx[k].thin = !!s.cx[k].thin && !s.cx[k].bold; }
    if (s.ui.bg === 'black') s.ui.bg = 'dark';
    if (!['gray', 'white', 'dark', 'follow', 'custom'].includes(s.ui.bg)) s.ui.bg = 'gray';
    if (!['type', 'color', 'fonts', 'look'].includes(s.tab)) s.tab = 'type';
    if (!['global', 'chat', 'text', 'uc'].includes(s.scope)) s.scope = 'global';
    if (!(s.ui.fs >= 10) || s.ui.fs === 13) s.ui.fs = null;
    if (!(s.ui.ph >= 240)) s.ui.ph = null;
    if (!(s.ui.pw >= 240)) s.ui.pw = null;
    if (typeof s.ui.fc !== 'string') s.ui.fc = '';
    if (!(o && o.ui && o.ui.ballV === 2)) { s.ui.ball = false; s.ui.ballColor = ''; s.ui.ballFollow = false; s.ui.ballV = 2; }
    if (typeof s.ui.ballColor !== 'string' || s.ui.ballColor === '#ffffff') s.ui.ballColor = '';
    delete s.ui.ballOp; if (!(s.ui.ballTr > 0 && s.ui.ballTr <= 90)) s.ui.ballTr = null;
    s.ui.ballBorder = s.ui.ballBorder !== false; s.ui.ballDotOn = !!s.ui.ballDotOn; s.ui.ballDotBorder = s.ui.ballDotBorder !== false; s.ui.ballIconSolid = !!s.ui.ballIconSolid;
    if (!BICONS.some(x => x[0] === s.ui.ballIcon)) s.ui.ballIcon = 'star';
    if (!(s.ui.panelTr > 0 && s.ui.panelTr <= 70)) s.ui.panelTr = null;
    if (o && !(o.ui && o.ui.v6 === 1)) { s.ui.ballDotOn = false; s.ui.v6 = 1; }
    if (o && !(o.ui && o.ui.v7 === 1)) { s.ui.ball = false; s.ui.ballHidden = false; s.ui.fold.ballIconSec = true; s.ui.v7 = 1; } delete s.ui.pfFollow; if (typeof s.ui.pf !== 'string') s.ui.pf = '';
    for (const k of ['ballBorderColor', 'ballDot', 'ballDotOff', 'ballIconColor', 'ballDotBorderColor']) if (typeof s.ui[k] !== 'string') s.ui[k] = '';
    if (!(o && o.ui && o.ui.v3 === 1)) { s.ui.fold.pv = false; s.ui.fold.pvSaved = false; s.ui.v3 = 1; }
    s.colorFollow = !!(o && o.colorFollow);
    if (!(s.ui.ballSize >= 24 && s.ui.ballSize <= 96) || s.ui.ballSize === 44) s.ui.ballSize = null;
    if (!SHAPES.some(x => x[0] === s.ui.ballShape)) s.ui.ballShape = 'circle';
    if (!(s.ui.ballIconSize >= 20 && s.ui.ballIconSize <= 90) || s.ui.ballIconSize === 50) s.ui.ballIconSize = null;
    if (o && !(o.ui && o.ui.v5 === 1)) { s.ui.fold.builtin = true; s.ui.v5 = 1; }
    s.ui.ball = !!s.ui.ball; s.ui.ballHidden = !!s.ui.ballHidden; s.ui.ballFollow = !!s.ui.ballFollow;
    s.fonts.forEach(f => { if (f.cat && !s.cats.some(c => c.id === f.cat)) f.cat = ''; });
    /* 每次加载脚本：悬浮球一律关闭，只有在面板里主动开启才会出现；中央图标栏默认收起 */
    s.ui.ballHidden = false; s.ui.fold.ballIconSec = true;
    return s;
  }
  let S = loadState(readLS());
  if (!S.bfams) S.bfams = {}; if (!S.bdel) S.bdel = []; if (!S.lang) S.lang = {};
  BI.forEach(e => { const f = S.bfams[e.key]; if (Array.isArray(f)) e.fams = f.slice(); });

    const save = () => {
      try { BI.forEach(e => { if (e.fams && e.fams.length) S.bfams[e.key] = e.fams.slice(); }); } catch (e) {}
      try { P.localStorage.setItem(KEY, JSON.stringify(S)); }
      catch (e) { recordFeatureDiag('save-settings', { outcome: 'failed' }); }
      recordSettingsDiag();
    };
  let saveT = 0;
  const saveSoon = () => { if (saveT) return; saveT = later(() => { saveT = 0; save(); }, 300); };

  const PARAMS = [
    ['size', '字号', 'px'],
    ['weight', '粗细', ''],
    ['lineHeight', '行高', ''],
    ['para', '段间距', 'px'],
    ['ls', '字间距', 'px'],
  ];
  const CXPARAMS = PARAMS.filter(p => p[0] === 'size' || p[0] === 'weight');
  const PDEF = { size: 16, lineHeight: 1.5, para: 0, ls: 0, weight: 400 };
  const UIP = [['fs', '字号'], ['pw', '宽度'], ['ph', '高度']];
  const UNIT = { panelTr: '%', fs: 'px', pw: 'px', ph: 'px', ballTr: '%', ballSize: 'px', ballIconSize: '%' };
  const RNG = { panelTr: [1, 70], fs: [10, 24], pw: [260, 640], ph: [300, 1000], ballTr: [1, 90], ballSize: [24, 96], ballIconSize: [20, 90] };
  const uiVal = k => S.ui[k] || UD[k];

  /* 预览文案：有自定义文字用自定义，否则按语言取默认 */
  const hasCustom = () => !!(S.pv.custom || '').trim();
  function sampleText() { return hasCustom() ? S.pv.custom.trim() : (SAMP[S.pv.lang] || SAMP.zh); }

  /* ========== 字体解析 ========== */
  const SYSV = 's:sys', SYSFAM = 'system-ui,-apple-system,sans-serif';
  const famOf = e => (e.kind === 'url' || e.kind === 'file') ? [e.family] : ((e.fams && e.fams.length) ? e.fams : (e.famGuess ? [e.famGuess] : []));
  function resolveFamily(v) {
    if (!v) return '';
    if (v === SYSV) return SYSFAM;
    if (v.startsWith('p:')) { const p = PRE_MAP[v.slice(2)]; return p ? preFam(p[0]) : ''; }
    if (v.startsWith('f:')) {
      const e = S.fonts.find(x => x.id === v.slice(2)); if (!e) return '';
      const f = famOf(e); return f.length ? f.map(n => `"${String(n).replace(/"/g, '')}"`).join(',') + ',sans-serif' : '';
    }
    return '';
  }
  function fontName(v) {
    if (!v) return '系统字体';
    if (v === SYSV) return '设备系统字体';
    if (v.startsWith('p:')) { const p = PRE_MAP[v.slice(2)]; return p ? p[1] : '系统字体'; }
    if (v.startsWith('f:')) { const e = S.fonts.find(x => x.id === v.slice(2)); return e ? e.name : '已删除'; }
    return '系统字体';
  }

  const visiblePresets = () => PRE.filter(p => !(S.bdel || []).includes(p[0]));

  /* ========== IndexedDB（存本地上传的字体数据） ========== */
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((res, rej) => {
    const r = P.indexedDB.open('fm_zijing_fonts', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const db = await idb();
    return new Promise((res, rej) => {
      let rq; const t = db.transaction('f', mode);
      t.oncomplete = () => res(rq && rq.result);
      t.onerror = t.onabort = () => rej(t.error || new Error('idb'));
      rq = fn(t.objectStore('f'));
    });
  };
  const idbPut = (k, v) => tx('readwrite', s => s.put(v, k));
  const idbGet = k => tx('readonly', s => s.get(k));
  const idbDel = k => tx('readwrite', s => s.delete(k));

  /* ========== 字体挂载 ========== */
  const faces = new Map(), errs = new Map(), mem = new Map();
  const pendingFileReads = new Map();
  function readFontFile(id) {
    if (mem.has(id)) return Promise.resolve(mem.get(id));
    if (!pendingFileReads.has(id)) {
      // The main document and embedded cards can request the same large file during startup.
      pendingFileReads.set(id, idbGet(id).finally(() => pendingFileReads.delete(id)));
    }
    return pendingFileReads.get(id);
  }
  const UPDATE_UI = () => { try { refreshAfterFont(); } catch (e) {} };

  const readBuf = f => f.arrayBuffer ? f.arrayBuffer() : new Promise((res, rej) => {
    const r = new P.FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsArrayBuffer(f);
  });
  function sniff(buf) {
    const b = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
    const s = String.fromCharCode(...b);
    if (s === 'wOF2') return 'woff2'; if (s === 'wOFF') return 'woff'; if (s === 'OTTO') return 'otf'; if (s === 'ttcf') return 'ttc';
    if (s === 'true' || (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0)) return 'ttf';
    return '';
  }
  async function mountFace(e, source, valid = () => !stopped) {
    try {
      const face = new P.FontFace(e.family, source);
      await face.load();
      if (!valid()) return false;
      doc.fonts.add(face);
      const old = faces.get(e.id);
      if (old) doc.fonts.delete(old);
      faces.set(e.id, face); errs.delete(e.id);
      if (streamDiag) recordFeatureDiag('font-load', { source: diagFontKind(e), outcome: 'loaded' });
      return true;
    } catch (err) {
      if (valid()) {
        errs.set(e.id, '加载失败：' + ((err && err.message) ? err.message : '链接无效 / 跨域限制 / 格式不支持'));
        if (streamDiag) recordFeatureDiag('font-load', { source: diagFontKind(e), outcome: 'failed' });
      }
      return false;
    }
  }
  async function mountFile(e, valid = () => !stopped) {
    try {
      const v = await readFontFile(e.id);
      if (!v) throw new Error('本地字体数据已丢失，请重新上传');
      const buf = v.arrayBuffer ? await v.arrayBuffer() : v;
      return await mountFace(e, buf, valid);
    } catch (err) {
      if (valid()) {
        errs.set(e.id, (err && err.message) || '本地字体读取失败');
        recordFeatureDiag('font-load', { source: 'file', outcome: 'read-failed' });
      }
      return false;
    }
  }
  const mountUrl = (e, valid) => mountFace(e, `url(${JSON.stringify(e.url)})`, valid);

  const famsFromText = t => { const s = new Set(); for (const m of String(t).matchAll(/@font-face\s*\{[^}]*?font-family\s*:\s*([^;}]+)/gi)) s.add(m[1].replace(/["']/g, '').trim()); return [...s]; };
  const absUrls = (t, base) => t.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => /^(data:|https?:|\/\/|blob:)/i.test(u) ? m : `url("${new URL(u, base).href}")`);
  const onlyFace = t => (String(t || '').match(/@font-face\s*\{[^}]*\}/gi) || []).join('\n');
  const cssLoadTimeout = 8000;
  async function fetchCss(href, depth = 0, signal) {
    const r = await P.fetch(href, { mode: 'cors', credentials: 'omit', signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    let t = absUrls(await r.text(), r.url || href);
    if (depth < 2) {
      const re = /@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?[^;]*;/gi;
      for (const m of [...t.matchAll(re)]) {
        let sub = ''; try { sub = await fetchCss(new URL(m[1], href).href, depth + 1, signal); } catch (x) {}
        t = t.replace(m[0], sub);
      }
    }
    return t;
  }
  function linkFallback(e, href) {
    // 备用链接只用于读取字体声明，不应用整张样式表。
    return new Promise(resolve => {
      const link = doc.createElement('link');
      link.rel = 'stylesheet'; link.href = href; link.crossOrigin = 'anonymous'; link.media = 'not all'; link.dataset.fmFont = e.id;
      const finish = (css, error = '') => {
        P.clearTimeout(timer);
        link.onload = link.onerror = null;
        link.remove();
        resolve({ css, error });
      };
      const timer = P.setTimeout(() => finish('', '样式链接加载超时'), cssLoadTimeout);
      link.onload = () => {
        try {
          const css = [...link.sheet.cssRules].filter(rule => rule.type === 5).map(rule => rule.cssText).join('\n');
          if (css) finish(absUrls(css, href));
          else finish('', '样式链接里没有找到 @font-face');
        } catch (x) { finish('', '无法读取样式链接，请检查地址或改用字体文件'); }
      };
      link.onerror = () => finish('', '样式链接加载失败');
      doc.head.appendChild(link);
    });
  }
  async function mountCss(e, valid = () => !stopped) {
    const texts = [...(e.styles || [])];
    let error = '';
    for (const h of (e.links || [])) {
      if (!valid()) return false;
      const abort = new P.AbortController();
      const timer = P.setTimeout(() => abort.abort(), cssLoadTimeout);
      try { texts.push(await fetchCss(h, 0, abort.signal)); }
      catch (x) {
        if (!valid()) return false;
        if (abort.signal.aborted) error = '样式链接加载超时';
        else {
          const fallback = await linkFallback(e, h);
          if (fallback.css) texts.push(fallback.css);
          else error = fallback.error;
        }
      } finally { P.clearTimeout(timer); }
    }
    if (!valid()) return false;
    /* 安全处理：导入的样式表里只保留 @font-face，其余规则（body、*、弹窗等）全部丢弃，避免影响其他插件 */
    const css = texts.map(onlyFace).filter(Boolean).map(text => absUrls(text, doc.baseURI)).join('\n');
    if (!css) {
      errs.set(e.id, error || '样式中没有找到 @font-face');
      if (streamDiag) recordFeatureDiag('font-css', { source: diagFontKind(e), outcome: 'failed' });
      return false;
    }
    let st = doc.head.querySelector(`style[data-fm-font="${P.CSS.escape(e.id)}"]`);
    if (!st) {
      st = doc.createElement('style');
      st.dataset.fmFont = e.id;
      doc.head.appendChild(st);
    }
    if (st.textContent !== css) st.textContent = css;
    FACE.set(e.id, css);
    if (error) errs.set(e.id, '部分字体未加载：' + error);
    else errs.delete(e.id);
    if (streamDiag) recordFeatureDiag('font-css', { source: diagFontKind(e), outcome: error ? 'partial' : 'registered' });
    const set = new Set(e.fams || []); famsFromText(css).forEach(n => set.add(n));
    e.fams = [...set];
    if (e.auto && e.fams.length) { e.name = e.fams[0]; e.def = e.fams[0]; }
    return true;
  }
  function warm(e) {
    if (lazyKind(e) && !loaded.has(e.id)) return;
    const ps = famOf(e).map(n => { try { return doc.fonts.load(`16px "${n}"`, sampleText() || '字').catch(() => {}); } catch (x) { return null; } });
    Promise.all(ps).then(UPDATE_UI);
  }
  function clearFontRuntime(e) {
    loaded.delete(e.id); loading.delete(e.id);
    checkedPreviewCss.delete(e.id);
    releaseFontUrl(e.id);
    const f = faces.get(e.id); if (f) { try { doc.fonts.delete(f); } catch (x) {} faces.delete(e.id); }
    doc.querySelectorAll(`[data-fm-font="${P.CSS.escape(e.id)}"]`).forEach(n => n.remove());
    errs.delete(e.id); FACE.delete(e.id);
  }
  function unmount(e) {
    clearFontRuntime(e);
    mem.delete(e.id);
    previewFaces.delete(e.id);
  }
  const mount = (e, valid) => e.kind === 'file' ? mountFile(e, valid) : e.kind === 'url' ? mountUrl(e, valid) : mountCss(e, valid);

  /* 只加载正在使用或展开预览的字体，限制并发以免大字体库拖慢启动。 */
  const loaded = new Set(), loading = new Map(), mq = []; let mrun = 0;
  const FACE = new Map();
  const lazyKind = e => e.kind === 'css' || e.kind === 'html';
  function pump() {
    while (mrun < 3 && mq.length) {
      const job = mq.shift(); mrun++;
      job().then(() => {}, () => {}).then(() => { mrun--; pump(); });
    }
  }
  function ensureMounted(e) {
    if (loaded.has(e.id) || faces.has(e.id)) return Promise.resolve(!errs.has(e.id));
    if (loading.has(e.id)) return loading.get(e.id);
    const valid = () => !stopped && loading.get(e.id) === p && (isBI(e) || S.fonts.includes(e));
    const p = new Promise(res => {
      mq.push(() => Promise.resolve().then(() => valid() && mount(e, valid)).catch(() => false).then(res));
    }).then(ok => {
      if (!valid()) return false;
      loading.delete(e.id);
      loaded.add(e.id);
      if (!ok && !errs.has(e.id)) errs.set(e.id, '字体加载失败');
      if (lazyKind(e)) { saveSoon(); applySoon(); }
      if (previewFaces.has(e.id)) schedulePreviewRelease();
      refreshFontsSoon();
      return ok;
    });
    loading.set(e.id, p); pump(); return p;
  }
  function addFontRef(ids, value) {
    if (typeof value !== 'string') return;
    if (value.startsWith('f:')) ids.add(value.slice(2));
    else if (value.startsWith('p:')) ids.add('bi-' + value.slice(2));
  }
  function usedIds() {
    const u = new Set(), add = value => addFontRef(u, value);
    if (S.enabled) {
      const E = EF || S;
      GROUPS.forEach(k => { add(E.g[k].family); add(E.g[k].sbFamily); });
      CKEYS.forEach(k => add(E.cx[k].family));
    }
    add(S.ui.pf);
    return u;
  }
  function ensureUsed() { const u = usedIds(); S.fonts.forEach(e => { if (u.has(e.id)) ensureMounted(e); }); BI.forEach(e => { if (u.has(e.id)) ensureMounted(e); }); }

  const previewFaces = new Set(), checkedPreviewCss = new Set();
  let previewReleaseTimer = 0;
  function previewFont(e) {
    const pending = ensureMounted(e);
    if (!lazyKind(e)) {
      previewFaces.add(e.id);
      return;
    }
    if (checkedPreviewCss.has(e.id)) return;
    checkedPreviewCss.add(e.id);
    pending.then(async ok => {
      const css = FACE.get(e.id);
      if (!ok || !css || stopped) return;
      const names = famOf(e);
      const sample = sampleText() || '字';
      const outcomes = await Promise.allSettled(names.map(name => doc.fonts.load(`16px ${JSON.stringify(name)}`, sample)));
      if (stopped || FACE.get(e.id) !== css || (!isBI(e) && !S.fonts.includes(e))) return;
      const failed = outcomes.filter(result => result.status === 'rejected').length;
      if (failed) {
        const allFailed = failed === outcomes.length;
        errs.set(e.id, allFailed ? '样式已载入，字体文件加载失败' : '样式已载入，部分字体文件加载失败');
        recordFeatureDiag('font-css', { source: diagFontKind(e), outcome: allFailed ? 'font-file-failed' : 'font-file-partial' });
        UPDATE_UI();
      }
    }).catch(() => {});
  }
  function schedulePreviewRelease() {
    if (stopped || !previewFaces.size || previewReleaseTimer) return;
    previewReleaseTimer = later(() => {
      previewReleaseTimer = 0;
      const retain = usedIds();
      if (S.enabled) for (const value of Object.values(S.lang)) addFontRef(retain, value);
      if (panel.style.display === 'flex') for (const node of $$('.fm-pvt[data-fv]')) {
        addFontRef(retain, node.dataset.fv);
      }
      let released = 0;
      for (const id of previewFaces) {
        if (retain.has(id) || loading.has(id)) continue;
        previewFaces.delete(id);
        const face = faces.get(id);
        if (!face) continue;
        doc.fonts.delete(face);
        faces.delete(id);
        loaded.delete(id);
        released++;
      }
      if (released) recordFeatureDiag('font-preview', { outcome: 'released', count: released });
    }, 450);
  }
  async function retryFont(value) {
    const font = langEntry(value);
    if (!font || !errs.has(font.id) || loading.has(font.id)) return;
    if (lazyKind(font) && FACE.has(font.id)) {
      loaded.delete(font.id);
      checkedPreviewCss.delete(font.id);
      errs.delete(font.id);
    } else clearFontRuntime(font);
    const pending = ensureMounted(font);
    previewFont(font);
    UPDATE_UI();
    const ok = await pending;
    if (stopped || (!isBI(font) && !S.fonts.includes(font))) return;
    if (ok) {
      langKey = '';
      applySoon();
    }
    const outcome = !ok ? 'failed' : errs.has(font.id) ? 'partial' : lazyKind(font) ? 'registered' : 'loaded';
    recordFeatureDiag('font-retry', { source: diagFontKind(font), outcome });
    toast({ failed: '字体加载仍失败', partial: '部分字体仍无法加载', registered: '字体样式已重新载入', loaded: '字体已重新加载' }[outcome]);
  }

  /* ========== 特定语言字体：把字体按文字范围裁成「别名字体」，放在字体栈最前面，所以一定生效，且只影响该语言的文字 ========== */
  const FLANGS = [
    ['en', '英文', [[0x20, 0x7e], [0xa0, 0x24f], [0x2018, 0x201d]]],
    ['ja', '日文', [[0x3040, 0x30ff], [0x31f0, 0x31ff], [0xff66, 0xff9f]]],
    ['ko', '韩文', [[0xac00, 0xd7af], [0x1100, 0x11ff], [0x3130, 0x318f], [0xa960, 0xa97f], [0xd7b0, 0xd7ff]]],
    ['ru', '俄文', [[0x400, 0x52f], [0x1c80, 0x1c8f], [0x2de0, 0x2dff], [0xa640, 0xa69f]]],
    ['th', '泰文', [[0xe00, 0xe7f]]],
    ['ar', '阿拉伯文', [[0x600, 0x6ff], [0x750, 0x77f], [0x8a0, 0x8ff], [0xfb50, 0xfdff], [0xfe70, 0xfeff]]],
  ];
  const parseUR = t => { const o = []; for (const m of String(t).matchAll(/U\+([0-9a-f?]+)(?:\s*-\s*([0-9a-f]+))?/gi)) { const a = m[1]; if (a.includes('?')) o.push([parseInt(a.replace(/\?/g, '0'), 16), parseInt(a.replace(/\?/g, 'f'), 16)]); else o.push([parseInt(a, 16), m[2] ? parseInt(m[2], 16) : parseInt(a, 16)]); } return o; };
  const interR = (A, B) => { const o = []; for (const [a1, a2] of A) for (const [b1, b2] of B) { const lo = Math.max(a1, b1), hi = Math.min(a2, b2); if (lo <= hi) o.push([lo, hi]); } return o; };
  const fmtR = R => R.map(([a, b]) => a === b ? 'U+' + a.toString(16) : 'U+' + a.toString(16) + '-' + b.toString(16)).join(',');
  function langFaces(txt, alias, ranges) {
    const out = [];
    for (const m of String(txt || '').matchAll(/@font-face\s*\{([^}]*)\}/gi)) {
      let body = m[1];
      const um = /unicode-range\s*:\s*([^;}]+)/i.exec(body);
      const rg = um ? interR(parseUR(um[1]), ranges) : ranges;
      if (!rg.length) continue;
      body = body.replace(/unicode-range\s*:[^;}]+;?/ig, '').replace(/font-family\s*:[^;}]+;?/ig, '').trim().replace(/;?$/, ';');
      out.push(`@font-face{font-family:"${alias}";${body}unicode-range:${fmtR(rg)}}`);
    }
    return out.join('\n');
  }
  const langEntry = v => { v = String(v || ''); return v.startsWith('p:') ? BI.get(v.slice(2)) : v.startsWith('f:') ? S.fonts.find(x => x.id === v.slice(2)) : null; };
  const langStack = () => FLANGS.filter(l => langEntry((S.lang || {})[l[0]])).map(l => `"FM-L-${l[0]}"`).join(',');
  const withLang = f => { const l = langStack(); return f && l ? l + ',' + f : f; };
  let langKey = '', LANGCSS = '', langBusy = false, langAgain = false;
  async function langBase(e) { return (e.kind === 'css' || e.kind === 'html') ? (FACE.get(e.id) || '') : await fontCssFor(e); }
  async function langSync() {
    if (langBusy) { langAgain = true; return; }
    langBusy = true;
    try {
      do {
        langAgain = false;
        const sig = FLANGS.map(l => { const v = (S.lang || {})[l[0]] || '', e = langEntry(v); return l[0] + ':' + v + ':' + (e && (!lazyKind(e) || FACE.has(e.id)) ? 1 : 0); }).join('|');
        if (sig === langKey) break;
        let css = '';
        for (const l of FLANGS) { const e = langEntry((S.lang || {})[l[0]]); if (!e) continue; try { css += langFaces(await langBase(e), 'FM-L-' + l[0], l[2]) + '\n'; } catch (x) {} }
        langKey = sig; LANGCSS = css;
        const el = doc.getElementById('fm-lang-style'); if (el) el.textContent = css;
        try { inSoon(); } catch (x) {}
      } while (langAgain);
    } finally { langBusy = false; }
  }
  function ensureLang() {
    if (!S.enabled) return;
    for (const l of FLANGS) { const e = langEntry((S.lang || {})[l[0]]); if (e && lazyKind(e)) ensureMounted(e); }
    langSync();
  }

  /* ========== 生成 CSS（高优先级，压过美化） ========== */
  const HI = Array.from({ length: 14 }, (_, i) => `:not(#fm-x${i})`).join('');
  const R = 'html[data-fm][data-fm][data-fm][data-fm]' + HI;
  const OWN = '#fm-panel,#fm-btn,#fm-wand,#fm-ext-settings';
  const ICON = '.fa,.fas,.far,.fab,.fal,.fat,.fad,.fak,[class^="fa-"],[class*=" fa-"],.material-icons,.material-icons-outlined,.material-icons-round,.material-icons-sharp,.material-icons-two-tone,[class^="material-symbols-"],[class*=" material-symbols-"],.codicon,.bi,.iconfont,.mdi,.cm-foldGutter';
  const PARTS = ':is(svg,svg *):not(text):not(tspan):not(textPath)';
  const CODE = 'pre,code,kbd,samp';
  const FONT_TEXT = `:not(:where(${CODE},:is(${CODE}) *))`;
  // These are panel and card boundaries. The surrounding chat and shared TT menus stay under TT typography.
  const pluginPanels = [
    '#dollars-world-host', '#dollars-world-fab-host',
    '#qqj-panel-host', '#qqj-dialog-host', '#qqj-fab-host', '[data-qqj-inline-host]',
    '#sp-modal-root', '#sp-dialog-host', '#sp-fab', '#sp-portable-import-overlay', '#sp-toast-host',
    '[data-sp-inline-host]', 'sp-anchor-icon',
    '#pocket-phone-host', '#pocket-phone-card-host', '#tmt-fab-host', '#tmt-card-fab-host',
    '#st-tools-home', '#st-tools-dock', '#st-tools-editor', '[data-fm-preserve-font]',
  ];
  const panelTokens = value => value.split(/[\s,，]+/).filter(Boolean);
  const validPanelToken = token => /^[#.][\w\u0080-\uFFFF-]+$/.test(token);
  let pluginRoots = '', excludedAncestors = '', X = '';
  let pluginIds = new Set(), pluginClasses = new Set();
  const inPluginPanel = node => !!pluginRoots && !!node.closest(pluginRoots);
  function syncPluginProtection() {
    const extra = panelTokens(S.extraPluginPanels).filter(validPanelToken);
    const selectors = S.preservePluginFonts
      ? [...pluginPanels, ...extra.map(token => token[0] + P.CSS.escape(token.slice(1)))] : [];
    const next = selectors.join(',');
    if (X && pluginRoots === next) return;
    pluginRoots = next;
    const roots = next ? OWN + ',' + next : OWN;
    excludedAncestors = roots + ',' + ICON;
    X = `:not(:where(${roots},:is(${roots}) *,${ICON},:is(${ICON}) *,${PARTS}))`;
    const names = S.preservePluginFonts ? [...pluginPanels, ...extra] : [];
    pluginIds = new Set(names.filter(key => key.startsWith('#')).map(key => key.slice(1)));
    pluginClasses = new Set(names.filter(key => key.startsWith('.')).map(key => key.slice(1)));
    for (const scope of scopes.values()) scope.pending.add(scope.root);
    scopeTreeChanged = true;
    sbDirty = true;
  }
  const CEL = { em: ['em', 'i'], strong: ['b', 'strong'], quote: ['q'], blockquote: ['blockquote'], u: ['u'], del: ['del', 's', 'strike'], code: ['pre', 'code', 'kbd', 'samp'] };

  /* 把「全局 > 聊天页 > 正文 > 角色」逐层叠加：后面的只覆盖自己设置过的项，其余继承前面的 */
  function mergeG(...gs) {
    const o = newGroup();
    for (const g of gs) {
      if (!g) continue;
      if (g.family) o.family = g.family;
      if (g.sys) o.family = SYSV;
      if (g.numSys === false) o.numSys = false;
      for (const k of ['size', 'lineHeight', 'para', 'ls', 'weight']) if (g[k] != null) o[k] = g[k];
      if (g.sbFamily) o.sbFamily = g.sbFamily;
      if (g.bold || g.thin) { o.bold = !!g.bold; o.thin = !!g.thin; }
    }
    return o;
  }

  /* 酒馆当前美化主题（读取酒馆的主题下拉框） */
  const curTheme = () => { try { const e = doc.getElementById('themes'); return e ? String(e.value || '') : ''; } catch (x) { return ''; } };
  const themeNames = () => { try { const e = doc.getElementById('themes'); return e ? [...e.options].map(o => String(o.value || o.textContent || '').trim()).filter(Boolean) : []; } catch (x) { return []; } };
  /* 护眼模式：按当前设备的屏幕宽度和像素密度自动给出舒适的排版 */
  function eyeParams() {
    const w = P.innerWidth || 390, dpr = P.devicePixelRatio || 1, mob = w < 700;
    let size = mob ? 17 : 18; if (w < 360) size = 16; else if (w >= 1400) size = 19;
    return { size, weight: dpr >= 2 ? 400 : 450, lineHeight: mob ? 1.75 : 1.85, ls: mob ? 0.4 : 0.5, para: Math.round(size * 0.7) };
  }
  /* 跟随酒馆：根据当前美化主题调配一套保证可读的文字颜色 */
  function autoColors(followed) {
    try {
      const cs = P.getComputedStyle(doc.documentElement), g = n => parseC(cs.getPropertyValue(n));
      const body = g('--SmartThemeBodyColor'); if (!body) return null;
      const B = parseC(((followed === undefined ? followVars() : followed) || {}).bg || '#ffffff'), bl = lumA(B);
      const ensure = c => { let x = c.slice(0, 3); for (let i = 0; i < 10 && Math.abs(lumA(x) - bl) < 0.42; i++) x = mixA(x, bl > 0.5 ? [0, 0, 0] : [255, 255, 255], 0.15); return x; };
      const text = ensure(body), em = ensure(g('--SmartThemeEmColor') || mixA(text, [255, 190, 120], 0.35)), qt = ensure(g('--SmartThemeQuoteColor') || text), un = ensure(g('--SmartThemeUnderlineColor') || text);
      const hx = toHex;
      return { text: hx(text), em: hx(em), strong: hx(text), quote: hx(qt), blockquote: hx(mixA(text, B, 0.2)), u: hx(un), del: hx(mixA(text, B, 0.45)), code: hx(em) };
    } catch (e) { return null; }
  }

  /* 粗细：font-weight + 允许浏览器合成；增强/减弱用描边强制（对只有一种字重的导入字体也有效） */
  const weightDecls = w => [`font-weight:${w}`, 'font-synthesis:weight style'];
  const boostDecls = (g, thinC) => {
    const w = g.weight;
    if (g.bold) return [`-webkit-text-stroke:${(0.025 + (w > 450 ? (w - 400) / 500 * 0.05 : 0)).toFixed(3)}em currentColor`];
    if (g.thin) return [`-webkit-text-stroke:${(0.02 + (w != null && w < 400 ? (400 - w) / 300 * 0.03 : 0)).toFixed(3)}em ${thinC}`];
    return [];
  };

  /* 「状态栏」= 聊天里插入的 HTML：正文顶层的 div / table / details 等块（里面没有普通段落 p）、iframe，
     以及类名 / id 含 status、状态 的元素；还可以在「全局」页填自定义选择器 */
  const HAS = (() => { try { doc.querySelector(':has(a)'); return true; } catch (e) { return false; } })();
  const SB_BLOCK = ':is(div,table,details,section,aside,article,center,fieldset,form,iframe,figure,header,footer,nav,main,dl)';
  const statusSelector = filter => '.mes_text > ' + SB_BLOCK + filter
    + ',#chat iframe,#chat .TH-render,.mes_text [class*="status" i],.mes_text [id*="status" i],.mes_text [class*="状态"],.mes_text [id*="状态"],.mes_text [data-statusbar]';
  const SBAR = statusSelector(HAS ? ':not(:has(> p))' : '');
  const STREAM_TEXT = 'body[data-generating="true"] #chat > .mes.last_mes:not([is_user="true"]) .mes_text';
  const STREAM_BLOCK = `:where(${STREAM_TEXT} > *)`;
  // 仅在流式楼层用 CSS 识别段落，避免标记写入打断 TT 的增量渲染。
  const STYLE_SBAR = statusSelector(HAS ? `:not(:is([data-fm-with-p]:not(${STREAM_BLOCK}),${STREAM_BLOCK}:has(> p)))` : '');
  const extraStatusSelector = () => { const x = (S.sbarSel || '').trim(); if (x) { try { doc.querySelector(x); return ',' + x; } catch (e) {} } return ''; };
  let SBS = SBAR;
  const FXDEF = '#e0e0e0';
  const NUMFACE = '@font-face{font-family:"FM-num";src:local("Helvetica Neue"),local("HelveticaNeue"),local("Roboto"),local("Arial"),local("Noto Sans"),local("Segoe UI");unicode-range:U+0030-0039}';
  const famN = g => withLang(resolveFamily(g.family));
  const FXC = { line: 'lineColor', mark: 'markColor', mark2: 'markColor2' };
  const fxDecls = (k, f, top) => {
    const d = [], layers = [];
    const th = f.lth || 1, off = f.loff == null ? 3 : f.loff, col = f.lineColor || (top ? top.c1 : 'currentColor');
    const pos = f.lpos || (k === 'del' ? 'through' : 'under');
    const dec = pos === 'over' ? 'overline' : pos === 'through' ? 'line-through' : 'underline';
    const over = pos === 'over';
    let P = 0;
    const linePct = fxNumber('linePct', f.linePct);
    if (f.line === 'none') d.push('text-decoration-line:none', 'border-bottom:0');
    else if (linePct != null && linePct < 100 && ['solid', 'double'].includes(f.line) && dec !== 'line-through') {
      const thickness = Math.max(.5, th), gap = Math.max(1, thickness);
      const distance = Math.max(0, off), count = f.line === 'double' ? 2 : 1;
      const img = `linear-gradient(${col},${col})`;
      P = distance + count * thickness + (count - 1) * gap;
      for (let i = 0; i < count; i++) {
        const offset = i * (thickness + gap);
        layers.push({ img, pos: over ? `center ${offset}px` : `center calc(100% - ${offset}px)`, size: `${linePct}% ${thickness}px`, rep: 'no-repeat' });
      }
      d.push('text-decoration-line:none', 'border-top:0', 'border-bottom:0', `padding-${over ? 'top' : 'bottom'}:${P}px`);
    } else if (['solid', 'double', 'wavy', 'dashed', 'dotted'].includes(f.line)) {
      d.push('border-bottom:0', `text-decoration-line:${dec}`, `text-decoration-style:${f.line}`, `text-decoration-thickness:${th}px`, `text-underline-offset:${off}px`, 'text-decoration-skip-ink:none');
      if (f.lineColor) d.push(`text-decoration-color:${f.lineColor}`);
    } else if (f.line === 'ddash' || f.line === 'ddot') {
      /* 两条线都用同一种底纹画，粗细、花纹完全一致，间距只有一条线的宽度 */
      const off0 = f.loff == null ? 0 : f.loff, gap = th + 1, dash = Math.max(4, th * 4), hole = Math.max(3, th * 3);
      P = off0 + 2 * th + gap;
      const img = f.line === 'ddash' ? `linear-gradient(90deg,${col} ${dash}px,transparent ${dash}px)` : `radial-gradient(circle closest-side,${col} 90%,transparent 100%)`;
      const size = f.line === 'ddash' ? `${dash + hole}px ${th}px` : `${th * 2 + 1}px ${th}px`;
      for (let i = 0; i < 2; i++) { const y = i * (th + gap); layers.push({ img, pos: over ? `0 ${y}px` : `0 calc(100% - ${y}px)`, size, rep: 'repeat-x' }); }
      d.push('text-decoration-line:none', 'border-top:0', 'border-bottom:0', `padding-${over ? 'top' : 'bottom'}:${off0 + 2 * th + gap}px`);
    } else if (f.line === 'dotmark') {
      const dotPx = fxNumber('dotPx', f.dotPx), dotGap = fxNumber('dotGap', f.dotGap);
      const dia = dotPx ?? Math.max(2, th * 3), off0 = f.loff == null ? 0 : f.loff;
      const tile = dotGap == null ? (dotPx == null ? '1em' : `max(1em,${dia}px)`) : `${dia + dotGap}px`;
      P = off0 + dia;
      layers.push({ img: `radial-gradient(circle closest-side,${col} 90%,transparent 100%)`, pos: over ? '0 0' : '0 100%', size: `${tile} ${dia}px`, rep: 'repeat-x' });
      d.push('text-decoration-line:none', 'border-top:0', 'border-bottom:0', `padding-${over ? 'top' : 'bottom'}:${off0 + dia}px`);
    } else if (f.line === 'box' || f.line === 'dbox') {
      d.push('text-decoration-line:none', `border:${th}px ${f.line === 'box' ? 'solid' : 'dashed'} ${col}`, 'padding-left:.25em', 'padding-right:.25em', '-webkit-box-decoration-break:clone', 'box-decoration-break:clone');
      if (f.lround === 'sq') d.push('border-radius:0'); else if (f.lround === 'rd') d.push(`border-radius:${f.lrad == null ? 6 : f.lrad}px`);
    }
    let mk = null;
    if (f.mark && f.mark !== 'none') {
      const c1 = f.markColor || FXDEF, c2 = f.markColor2 || '#ffffff';
      const img = f.grad ? `linear-gradient(${f.grad === 'v' ? '180deg' : '90deg'},${c1},${c2})` : `linear-gradient(${c1},${c1})`;
      const z = { full: ['100% 100%', '0 0'], half: ['100% 50%', '0 100%'], third: ['100% 34%', '0 100%'], upper: ['100% 50%', '0 0'] }[f.mark] || ['100% 100%', '0 0'];
      const width = fxNumber('markWidth', f.markWidth) ?? 100;
      const height = fxNumber('markHeight', f.markHeight) ?? parseFloat(z[0].split(' ')[1]);
      let zs = `${width}% ${height}%`, zp = z[1];
      /* 不包裹划线：涂色只铺在文字区域，把划线所在的那一圈留出来 */
      if (!f.mwrap && P > 0) {
        const low = f.mark === 'half' || f.mark === 'third';
        zs = `${width}% max(0px,calc(${height}% - ${+(height * P / 100).toFixed(2)}px))`;
        zp = over ? (low || f.mark === 'full' ? '0 100%' : `0 ${P}px`) : (low ? `0 calc(100% - ${P}px)` : '0 0');
      }
      mk = { img, pos: width === 100 ? zp : zp.replace(/^0 /, 'center '), size: zs, rep: 'no-repeat' };
      /* 包裹划线：让涂色的范围一直延伸到划线 */
      if (f.mwrap && ['solid', 'double', 'wavy', 'dashed', 'dotted'].includes(f.line) && pos !== 'through') d.push(`padding-${over ? 'top' : 'bottom'}:max(0px,calc(${off + th}px - .2em))`);
      if (f.round === 'sq') d.push('border-radius:0');
      else if (f.round === 'rd') d.push(`border-radius:${f.rad == null ? 6 : f.rad}px`, 'padding-left:.25em', 'padding-right:.25em');
    }
    const all = (top ? [{ img: top.img, pos: '0 0', size: '100% 100%', rep: 'no-repeat', clip: 'text' }] : []).concat(layers, mk ? [mk] : []);
    if (all.length) {
      if (mk || f.mark === 'none') d.push(`background:${all.map(l => `${l.img} ${l.pos} / ${l.size} ${l.rep}`).join(',')}`);
      else d.push(`background-image:${all.map(l => l.img).join(',')}`, `background-position:${all.map(l => l.pos).join(',')}`, `background-size:${all.map(l => l.size).join(',')}`, `background-repeat:${all.map(l => l.rep).join(',')}`);
      d.push('-webkit-box-decoration-break:clone', 'box-decoration-break:clone');
      if (mk && f.mwrap && (f.line === 'box' || f.line === 'dbox')) d.push(`background-origin:${all.map(l => l === mk ? 'border-box' : 'padding-box').join(',')}`);
      if (top) { const cl = all.map(l => l.clip || 'border-box').join(','); d.push(`-webkit-background-clip:${cl}`, `background-clip:${cl}`); }
    } else if (f.mark === 'none') d.push('background:none');
    return d;
  };
  /* 当前实际生效的设置：主题绑定的配方 / 字体 > 手动「使用」的配方 > 你自己的设置（配方只是临时叠加，不会改动你自己的设置） */
  function effState() {
    const th = curTheme(), b = S.bind[th];
    let rec = null, fo = '', cancel = '', lab = '';
    if (b) { if (String(b).startsWith('font:')) { fo = b.slice(5); lab = '主题绑定的字体'; } else { rec = S.recipes.find(r => r.id === b) || null; if (rec) lab = `主题绑定的配方「${rec.name}」`; } }
    if (!rec && !fo && S.use && S.use.theme === th) { rec = S.recipes.find(r => r.id === S.use.id) || null; if (rec) { lab = `配方「${rec.name}」`; cancel = 'runuse'; } }
    const base = { g: S.g, cx: S.cx, colors: S.colors, fx: S.fx, eye: S.eye, src: null };
    if (fo) { const g = {}; for (const k of GROUPS) g[k] = Object.assign({}, S.g[k], { family: k === 'global' ? fo : '', sys: false }); return Object.assign(base, { g, src: { label: lab, cancel } }); }
    if (!rec) return base;
    const d = rec.data || {}, g = {}, cx = {}, fx = {};
    for (const k of GROUPS) g[k] = Object.assign(newGroup(), d.g && d.g[k]);
    for (const k of CKEYS) cx[k] = Object.assign(newCx(), d.cx && d.cx[k]);
    for (const k of STYLE_KEYS) fx[k] = Object.assign(newFx(), d.fx && d.fx[k]);
    return { g, cx, colors: Object.assign(Object.fromEntries(CKEYS.map(k => [k, ''])), d.colors), fx, eye: !!d.eye, src: { label: lab, cancel } };
  }
  const ovBanner = () => { const e = EF; if (!e || !e.src) return ''; return `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">正在使用${esc(e.src.label)}</span>${e.src.cancel ? `<button class="fm-mini" data-act="${e.src.cancel}">取消</button>` : ''}</div></div>`; };
  let FAMS = {}, STATUS_FAMS = {}, VALS = {}, EF = null;
  const statusFamilyFor = chain => STATUS_FAMS[chain.find(scope => STATUS_FAMS[scope])] || '';
  function buildCSS() {
    FAMS = {}; STATUS_FAMS = {}; VALS = {};
    EF = effState();
    const extra = extraStatusSelector();
    SBS = SBAR + extra;
    const styleStatus = STYLE_SBAR + extra;
    const NOSB = `:not(:where(${styleStatus},:is(${styleStatus}) *))`;
    const A = followsTextPalette() ? autoColors() : null;
    syncProsePalette(A);
    if (!S.enabled) return '';
    const LS = 'div,span,p,li,a,em,i,q,u,s,del,blockquote,b,strong,small,pre,code,td,th,label,dd,dt,summary,font,mark,figcaption,ul,ol,section,article,center,.name_text,.mesIDDisplay,.timestamp,.mes_timer,.tokenCounterDisplay,.swipes-counter';
    const LW = 'div,span,p,li,a,em,i,q,u,s,del,blockquote,small,pre,code,td,th,label,dd,dt,summary,font,mark,figcaption,ul,ol,section,article,center,.name_text,.mesIDDisplay,.timestamp,.mes_timer,.tokenCounterDisplay,.swipes-counter';
    const GF = '*';
    const PT = 'p,span,em,i,u,b,strong,a,q,small,mark,font,del,s,li,td,th,label,blockquote';
    const IT = 'span,em,i,u,b,strong,a,q,small,mark,font,del,s,code';
    // 只有减弱字重的描边需要读取酒馆背景色。
    const usesThin = Object.values(EF.g).some(group => group.thin) || Object.values(EF.cx).some(style => style.thin);
    const thinC = usesThin ? (followVars()?.bg || '#ffffff') : '';
    const sel = (b, d, x) => d ? `${b}${x},${b} :where(${d})${x}` : `${b}${x}`;
    const pse = (b, x, decl, list) => list.map(p => `${b}${x}${p},${b} :where(*)${x}${p}`).join(',') + `{${decl}}\n`;
    const wrap = arr => arr.map(x => x + '!important').join(';');
    const grp = (g, base, o) => {
      const xb = X + (o.sbar ? '' : NOSB);
      let css = '';
      const fam = famN(g);
      const a = [];
      if (g.size != null) a.push(`font-size:${g.size}px`);
      if (g.lineHeight != null) a.push(`line-height:${g.lineHeight}`);
      if (g.ls != null) a.push(`letter-spacing:${g.ls}px`);
      const wd = (g.weight != null ? weightDecls(g.weight) : []).concat(boostDecls(g, thinC));
      const act = g.weight != null || g.bold || g.thin;
      const rs = ['-webkit-text-stroke:0', 'text-shadow:none', 'font-variation-settings:normal', 'font-stretch:normal', 'font-synthesis:weight style small-caps', 'font-optical-sizing:auto', 'font-kerning:auto', 'font-feature-settings:normal', 'font-variant:normal', 'font-size-adjust:none', 'paint-order:normal', '-webkit-text-fill-color:currentcolor', 'text-rendering:auto', '-webkit-font-smoothing:auto'];
      if (o.famDesc) {
        if (a.length) css += `${sel(base, '', xb)}{${wrap(a)}}\n`;
        const blk = [];
        if (fam) css += `${sel(base, o.famDesc, xb + FONT_TEXT)}{font-family:${fam}!important}\n`;
        if (act) blk.push(wrap(rs));
        if (blk.length) css += `${sel(base, o.famDesc, xb)}{${blk.join(';')}}\n`;
      } else {
        if (fam) css += `${sel(base, '*', xb + FONT_TEXT)}{font-family:${fam}!important}\n`;
        if (a.length) css += `${sel(base, LS, xb)}{${wrap(a)}}\n`;
      }
      /* 美化里让字体变细 / 变粗 / 发光的写法（描边、阴影、可变字重）一并清掉，再套用管理器自己的粗细设置 */
      if (act && !o.famDesc) css += `${sel(base, '*', xb)}{${wrap(rs)}}\n`;
      /* filter / transform 只在聊天范围内清掉（全局范围会误伤美化顶栏按钮等靠 transform 定位的元素） */
      if (act && !o.famDesc) {
        css += `${base} :where(${PT})${xb}${o.textBase ? `,${base}${xb}` : ''}{filter:none!important;-webkit-filter:none!important}\n`;
        css += `${base} :where(${IT})${xb}{transform:none!important}\n`;
        if (o.textBase) css += `${R} #chat .mes${xb},${R} #chat .mes_block${xb}{filter:none!important;-webkit-filter:none!important}\n`;
      }
      if (wd.length) css += `${sel(base, o.famDesc ? o.famDesc : LW, xb)}{${wrap(wd)}}\n`;
      if (!o.famDesc && !S.useThemeInitialStyles) {
        const pseudos = ['::first-letter', '::first-line'];
        if (fam) css += pse(base, xb + FONT_TEXT, wrap([`font-family:${fam}`]), pseudos);
        const pd = [];
        if (g.size != null) pd.push(`font-size:${g.size}px`);
        if (g.weight != null) pd.push(...weightDecls(g.weight));
        if (pd.length) css += pse(base, xb, wrap(pd), pseudos);
      }
      if (g.para != null) css += `${base} p${xb}{margin-top:0!important;margin-bottom:${g.para}px!important}\n`;
      return css;
    };
    let css = '';
    const G = EF.g;
    const GG = Object.assign({}, G.global);
    const GT = EF.eye ? Object.assign({}, G.text, eyeParams()) : G.text;
    const GM = mergeG(GG), CH = mergeG(GG, G.chat), TX = mergeG(GG, G.chat, GT);
    const own = g => !!g.family || g.sys || g.bold || g.thin || ['size', 'lineHeight', 'para', 'ls', 'weight'].some(k => g[k] != null);
    const ownS = g => own(g) || g.sbar;
    if (GG.size != null) css += `${R} body{--mainFontSize:${GG.size}px!important}\n`;
    { const gf = famN(GM); if (gf) css += `${R}{--mainFontFamily:${gf}!important}\n`; }
    css += grp(GM, `${R} body`, { famDesc: GF, sbar: G.global.sbar });
    { const ls = langStack(); if (ls && !resolveFamily(GM.family)) css += `${sel(`${R} body`, '*', X + FONT_TEXT + (G.global.sbar ? '' : NOSB))}{font-family:${ls},var(--mainFontFamily),system-ui,sans-serif!important}\n`; }
    css += grp(CH, `${R} #chat`, { sbar: G.chat.sbar });
    if (CH.size != null) css += `${R} #chat{--mainFontSize:${CH.size}px!important}\n`;
    const T = `${R} #chat .mes_text`;
    const uM = ownS(G.user) ? mergeG(GG, G.chat, GT, G.user) : TX, cM = ownS(G.char) ? mergeG(GG, G.chat, GT, G.char) : TX;
    FAMS = { global: famN(GM), chat: famN(CH), text: famN(TX), user: famN(uM), char: famN(cM) };
    VALS = { global: GM, chat: CH, text: TX, user: uM, char: cM };
    css += grp(TX, T, { sbar: G.text.sbar, textBase: true });
    if (TX.size != null) css += `${T}{--mainFontSize:${TX.size}px!important}\n`;
    if (ownS(G.user)) css += grp(uM, `${R} #chat .mes[is_user="true"] .mes_text`, { sbar: G.user.sbar, textBase: true });
    if (ownS(G.char)) css += grp(cM, `${R} #chat .mes:not([is_user="true"]) .mes_text`, { sbar: G.char.sbar, textBase: true });
    // Styling-only: let TT/ST own the message nodes and streaming lifecycle.
    const proseCSS = (base, primary, local) => {
      const indent = proseNumber('indentEm', local.indentEm) ?? proseNumber('indentEm', primary.indentEm);
      const inset = proseNumber('insetPx', local.insetPx) ?? proseNumber('insetPx', primary.insetPx);
      if (indent == null && inset == null) return '';
      const prose = 'p:not(:empty):not(:has(>br:only-child,>code:only-child))' + X + NOSB;
      const target = `${base} > ${prose}`;
      const rules = [];
      if (indent != null) rules.push(`text-indent:${indent}em`);
      if (inset != null) rules.push(`margin-inline:min(${inset}px,12%)`);
      return `${target}{${wrap(rules)}}\n`;
    };
    css += proseCSS(`${R} #chat .mes[is_user="true"] .mes_text`, G.text, G.user)
      + proseCSS(`${R} #chat .mes:not([is_user="true"]) .mes_text`, G.text, G.char);
    const sbs = (key, base) => {
      const g = G[key], d = [], root = `${base} :is(${styleStatus})`;
      if (g.sbSize != null) d.push(`font-size:${g.sbSize}px`);
      if (g.sbWeight != null) d.push(...weightDecls(g.sbWeight));
      let rules = d.length ? `${root}${X},${root} :where(*)${X}{${wrap(d)}}\n` : '';
      const family = withLang(resolveFamily(statusFontValue(g.sbFamily)));
      if (family) {
        STATUS_FAMS[key] = family;
        const text = X + FONT_TEXT;
        rules += `${root}${text},${root} :where(*)${text}{${wrap([`font-family:${family}`])}}\n`;
      }
      return rules;
    };
    css += sbs('global', `${R} body`) + sbs('chat', `${R} #chat`) + sbs('text', `${R} #chat .mes_text`) + sbs('user', `${R} #chat .mes[is_user="true"]`) + sbs('char', `${R} #chat .mes:not([is_user="true"])`);
    const C = A ? Object.fromEntries(CKEYS.map(k => [k, EF.colors[k] || `var(--tt-fm-follow-${k})`])) : EF.colors;
    const nsb = G.text.sbar ? '' : NOSB, xbT = X + nsb, x2T = X + ':not(code):not(pre)' + nsb;
    if (C.text) {
      const gt = gParse(C.text);
      if (gt.dir) css += `${T}${x2T},${T} :where(p,li,a)${x2T}{${wrap(gDecls(gt))}}\n`;
      else css += `${T}${x2T},${T} :where(p,span,li,div,a)${x2T}{color:${C.text}!important;-webkit-text-fill-color:currentcolor!important;text-shadow:none!important}\n`;
    }
    for (const k of CKEYS) {
      if (k === 'text') continue;
      const c = C[k], x = EF.cx[k], fam = withLang(resolveFamily(x.family));
      const d = [];
      const gc = gParse(c), c0 = gc.dir ? gc.c1 : c;
      if (c && !gc.dir) d.push('-webkit-text-fill-color:currentcolor', 'text-shadow:none');
      if (c) d.push('filter:none', '-webkit-filter:none');
      if (c) { d.push(`color:${c0}`); if (k === 'u' || k === 'del') d.push(`text-decoration-color:${c0}`); }
      if (fam) d.push(`font-family:${fam}`);
      if (x.size != null) d.push(`font-size:${x.size}px`);
      if (x.weight != null) d.push(...weightDecls(x.weight));
      d.push(...boostDecls(x, thinC));
      const gt = gc.dir ? { img: gBuild(gc.dir, gc.c1, gc.c2), c1: gc.c1 } : null;
      d.push(...fxDecls(k, EF.fx[k], gt));
      if (gt) {
        d.push('color:transparent');
        if (!EF.fx[k].lineColor) { d.push(`text-decoration-color:${gc.c1}`); if (/box/.test(EF.fx[k].line || '')) d.push(`border-color:${gc.c1}`); }
      }
      if (!d.length) continue;
      const sels = CEL[k].map(e => `${T}:not(#fm-special) ${e}${xbT}`);
      if (k === 'blockquote') sels.push(`${T}:not(#fm-special) blockquote :where(p,span,li)${X}${nsb}`);
      if (k === 'code' && fam) sels.push(`${T}:not(#fm-special) :is(pre,code,kbd,samp) ${xbT}`);
      css += `${sels.join(',')}{${wrap(d)}}\n`;
    }
    const rp = (S.resetProps || '').split(/[,\s]+/).filter(x => /^-?[a-z][a-z-]*$/.test(x));
    if (rp.length) css += `${T}${xbT},${T} :where(*)${xbT}{${rp.map(p => p + ':unset!important').join(';')}}\n`;
    return css;
  }

  doc.documentElement.setAttribute('data-fm', '1');
  const styleEl = doc.createElement('style'); styleEl.id = 'fm-style'; doc.head.appendChild(styleEl);
  /* 第二份样式放进最先声明的 @layer：带 !important 的声明里，先声明的层级压过其它所有样式表（包括美化里的 @layer） */
  const langEl = doc.createElement('style'); langEl.id = 'fm-lang-style'; doc.head.appendChild(langEl);
  const topEl = doc.createElement('style'); topEl.id = 'fm-style-top'; topEl.textContent = '@layer fmtop;';
  doc.head.insertBefore(topEl, doc.head.firstChild);
  const prosePaletteEl = doc.createElement('style'); prosePaletteEl.id = 'fm-prose-palette'; doc.head.appendChild(prosePaletteEl);
  let hasProsePalette = false;
  function syncProsePalette(colors) {
    hasProsePalette = Boolean(colors);
    const css = colors ? `:root{${CKEYS.map(k => `--tt-fm-follow-${k}:${colors[k]}`).join(';')}}` : '';
    if (prosePaletteEl.textContent !== css) prosePaletteEl.textContent = css;
  }
  let sbDirty = true;
  const statusPending = new Set(), surfaceContext = new Set();
  const statusToReview = new Set();
  let lastFrameFaces, lastLangCss;
  const LAYER_OK = (() => { try { return typeof P.CSSLayerBlockRule !== 'undefined'; } catch (e) { return false; } })();
  let lastTop = null, surfaceStylesActive = false;
  function apply() {
    if (stopped) return;
    syncPluginProtection();
    const cssAll = buildCSS();
    watchHostPalette();
    surfaceStylesActive = cssAll.length > 0;
    prepareStatusBlocks(surfaceStylesActive && cssAll.includes(blockMarker));
    try { ensureUsed(); } catch (x) {}
    try { ensureLang(); } catch (x) {}
    const top = '@layer fmtop;' + (cssAll ? `@layer fmtop{${cssAll}}` : '');
    if (top !== lastTop) {
      lastTop = top; sbDirty = true;
      /* 支持 @layer 时，只保留最高优先级的这一份（另一份重复的样式会让整页多做一遍样式计算） */
      const plain = LAYER_OK ? '' : cssAll;
      if (styleEl.textContent !== plain) styleEl.textContent = plain;
      topEl.textContent = top;
    }
    invalidateFrameFonts();
    schedulePreviewRelease();
    scanInline = true;
    inSoon();
    recordDisplayDiag('settings');
  }
  let applyT = 0;
  const applySoon = () => { clearTimeout(applyT); applyT = later(() => { applyT = 0; apply(); }, 320); };

  /* ========== 强制覆盖：行内 !important 字体 + 同源 iframe 里的字体 ========== */
  const chainOf = el => {
    const mt = el.closest && el.closest('.mes_text');
    if (mt) { const m = mt.closest('.mes'); return [(m && m.getAttribute('is_user') === 'true') ? 'user' : 'char', 'text', 'chat', 'global']; }
    if (el.closest && el.closest('#chat')) return ['chat', 'global'];
    return ['global'];
  };
  const isSb = el => { try { return !!(el.closest && el.closest(SBS)); } catch (x) { return false; } };
  const valsFor = (el, target = el) => {
    const ch = chainOf(el), g0 = (EF || S).g;
    let key = ch[0], sbv = null;
    if (isSb(el)) {
      key = ch.find(k => g0[k].sbar);
      const ks = ch.find(k => g0[k].sbSize != null), kw = ch.find(k => g0[k].sbWeight != null);
      const sf = statusFamilyFor(ch);
      if (!key && !ks && !kw && !sf) return null;
      sbv = {}; if (ks) sbv['font-size'] = g0[ks].sbSize + 'px'; if (kw) sbv['font-weight'] = String(g0[kw].sbWeight);
      if (sf && !target.closest(CODE)) sbv['font-family'] = sf;
    }
    const v = {};
    if (key) {
      const g = VALS[key], fam = FAMS[key] || (langStack() ? `${langStack()},system-ui,sans-serif` : '');
      if (!g) return sbv;
      const semantic = ch.includes('text') && (!isSb(el) || g0.text.sbar) &&
        Object.keys(CEL).reverse().find(k => target.closest(CEL[k].join(',')));
      const cx = semantic && (EF || S).cx[semantic];
      const special = cx && withLang(resolveFamily(cx.family));
      if (special || (fam && !target.closest(CODE))) v['font-family'] = special || fam;
      const keep = target.matches('em,i,b,strong,q,blockquote,u,del,s,strike,code,pre,h1,h2,h3,h4,h5,h6,sub,sup,small');
      if (!keep) {
        if (g.size != null) v['font-size'] = g.size + 'px';
        if (g.weight != null) v['font-weight'] = String(g.weight);
        if (g.lineHeight != null) v['line-height'] = String(g.lineHeight);
        if (g.ls != null) v['letter-spacing'] = g.ls + 'px';
      }
      if (cx?.size != null) v['font-size'] = cx.size + 'px';
      if (cx?.weight != null) v['font-weight'] = String(cx.weight);
    }
    return sbv ? Object.assign(v, sbv) : v;
  };
  const OVP = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing'];

  /* 行内 important 具有更高优先级，只在需要时修改并记录原值。 */
  function patchInline(scope, node, want) {
    if (!node.style) return;
    const saved = scope.inline.get(node) || new Map();
    for (const prop of OVP) {
      const value = node.style.getPropertyValue(prop);
      const priority = node.style.getPropertyPriority(prop);
      let entry = saved.get(prop);
      if (entry && (entry.applied !== value || priority !== 'important')) {
        saved.delete(prop);
        entry = null;
      }
      const next = prop === 'font-size' && node.hasAttribute('data-fm-tp') ? '' : want?.[prop];
      if (!next) {
        if (entry) {
          if (deferStreamWrites(node)) return;
          node.style.setProperty(prop, entry.value, entry.priority);
          recordStreamFontWrite(node, 'inline');
          saved.delete(prop);
        }
      } else if (priority === 'important' && entry?.wanted !== next && (entry || value !== next)) {
        if (deferStreamWrites(node)) return;
        node.style.setProperty(prop, next, 'important');
        recordStreamFontWrite(node, 'inline');
        saved.set(prop, { value: entry ? entry.value : value, priority, wanted: next, applied: node.style.getPropertyValue(prop) });
      }
    }
    if (saved.size) scope.inline.set(node, saved);
    else scope.inline.delete(node);
  }
  const fileSources = new Map();
  function releaseFontUrl(id) {
    const source = fileSources.get(id);
    if (!source) return;
    fileSources.delete(id);
    source.then(url => { if (url) P.URL.revokeObjectURL(url); });
  }
  async function fontCssFor(e) {
    let url;
    if (e.kind === 'url') {
      try { url = new URL(e.url, doc.baseURI).href; } catch { return ''; }
    } else if (e.kind === 'file') {
      if (!fileSources.has(e.id)) fileSources.set(e.id, (async () => {
        const data = await readFontFile(e.id);
        return data ? P.URL.createObjectURL(data instanceof P.Blob ? data : new P.Blob([data])) : '';
      })().catch(() => ''));
      const source = fileSources.get(e.id);
      url = await source;
      if (fileSources.get(e.id) !== source) return '';
    } else {
      return FACE.get(e.id) || '';
    }
    return url ? `@font-face{font-family:${JSON.stringify(e.family)};src:url(${JSON.stringify(url)})}` : '';
  }

  let fontRevision = 0, frameFaces = '', frameFontsDirty = false, stopped = false;
  const frameFontScopes = new Set();
  function invalidateFrameFonts() {
    frameFontsDirty = true;
    fontRevision++;
  }
  function setFrameFontFamilies(scope, families) {
    if ((scope.frameFontFamilies || '') === families) return;
    scope.frameFontFamilies = families;
    if (families) frameFontScopes.add(scope);
    else frameFontScopes.delete(scope);
    invalidateFrameFonts();
  }
  async function refreshFrameFonts() {
    if (!frameFontsDirty) return;
    frameFontsDirty = false;
    if (!frameFontScopes.size) {
      frameFaces = '';
      return;
    }
    const revision = fontRevision;
    const families = [...frameFontScopes].map(scope => scope.frameFontFamilies).join(',');
    const entries = [...S.fonts, ...BI.values()].filter(e => famOf(e).some(n => families.includes(`"${n}"`)));
    const css = (await Promise.all(entries.map(fontCssFor))).join('\n');
    if (stopped || revision !== fontRevision || css === frameFaces) return;
    frameFaces = css;
    inSoon();
  }

  /* 主文档与每个可访问的样式作用域各观察自己的节点。 */
  const scopes = new Map(), frames = new Map();
  const INLINE = '[style*="!"]:is([style*="font" i],[style*="line-height" i],[style*="letter-spacing" i])';
  const isDocument = root => root.nodeType === 9;
  const excluded = node => !!node.closest(excludedAncestors) || node.matches(PARTS);
  const ownIds = new Set(OWN.split(',').map(selector => selector.slice(1)));
  const markedBlocks = new Set();
  const blockMarker = 'data-fm-with-p';
  let markingBlocks = false;
  const deferredStreamBodies = new Set();
  const streamWritesObserver = new P.MutationObserver(() => {
    if (doc.body.dataset.generating === 'true') return;
    streamWritesObserver.disconnect();
    for (const body of deferredStreamBodies) {
      if (!body.isConnected || body.getRootNode() !== doc || !scopes.has(doc)) continue;
      if (markingBlocks) markAddedBlocks(body);
      else body.querySelectorAll(`[${blockMarker}]`).forEach(unmarkBlock);
      scopes.get(doc).pending.add(body);
      queueStatusCheck(body);
      reviewLocksWithin(body);
      if (scopes.size > 1) surfaceContext.add(body);
    }
    deferredStreamBodies.clear();
    inSoon();
  });
  function deferStreamWrites(node) {
    if (stopped || !surfaceStylesActive || doc.body.dataset.generating !== 'true') return false;
    const body = node.closest(STREAM_TEXT);
    if (!body) return false;
    if (!deferredStreamBodies.size) {
      streamWritesObserver.observe(doc.body, { attributes: true, attributeFilter: ['data-generating'] });
    }
    deferredStreamBodies.add(body);
    return true;
  }
  function unmarkBlock(block) {
    if (block.hasAttribute(blockMarker)) {
      if (deferStreamWrites(block)) return;
      block.removeAttribute(blockMarker);
      recordStreamFontWrite(block, 'marker');
    }
    markedBlocks.delete(block);
  }
  function syncBlock(block) {
    if (block.parentElement?.classList.contains('mes_text') && block.matches(SB_BLOCK) && block.getRootNode() === doc) {
      if (deferStreamWrites(block)) return;
      for (let child = block.firstElementChild; child; child = child.nextElementSibling) {
        if (child.localName !== 'p') continue;
        if (!block.hasAttribute(blockMarker)) {
          block.setAttribute(blockMarker, '');
          recordStreamFontWrite(block, 'marker');
        }
        markedBlocks.add(block);
        return;
      }
    }
    unmarkBlock(block);
  }
  function syncMessageBlocks(message) {
    for (let child = message.firstElementChild; child; child = child.nextElementSibling) syncBlock(child);
  }
  function markAddedBlocks(node) {
    if (node.nodeType === 1) {
      if (node.parentElement?.classList.contains('mes_text') || node.hasAttribute(blockMarker)) syncBlock(node);
      if (node.classList.contains('mes_text')) syncMessageBlocks(node);
    }
    if (node.firstElementChild) node.querySelectorAll(`.mes_text,[${blockMarker}]`).forEach(el => {
      if (el.hasAttribute(blockMarker)) syncBlock(el);
      if (el.classList.contains('mes_text')) syncMessageBlocks(el);
    });
  }
  function clearBlockMarkers() {
    for (const block of markedBlocks) unmarkBlock(block);
    markingBlocks = false;
  }
  function prepareStatusBlocks(needed) {
    const active = HAS && needed;
    if (markingBlocks === active) return;
    if (!active) { clearBlockMarkers(); return; }
    markingBlocks = true;
    markAddedBlocks(doc);
    if (scopes.has(doc)) observeScope(scopes.get(doc));
    else addScope(doc, null, null);
  }
  const iconClass = /(?:^|[\t\n\f\r ])(?:fa[srbldtk]?|material-icons(?:-outlined|-round|-sharp|-two-tone)?|codicon|bi|iconfont|mdi|cm-foldGutter)(?=$|[\t\n\f\r ])/;
  // Only classes/IDs referenced by the JS font rules can change a subtree's context.
  const classContext = value => Number(iconClass.test(value) || /(?:^| )(?:fa-|material-symbols-)/.test(value))
    | (/(?:^|\s)mes(?=$|\s)/.test(value) ? 2 : 0)
    | (/(?:^|\s)mes_text(?=$|\s)/.test(value) ? 4 : 0)
    | (/(?:^|\s)TH-render(?=$|\s)/.test(value) ? 8 : 0)
    | (/status|状态/i.test(value) ? 16 : 0)
    | (pluginClasses.size && value.split(/\s+/).some(name => pluginClasses.has(name)) ? 32 : 0);
  const idContext = value => (value === 'chat' ? 1 : 0) | (ownIds.has(value) ? 2 : 0) | (pluginIds.has(value) ? 16 : 0)
    | (/status|状态/i.test(value) ? 4 : 0) | (value === 'top-bar' || value === 'top-settings-holder' ? 8 : 0);
  let scopeTreeChanged = false;
  function queueStatusCheck(node, inspectSubtree = false) {
    if (!node || !S.enabled) return;
    if (SBS !== SBAR) { statusPending.add(doc); return; }
    if (EF?.g.global.sbar) return;
    if (node.closest('.mes_text,#chat') || (inspectSubtree && node.querySelector('.mes_text,#chat'))) statusPending.add(node);
  }
  function reviewLocksWithin(node) {
    if (!statusLocks.size) return;
    if (statusLocks.has(node)) statusToReview.add(node);
    if (node.firstElementChild) node.querySelectorAll('[data-fm-sb]').forEach(el => statusToReview.add(el));
  }
  const frameDocument = frame => {
    if (frame.hasAttribute('sandbox') && !frame.sandbox.contains('allow-same-origin')) return null;
    try { return frame.contentDocument; } catch { return null; }
  };
  const watchedAttributes = ['style', 'class', 'id', 'is_user', 'data-statusbar', 'sandbox', 'data-fm-preserve-font', 'data-qqj-inline-host', 'data-sp-inline-host'];
  function observeScope(scope) {
    scope.customStatus = scope.root === doc && SBS !== SBAR;
    const options = { childList: true, subtree: true, attributes: true, attributeOldValue: true };
    if (scope.customStatus) options.characterData = true;
    else options.attributeFilter = scope.root === doc && markingBlocks ? [...watchedAttributes, blockMarker] : watchedAttributes;
    scope.observer.observe(scope.root, options);
  }
  function addScope(root, parent, host) {
    if (scopes.has(root)) return;
    const scope = { root, parent, host, anchor: parent?.anchor || host, inline: new Map(), pending: new Set([root]), candidates: new Set(), style: null, newScope: true };
    scope.observer = new P.MutationObserver(records => {
      for (const m of records) {
        const element = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (m.type === 'attributes') {
          if (m.attributeName === blockMarker) {
            // morphdom removes attributes missing on the incoming copy of an otherwise retained node.
            if (markingBlocks && element.hasAttribute(blockMarker) !== markedBlocks.has(element)) syncBlock(element);
            continue;
          }
          if (root === doc && markingBlocks && m.attributeName === 'class' &&
              /(?:^|\s)mes_text(?=$|\s)/.test(m.oldValue || '') !== element.classList.contains('mes_text')) syncMessageBlocks(element);
          if (scope.customStatus) {
            // A user selector may depend on an attribute of a sibling or a distant ancestor.
            if (m.attributeName === 'data-fm-sb' || m.attributeName === 'data-fm-tp') continue;
            if (element.closest(`${OWN},[data-fm-surface]`) && m.attributeName !== 'id') continue;
            queueStatusCheck(element);
            if (!watchedAttributes.includes(m.attributeName)) continue;
          }
          if (m.attributeName === 'class' || m.attributeName === 'id') {
            const context = m.attributeName === 'class' ? classContext : idContext;
            if (context(m.oldValue || '') === context(element.getAttribute(m.attributeName) || '')) continue;
          }
          if (!scope.customStatus && element.closest(`${OWN},[data-fm-surface]`) && m.attributeName !== 'id') continue;
          if (m.attributeName === 'style') {
            if (element.matches(INLINE) || scope.inline.has(element)) scope.candidates.add(element);
          } else {
            scope.pending.add(element);
            scopeTreeChanged = true;
            if (root === doc) {
              queueStatusCheck(element, true);
              reviewLocksWithin(element);
              surfaceContext.add(element);
            }
          }
        } else {
          // Text replacements from streamed tokens cannot introduce a style, iframe or ShadowRoot.
          if (!scope.customStatus && m.addedNodes.length <= 1 && m.removedNodes.length <= 1 && m.addedNodes[0]?.nodeType !== 1 && m.removedNodes[0]?.nodeType !== 1) continue;
          if (element?.closest(`${OWN},[data-fm-surface]`)) continue;
          const deferred = root === doc && element && deferStreamWrites(element);
          let paragraphChanged = false;
          if (!deferred) {
            if (scope.customStatus) queueStatusCheck(element || root);
            for (const node of m.addedNodes) {
              if (node.nodeType !== 1 || node.matches('[data-fm-surface]')) continue;
              scope.pending.add(node);
              if (root === doc) {
                if (markingBlocks && node.getRootNode() === doc) markAddedBlocks(node);
                queueStatusCheck(node, true);
                if (node.localName === 'p') paragraphChanged = true;
                if (scopes.size > 1) surfaceContext.add(node);
              }
            }
          }
          for (const node of m.removedNodes) {
            if (node.nodeType !== 1 || node.matches('[data-fm-surface]')) continue;
            if (scope.inline.has(node)) scope.candidates.add(node);
            if (scope.inline.size && node.firstElementChild) node.querySelectorAll(INLINE).forEach(el => {
              if (scope.inline.has(el)) scope.candidates.add(el);
            });
            if (scopes.size > 1 || frames.size) scopeTreeChanged = true;
            if (root === doc) {
              if (markedBlocks.size && node.getRootNode() !== doc) {
                unmarkBlock(node);
                if (node.firstElementChild) node.querySelectorAll('[data-fm-with-p]').forEach(unmarkBlock);
              }
              reviewLocksWithin(node);
              if (node.localName === 'p') paragraphChanged = true;
            }
          }
          if (!deferred && paragraphChanged && element?.parentElement?.matches('.mes_text')) {
            // The direct block becomes/leaves a status bar when its first/last <p> changes.
            if (markingBlocks) syncBlock(element);
            queueStatusCheck(element);
            reviewLocksWithin(element);
            scope.pending.add(element);
            if (scopes.size > 1) surfaceContext.add(element);
          }
        }
      }
      if (scopeTreeChanged || scope.pending.size || scope.candidates.size || statusPending.size || statusToReview.size) inSoon();
    });
    observeScope(scope);
    if (isDocument(root) && root.defaultView) {
      const proto = root.defaultView.Element.prototype;
      const original = proto.attachShadow;
      if (original) {
        const attachShadow = function (options) {
          const shadow = original.call(this, options);
          const owner = scopes.get(this.getRootNode());
          if (owner && shadow.mode === 'open') { owner.pending.add(this); inSoon(); }
          return shadow;
        };
        proto.attachShadow = attachShadow;
        scope.unhook = () => { if (proto.attachShadow === attachShadow) proto.attachShadow = original; };
      }
    }
    scopes.set(root, scope);
  }
  function removeScope(scope) {
    scope.observer.disconnect();
    scope.unhook?.();
    scope.style?.remove();
    for (const node of scope.inline.keys()) patchInline(scope, node, null);
    setFrameFontFamilies(scope, '');
    scopes.delete(scope.root);
  }
  function visitElement(scope, node) {
    const shadow = node.shadowRoot;
    if (!shadow && node.localName !== 'iframe') return;
    if (node.closest(OWN) || inPluginPanel(node)) return;
    if (shadow && !excluded(node)) addScope(shadow, scope, node);
    if (node.localName !== 'iframe') return;
    if (!frames.has(node)) {
      const load = () => { scopeTreeChanged = true; scope.pending.add(node); inSoon(); };
      node.addEventListener('load', load);
      frames.set(node, { scope, load });
    }
    const child = frameDocument(node);
    if (child?.documentElement && child.head && !excluded(node)) addScope(child, scope, node);
  }
  function updateScopeStyle(scope) {
    if (!scope.parent) return;
    const { root, anchor } = scope;
    const values = S.enabled ? valsFor(anchor) || {} : {};
    const where = `*${HI}${X}`;
    const props = Object.entries(values).filter(([p]) => p !== 'font-family').map(([p, v]) => `${p}:${v}!important`).join(';');
    const fam = values['font-family'];
    const child = isDocument(root);
    let css = props ? `${where}{${props}}` : '';
    let families = fam || '';
    if (fam) css += `${where}${FONT_TEXT}{font-family:${fam}!important}`;
    const chain = chainOf(anchor);
    const status = isSb(anchor);
    if (S.enabled && chain.includes('text') && (!status || (EF.g.text.sbar && !statusFamilyFor(chain)))) {
      for (const [group, tags] of Object.entries(CEL)) {
        const custom = withLang(resolveFamily(EF.cx[group].family));
        if (custom) {
          css += `${where}:is(${tags.join(',')},:is(${tags.join(',')}) *){font-family:${custom}!important}`;
          families += ',' + custom;
        }
      }
    }
    if (child) setFrameFontFamilies(scope, families);
    if (!css) { scope.style?.remove(); scope.style = null; return; }
    const faceCss = child && families ? frameFaces + LANGCSS + NUMFACE : '';
    const container = child ? root.head : root;
    if (!container) return;
    if (!scope.style) {
      scope.style = (child ? root : root.ownerDocument).createElement('style');
      scope.style.dataset.fmSurface = '';
    }
    if (scope.style.parentNode !== container) container.insertBefore(scope.style, container.firstChild);
    const next = faceCss + (LAYER_OK ? `@layer fmtop{${css}}` : css);
    if (scope.style.textContent !== next) scope.style.textContent = next;
  }
  let scanInline = true;
  function clearSurfaces() {
    streamWritesObserver.disconnect();
    deferredStreamBodies.clear();
    clearBlockMarkers();
    for (const scope of scopes.values()) removeScope(scope);
    for (const [frame, { load }] of frames) frame.removeEventListener('load', load);
    frames.clear();
  }
  function belowPendingRoot(roots, node) {
    for (let parent = node.parentNode; parent; parent = parent.parentNode) {
      if (roots.has(parent)) return true;
    }
    return false;
  }
  function updateSurfaces() {
    if (!surfaceStylesActive) clearSurfaces();
    else if (!scopes.has(doc)) addScope(doc, null, null);
    const fontRulesChanged = frameFaces !== lastFrameFaces || LANGCSS !== lastLangCss;
    lastFrameFaces = frameFaces;
    lastLangCss = LANGCSS;
    const changedAnchors = [...surfaceContext];
    const allContextsChanged = statusPending.has(doc);
    if (scopeTreeChanged) {
      for (const scope of scopes.values()) {
        const { root, parent, host } = scope;
        if (!parent) continue;
        const checkHost = parent.pending.has(host) || (parent.pending.size && belowPendingRoot(parent.pending, host));
        if (!scopes.has(parent.root) || !host.isConnected || host.getRootNode() !== parent.root ||
          (checkHost && (excluded(host) || (isDocument(root) && frameDocument(host) !== root)))) removeScope(scope);
      }
      for (const [frame, entry] of frames) {
        if (frame.isConnected && frame.getRootNode() === entry.scope.root && scopes.has(entry.scope.root) && !inPluginPanel(frame)) continue;
        frame.removeEventListener('load', entry.load);
        frames.delete(frame);
      }
      scopeTreeChanged = false;
    }
    // Restore the old scope before a node moved between roots can be adopted by the new one.
    for (const scope of scopes.values()) {
      for (const node of scope.candidates) {
        if (!node.isConnected || node.getRootNode() !== scope.root) {
          patchInline(scope, node, null);
          scope.candidates.delete(node);
        }
      }
    }
    for (const scope of scopes.values()) {
      const { root, anchor } = scope;
      if (root === doc && scope.customStatus !== (SBS !== SBAR)) observeScope(scope);
      const contextChanged = anchor && (allContextsChanged || changedAnchors.some(node => node.contains(anchor)));
      const reapplyInline = scanInline || contextChanged || (root === doc && allContextsChanged);
      const candidates = scope.candidates;
      if (reapplyInline) for (const node of scope.inline.keys()) candidates.add(node);
      if (reapplyInline && S.enabled && !scope.pending.has(root)) root.querySelectorAll(INLINE).forEach(node => candidates.add(node));
      for (const pending of scope.pending) {
        if (pending !== root && (!pending.isConnected || pending.getRootNode() !== root || (scope.pending.size > 1 && belowPendingRoot(scope.pending, pending)))) continue;
        const inspect = node => {
          visitElement(scope, node);
          if (node.hasAttribute('style') && node.matches(INLINE)) candidates.add(node);
        };
        if (pending.nodeType === 1) inspect(pending);
        if (pending.firstElementChild) pending.querySelectorAll('*').forEach(inspect);
      }
      scope.pending.clear();
      if (scope.newScope || reapplyInline || fontRulesChanged) updateScopeStyle(scope);
      scope.newScope = false;
      for (const node of candidates) {
        const want = S.enabled && node.isConnected && node.getRootNode() === root && !excluded(node) ? valsFor(scope.anchor || node, node) : null;
        patchInline(scope, node, want);
      }
      candidates.clear();
    }
    scanInline = false;
    surfaceContext.clear();
    statusPending.clear();
    statusToReview.clear();
    refreshFrameFonts();
  }
  let inT = 0;

  const statusLocks = new Map(), topLocks = new Map();
  function lockStyle(locks, node, prop, value, priority = '') {
    if (!locks.has(node)) locks.set(node, new Map());
    const original = [node.style.getPropertyValue(prop), node.style.getPropertyPriority(prop)];
    node.style.setProperty(prop, value, priority);
    locks.get(node).set(prop, { original, applied: node.style.getPropertyValue(prop), priority });
  }
  function releaseStyleLocks(locks, node, marker) {
    if (marker === 'data-fm-sb' && (node.hasAttribute(marker) || locks.get(node)?.size)) recordStreamFontWrite(node, 'statusLock');
    for (const [prop, { original, applied, priority }] of locks.get(node) || []) {
      if (node.style.getPropertyValue(prop) === applied && node.style.getPropertyPriority(prop) === priority) {
        node.style.setProperty(prop, ...original);
      }
    }
    locks.delete(node);
    node.removeAttribute(marker);
  }
  function clearLocks(locks, marker) {
    for (const node of locks.keys()) releaseStyleLocks(locks, node, marker);
    doc.querySelectorAll(`[${marker}]`).forEach(node => node.removeAttribute(marker));
  }
  /* 状态栏不同步时：状态栏会从上层元素继承管理器的字体，所以把它「本来的字体」固定到它自己身上 */
  function sbFix() {
    const allStatuses = sbDirty || statusPending.has(doc);
    if (sbDirty) { clearLocks(statusLocks, 'data-fm-sb'); sbDirty = false; }
    for (const node of allStatuses ? statusLocks.keys() : statusToReview) {
      if ((!node.isConnected || inPluginPanel(node) || !node.matches(SBS) || node.parentElement?.closest(SBS) || chainOf(node).some(key => EF.g[key].sbar))
          && !deferStreamWrites(node)) releaseStyleLocks(statusLocks, node, 'data-fm-sb');
    }
    if (stopped || !S.enabled || !EF || EF.g.global.sbar || (!allStatuses && !statusPending.size)) return;
    if (!Object.entries(VALS).some(([key, value]) => FAMS[key] || value.size != null || value.weight != null || value.lineHeight != null || value.ls != null) && !langStack()) return;
    const roots = new Set();
    for (const target of allStatuses ? [doc] : statusPending) {
      if (target !== doc && (!target.isConnected || (statusPending.size > 1 && belowPendingRoot(statusPending, target)))) continue;
      if (target !== doc && target.matches(SBS)) roots.add(target);
      if (target.firstElementChild) target.querySelectorAll(SBS).forEach(node => roots.add(node));
    }
    const todo = [];
    for (const e of roots) {
      if (e.tagName === 'IFRAME' || e.hasAttribute('data-fm-sb') || e.parentElement?.closest(SBS) || e.closest('#fm-panel') || inPluginPanel(e)) continue;
      const ch = chainOf(e), key = ch[0], g = VALS[key];
      if (!g || ch.some(k => EF.g[k].sbar)) continue;
      const props = [];
      if (FAMS[key] || langStack()) props.push('font-family', '--mainFontFamily');
      if (g.size != null) props.push('font-size', '--mainFontSize');
      if (g.weight != null) props.push('font-weight');
      if (g.lineHeight != null) props.push('line-height');
      if (g.ls != null) props.push('letter-spacing');
      if (!props.length || deferStreamWrites(e)) continue;
      todo.push([e, props]);
    }
    if (!todo.length) return;
    const vals = [];
    styleEl.disabled = true; topEl.disabled = true;
    try { for (const [e, props] of todo) { const cs = P.getComputedStyle(e); vals.push(props.map(p => cs.getPropertyValue(p))); } }
    finally { styleEl.disabled = false; topEl.disabled = false; }
    todo.forEach(([node, props], i) => {
      if (!statusLocks.has(node)) statusLocks.set(node, new Map());
      props.forEach((prop, j) => {
        if (!node.style.getPropertyValue(prop) && vals[i][j]) lockStyle(statusLocks, node, prop, vals[i][j]);
      });
      node.setAttribute('data-fm-sb', '1');
      recordStreamFontWrite(node, 'statusLock');
    });
  }

  /* ========== 顶栏锁定：全局字号只管内容，不改顶栏（美化顶栏的按钮常按字号换算位置，字号一变就会错位） ========== */
  const TP_PROPS = ['font-size', '--mainFontSize'];
  let tpSig = '', tpT = 0;
  const tpClear = () => clearLocks(topLocks, 'data-fm-tp');
  function topFix(again) {
    const holder = doc.getElementById('top-settings-holder'), bar = doc.getElementById('top-bar');
    for (const node of topLocks.keys()) {
      if (!node.isConnected || inPluginPanel(node)) releaseStyleLocks(topLocks, node, 'data-fm-tp');
    }
    if (!holder && !bar) return;
    const want = !!(S.enabled && EF && EF.g && EF.g.global && EF.g.global.size != null);
    if (!want) { if (tpSig) { tpClear(); tpSig = ''; } return; }
    const sig = (lastTop || '') + '|' + curTheme();
    const missing = holder ? !holder.hasAttribute('data-fm-tp') : !bar.hasAttribute('data-fm-tp');
    if (sig === tpSig && !missing) return;
    const changed = sig !== tpSig;
    tpSig = sig;
    tpClear();
    const read = el => { const cs = P.getComputedStyle(el); return [cs.getPropertyValue('font-size'), cs.getPropertyValue('--mainFontSize').trim()]; };
    const panels = holder ? [...holder.querySelectorAll('.drawer-content')].filter(el => !inPluginPanel(el)) : [];
    const targets = [...doc.querySelectorAll('#top-bar,#top-settings-holder,#top-settings-holder .drawer,#top-settings-holder .drawer-toggle,#top-settings-holder .drawer-icon')].filter(el => !inPluginPanel(el));
    const pv = panels.map(read);
    let tv = [];
    styleEl.disabled = true; topEl.disabled = true;
    try { tv = targets.map(read); } finally { styleEl.disabled = false; topEl.disabled = false; }
    const put = (el, values) => {
      TP_PROPS.forEach((prop, i) => { if (values[i]) lockStyle(topLocks, el, prop, values[i], 'important'); });
      el.setAttribute('data-fm-tp', '1');
    };
    targets.forEach((el, i) => put(el, tv[i]));
    panels.forEach((el, i) => put(el, pv[i]));
    if (changed && !again) { clearTimeout(tpT); tpT = later(() => { tpSig = ''; try { topFix(true); } catch (x) {} }, 1200); }
  }
  const inSoon = () => {
    if (inT || stopped) return;
    inT = later(() => {
      inT = 0;
      sbFix();
      topFix();
      updateSurfaces();
    }, 50);
  };

  /* ========== 界面样式（无阴影 / 无模糊） ========== */
  const ui = doc.createElement('style'); ui.id = 'fm-ui-style';
  const UICSS = `
  #fm-btn{appearance:none;-webkit-appearance:none;padding:0;border:0;background:none;position:fixed;left:0;top:0;z-index:99998;width:var(--bs,44px);height:var(--bs,44px);display:none;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none;color:var(--bfg,#18181b);opacity:var(--bop,1);-webkit-tap-highlight-color:transparent}
  #fm-btn svg{position:relative;width:var(--bis,50%);height:var(--bis,50%);display:block;pointer-events:none;color:var(--bic,var(--bfg,#18181b))}
  #fm-btn svg.bgs{position:absolute;left:0;top:0;width:100%;height:100%}
  #fm-btn .bgs *{fill:var(--bbg,#fff);stroke:var(--bring,#e4e4e7);stroke-width:1px;stroke-linejoin:round;vector-effect:non-scaling-stroke}
  #fm-btn.nb .bgs *{stroke:none}
  #fm-btn i{position:absolute;right:-1px;top:-1px;width:5px;height:5px;border-radius:50%;background:var(--boff,#c4c4cb);border:1px solid var(--bdb,var(--bbg,#fff));box-sizing:content-box}
  #fm-btn.ndb i{border:0}
  #fm-btn.on i{background:var(--bon,#18181b)}
  #fm-panel{position:fixed;left:0;top:0;z-index:99999;display:none;flex-direction:column;width:330px;max-width:calc(100vw - 8px);background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:18px;overflow:hidden;font-family:var(--pff,system-ui,-apple-system,sans-serif)!important;font-size:var(--fs,13px)!important;line-height:1.45!important;letter-spacing:normal!important;font-weight:400!important;text-align:left;font-style:normal!important;text-rendering:optimizeLegibility;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;filter:none;opacity:1;-webkit-text-stroke:0!important}
  #fm-panel.fm-dragging{will-change:transform}
  #fm-panel,#fm-panel *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;text-shadow:none!important;-webkit-text-stroke:0!important}
  #fm-panel [hidden]{display:none!important}
  #fm-panel svg{width:1.2em;height:1.2em;display:block;flex-shrink:0;pointer-events:none}
  #fm-panel input,#fm-panel button,#fm-panel textarea,#fm-panel select{font:inherit;color:inherit;margin:0;letter-spacing:inherit}
  #fm-panel button{cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:.55em .9em;line-height:1.2;-webkit-appearance:none;appearance:none}
  #fm-panel input[type=text],#fm-panel input[type=number],#fm-panel textarea,#fm-panel select{width:100%;padding:.6em .75em;border:1px solid var(--line);border-radius:10px;background:var(--fld);color:var(--fg);outline:none;-webkit-appearance:none;appearance:none;-webkit-user-select:text;user-select:text}
  #fm-panel select,#fm-panel select:hover,#fm-panel select:focus,#fm-panel select:active{background-color:var(--selbg,var(--fld))!important;border-color:var(--selln,var(--line))!important;border-radius:14px!important;color:var(--fg)!important;-webkit-text-fill-color:var(--fg)!important;color-scheme:normal}
  #fm-panel select option{background:var(--card);color:var(--fg)}
  #fm-panel select{-webkit-user-select:none;user-select:none;padding-right:1.8em;background-image:linear-gradient(45deg,transparent 50%,var(--sub) 50%),linear-gradient(135deg,var(--sub) 50%,transparent 50%);background-position:calc(100% - 1.05em) 55%,calc(100% - .75em) 55%;background-size:.3em .3em,.3em .3em;background-repeat:no-repeat}
  #fm-panel input[type=number]{-moz-appearance:textfield}
  #fm-panel input[type=number]::-webkit-outer-spin-button,#fm-panel input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
  #fm-panel input:focus,#fm-panel textarea:focus,#fm-panel select:focus{border-color:var(--act)}
  #fm-panel input::placeholder,#fm-panel textarea::placeholder{color:var(--ph)!important;opacity:1!important;-webkit-text-fill-color:var(--ph)!important}
  #fm-panel input::-webkit-input-placeholder,#fm-panel textarea::-webkit-input-placeholder{color:var(--ph)!important;opacity:1!important;-webkit-text-fill-color:var(--ph)!important}
  #fm-panel input::-moz-placeholder,#fm-panel textarea::-moz-placeholder{color:var(--ph)!important;opacity:1!important}
  #fm-panel input[type=number]:focus::placeholder{color:transparent!important;opacity:0!important;-webkit-text-fill-color:transparent!important}
  #fm-panel textarea{resize:none;min-height:6em;line-height:1.4;display:block}
  #fm-panel textarea.s{min-height:3.6em}
  #fm-panel #fm-file,#fm-panel #fm-file2{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none}

  .fm-top{display:flex;align-items:center;gap:.3em;padding:.7em .6em .6em .95em;cursor:grab;touch-action:none;flex-shrink:0}
  .fm-title{font-size:1.2em;font-weight:600!important;letter-spacing:.04em!important;flex:1;white-space:nowrap}
  #fm-panel .fm-ib{width:2.3em;height:2.3em;padding:0;display:flex;align-items:center;justify-content:center;border:0;background:transparent;border-radius:50%;color:var(--fg);flex-shrink:0}
  #fm-panel .fm-ib.sm{width:2em;height:2em;color:var(--sub)}
  #fm-panel .fm-ib:active{background:var(--inp)}
  #fm-panel .fm-pill{display:flex;align-items:center;gap:.3em;padding:.38em .7em;border-radius:999px;background:var(--inp);border:0;color:var(--fg);font-size:.92em;flex-shrink:0}
  #fm-panel .fm-pill svg{width:1.1em;height:1.1em}
  #fm-panel .fm-sw{width:2.7em;height:1.55em;border:0;padding:0;border-radius:1em;background:var(--track);position:relative;cursor:pointer;flex-shrink:0;margin-right:.3em}
  .fm-sw::after{content:"";position:absolute;top:.15em;left:.15em;width:1.25em;height:1.25em;border-radius:50%;background:var(--card)}
  #fm-panel .fm-sw.on{background:var(--acc)}
  .fm-sw.on::after{left:1.3em;background:var(--on)}

  .fm-tabs{display:flex;gap:.15em;margin:0 .8em .7em;padding:.2em;background:var(--inp);border-radius:12px;flex-shrink:0}
  #fm-panel .fm-tabs>button{flex:1;display:flex;align-items:center;justify-content:center;padding:.5em .1em;min-height:40px;min-width:0;border-radius:9px;background:none;color:var(--sub);cursor:pointer;font:inherit;font-weight:500;border:1px solid transparent;white-space:nowrap;line-height:1}
  #fm-panel .fm-tabs>button.on{background:var(--card);color:var(--fg);border-color:var(--line);font-weight:650}
  .fm-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:0 .8em 2.6em;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none;-ms-overflow-style:none}
  .fm-body::-webkit-scrollbar{display:none;width:0;height:0}
  .fm-rz{position:absolute;right:0;bottom:0;width:2.2em;height:2.2em;touch-action:none;z-index:5;cursor:nwse-resize}
  #fm-panel.fm-resizing{outline:1px solid var(--act);outline-offset:-1px}

  .fm-seg{display:flex;border:1px solid var(--line);border-radius:11px;overflow:hidden;margin-bottom:.7em;background:var(--card)}
  .fm-seg span{flex:1;text-align:center;padding:.5em 0;cursor:pointer;color:var(--sub)}
  .fm-seg span.on{background:var(--acc);color:var(--on);font-weight:600}
  .fm-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:.15em .9em;margin-bottom:.7em}
  .fm-card.pad{padding:.8em .9em}
  .fm-lb{font-size:.82em;color:var(--sub);margin:.9em .3em .4em;letter-spacing:.06em}
  .fm-hint{font-size:.8em;color:var(--sub);margin:-.3em .3em .7em;line-height:1.5}
  .fm-sel{display:flex;align-items:center;gap:.6em;padding:.75em .9em;border:1px solid var(--line);background:var(--card);border-radius:14px;margin-bottom:.5em;cursor:pointer}
  .fm-sel .fl{flex-shrink:0;font-weight:400}
  .fm-sel .fp{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sub);text-align:right;font-size:.98em}
  .fm-sel svg{color:var(--sub)}
  .fm-sel.mini{padding:.55em .8em;margin:.3em 0 .9em;border-radius:11px}
  #fm-panel .fm-bar2{box-sizing:border-box;height:calc(2.95em + 2px);min-height:calc(2.95em + 2px);max-height:calc(2.95em + 2px);flex:none;padding-top:0;padding-bottom:0;overflow:hidden}
  #fm-panel .fm-rstc{justify-content:center}
  #fm-panel .fm-rstc .fl{position:relative;display:block;text-align:center}
  #fm-panel .fm-rstc .fl svg{position:absolute;right:100%;top:50%;transform:translateY(-50%);margin-right:.5em}
  #fm-panel .fm-bar3{box-sizing:border-box;height:calc(2.95em + 2px);padding-top:0;padding-bottom:0;display:flex;align-items:center}
  #fm-panel .fm-bar3 .fm-prw{width:100%;padding:0}
  #fm-panel .fm-bar1{box-sizing:border-box;height:calc(2.85em + 2px);padding-top:0;padding-bottom:0;display:flex;align-items:center}
  #fm-panel .fm-bar1 .fm-prw{width:100%;padding:0}

  .fm-prw{display:flex;align-items:center;gap:.5em;padding:.5em 0;border-top:1px solid var(--line)}
  .fm-prw:first-child{border-top:0}
  .fm-prw .fm-pl{flex:1;min-width:0}
  .fm-layout-heading{margin:.35em 0 .6em;font-size:1.12em;font-weight:650}
  .fm-layout-note{margin:-.25em 0 .75em;color:var(--sub);font-size:.9em}
  .fm-layout-primary{display:grid;gap:.75em;margin-bottom:.75em}
  .fm-scope-list{padding:0;overflow:hidden}
  .fm-layout .fm-card{margin-bottom:0}
  .fm-layout .fm-layout-setting{width:100%;min-height:44px;box-sizing:border-box;margin:0;color:var(--fg);font:inherit;text-align:left}
  #fm-panel .fm-scope-row,#fm-panel .fm-scope-back,#fm-panel .fm-scope-reset{appearance:none;background:none;border:0;border-radius:0;color:var(--fg);font:inherit;text-align:left;cursor:pointer}
  #fm-panel .fm-scope-row{width:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 1.05em;align-items:center;gap:.5em;padding:.42em .85em;min-height:44px}
  #fm-panel .fm-scope-row+.fm-scope-row{border-top:1px solid var(--line)}
  .fm-scope-row strong{font-weight:550}
  .fm-scope-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;color:var(--sub);font-size:.88em}
  .fm-scope-row svg,.fm-scope-back svg{color:var(--sub)}
  #fm-panel .fm-scope-row:active,.fm-advanced>summary:active{background:var(--inp)}
  #fm-panel .fm-scope-back{display:inline-flex;align-items:center;gap:.35em;min-height:44px;padding:.25em 0;color:var(--sub)}
  #fm-panel .fm-scope-reset{min-height:44px;width:100%;padding:.3em 0;color:var(--sub)}
  #fm-panel .fm-scope-reset:disabled{opacity:.6;cursor:default}
  .fm-advanced{margin:.75em 0 0}
  .fm-advanced>summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;cursor:pointer;color:var(--fg);list-style:none}
  .fm-advanced>summary::-webkit-details-marker{display:none}
  .fm-advanced[open]>summary svg{transform:rotate(90deg)}
  .fm-advanced-body{display:grid;gap:.65em;padding:.1em 0 .25em}
  #fm-panel .fm-layout button:focus-visible,#fm-panel .fm-layout input:focus-visible,#fm-panel .fm-layout summary:focus-visible,#fm-panel .fm-tabs button:focus-visible{outline:2px solid var(--act);outline-offset:-2px}
  .fm-pl i{font-style:normal;font-size:.8em;color:var(--sub);margin-left:.35em}
  #fm-panel .fm-prw input[type=number]{width:5.2em;padding:.4em .3em;text-align:center;flex-shrink:0}
  #fm-panel .fm-mini{display:inline-flex;align-items:center;gap:.3em;padding:.32em .7em;border-radius:999px;font-size:.88em;background:transparent;color:var(--sub);flex-shrink:0;white-space:nowrap}
  #fm-panel .fm-mini svg{width:1em;height:1em}
  .fm-ci{border-top:1px solid var(--line);padding:.1em 0}
  .fm-ci:first-child{border-top:0}
  .fm-c{display:flex;align-items:center;gap:.5em;padding:.5em 0}
  .fm-c .pv{flex:1;min-width:0;font-weight:600}
  .fm-c .fm-pl{flex:1;min-width:0}
  .fm-c .pv.em{font-style:italic}.fm-c .pv.strong{font-weight:800!important}
  .fm-c .pv.u{text-decoration:underline}.fm-c .pv.del{text-decoration:line-through}
  .fm-c .pv.code{font-family:ui-monospace,Menlo,Consolas,monospace}
  .fm-c .pv.blockquote{border-left:3px solid var(--line);padding-left:.4em}
  .fm-more{padding:0 0 .5em}
  .fm-cc{display:flex;align-items:center;gap:.5em;padding:.28em .85em .28em .3em;background:var(--fld);border:1px solid var(--line);border-radius:999px;flex-shrink:0}
  .fm-cc:focus-within{border-color:var(--act)}
  .fm-dot{position:relative;display:block;width:1.55em;height:1.55em;border-radius:50%;border:1px solid var(--line);overflow:hidden;flex-shrink:0;cursor:pointer;background:var(--card)}
  .fm-dot.unset{background:repeating-linear-gradient(135deg,var(--card) 0 .22em,var(--track) .22em .34em)}
  .fm-dot input{position:absolute;left:-6px;top:-6px;width:calc(100% + 12px);height:calc(100% + 12px);opacity:0;cursor:pointer;border:0;padding:0}
  #fm-panel .fm-cc input[type=text]{width:5.6em;padding:0;border:0;background:transparent;border-radius:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.95em}

  .fm-links{display:flex;gap:.5em;margin-bottom:.7em;flex-wrap:wrap}
  .fm-links a{display:flex;align-items:center;gap:.4em;padding:.45em .8em;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--fg)!important;text-decoration:none;font-size:.92em}
  .fm-links svg{width:1em!important;height:1em!important;color:var(--sub)}
  .fm-drop{display:flex;flex-direction:column;align-items:center;gap:.3em;padding:1.3em .5em;border:1.5px dashed var(--line);border-radius:12px;cursor:pointer;color:var(--fg);background:var(--fld);margin:.7em 0;text-align:center}
  .fm-drop svg{width:1.8em!important;height:1.8em!important;color:var(--fg)}
  .fm-drop b{font-weight:600}
  .fm-drop .fmt{font-size:.86em;color:var(--fg);opacity:.72}
  #fm-panel .fm-pri{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%;margin-top:.7em;padding:.75em;background:var(--acc);color:var(--on);border-color:transparent;font-weight:600;border-radius:12px}
  #fm-panel .fm-pri:disabled{opacity:.5}
  #fm-panel .fm-btn.block{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%}
  .fm-msg{font-size:.9em;margin-top:.6em;min-height:1.2em;color:var(--sub);word-break:break-all}
  .fm-msg.err{color:var(--dng)}.fm-msg.ok{color:var(--fg)}
  .fm-srow{display:flex;align-items:center;gap:.4em;margin-bottom:.5em}
  #fm-panel .fm-ebtn{flex-shrink:0;align-self:stretch;padding:0 .95em;border:1px solid var(--line);border-radius:10px;background:var(--fld);color:var(--fg);line-height:1.2;white-space:nowrap}
  .fm-n{font-weight:400;margin-left:.6em;opacity:.75}
  #fm-panel .fm-rsall{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%;margin:.2em 0 .6em;padding:0 .7em;box-sizing:border-box;height:calc(2.85em + 2px);background:var(--card);color:var(--sub);border-radius:12px}
  #fm-panel .fm-pri.fm-trn:disabled{opacity:1}
  .fm-trn i{display:inline-block;font-style:normal;animation:fmwave 1s ease-in-out infinite}
  @keyframes fmwave{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-.2em);opacity:1}}
  .fm-search{position:relative;flex:1;min-width:0}
  .fm-search>svg{position:absolute;left:.7em;top:50%;margin-top:-.55em;width:1.1em!important;height:1.1em!important;color:var(--sub)}
  #fm-panel .fm-search input{padding-left:2.2em;padding-right:2.4em}
  #fm-panel .fm-search .fm-x{position:absolute;right:.25em;top:50%;margin-top:-1em;width:2em;height:2em;padding:0;border:0;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;border-radius:50%}
  #fm-panel .fm-search .fm-x svg{width:1em!important;height:1em!important}
  .fm-gh{display:flex;align-items:center;justify-content:space-between;font-size:.82em;color:var(--sub);margin:.9em .3em .3em;letter-spacing:.06em}
  .fm-gh.fold{cursor:pointer;padding:.25em 0}
  .fm-gh svg{width:1.1em!important;height:1.1em!important}
  .fm-empty{text-align:center;color:var(--sub);padding:1.2em 0}
  .fm-pk{display:flex;align-items:center;gap:.2em;margin-bottom:.5em;font-weight:600}
  .fm-pkt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

  #fm-panel .fm-langbtn{display:flex;align-items:center;gap:.5em;width:100%;padding:.55em .8em;border-radius:11px;margin-bottom:.5em;text-align:left}
  .fm-langbtn svg{color:var(--sub)}
  .fm-langbtn .t{font-weight:600}
  .fm-langbtn .cur{flex:1;min-width:0;text-align:right;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-lm{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:.7em;margin-bottom:.5em}
  .fm-lgs{display:flex;flex-wrap:wrap;gap:.4em}
  .fm-lg{display:inline-flex;align-items:center;padding:.3em .75em;border:1px solid var(--line);border-radius:999px;color:var(--sub);cursor:pointer;white-space:nowrap;background:transparent}
  .fm-lg.on{background:var(--acc);color:var(--on);border-color:var(--acc)}
  .fm-trr{display:flex;align-items:center;gap:.6em;margin-bottom:.5em}
  .fm-trr>span{flex-shrink:0;width:4.6em;color:var(--sub)}
  .fm-tbox .fm-pri{margin-top:.2em;padding:.6em}
  .fm-lm .fm-hint{margin:.6em 0 0}
  .fm-prow{display:flex;gap:.4em;margin-bottom:.5em}
  #fm-panel .fm-sbtn{flex-shrink:0;padding:.45em .9em;border-radius:10px}
  .fm-svl{margin-bottom:.5em}
  .fm-sv{display:flex;align-items:center;gap:.3em;padding:.45em .3em .45em .7em;border:1px solid var(--line);border-radius:10px;margin-bottom:.3em;cursor:pointer;background:var(--card)}
  .fm-sv.on{border-color:var(--act)}
  .fm-sv .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #fm-panel .fm-sv .fm-ib{width:1.8em;height:1.8em;color:var(--sub)}

  .fm-fi{border:1px solid transparent;border-radius:12px;padding:.1em .5em;margin-bottom:.1em}
  .fm-fi.sel,.fm-fi.open{border-color:var(--act);background:var(--card)}
  .fm-fi.open:not(.sel){border-color:var(--line)}
  .fm-fr{display:flex;align-items:center;gap:.4em;padding:.3em 0;cursor:pointer;min-height:2.4em}
  .fm-fr .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
  #fm-panel .fm-choice{display:flex;align-items:center;flex:1;min-width:0;min-height:40px;gap:.4em;padding:0;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}
  .fm-choice>svg{width:1.1em!important;height:1.1em!important}
  .fm-choice:focus-visible{outline:2px solid var(--act);outline-offset:-2px}
  .fm-pvt{font-size:1.12em;line-height:1.4;padding:.1em .1em .35em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

  .fm-li{border-top:1px solid var(--line)}
  .fm-li:first-child{border-top:0}
  .fm-lrow{display:flex;align-items:center;gap:.5em;padding:.7em 0;cursor:pointer}
  .fm-lrow .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
  .fm-lrow>svg{color:var(--sub);width:1.1em!important;height:1.1em!important}
  .fm-lbody{padding:0 0 .6em}
  .fm-ned{display:flex;gap:.4em;margin-bottom:.5em}
  #fm-panel .fm-ned input{flex:1;min-width:0;padding:.45em .7em}
  .fm-acts{display:flex;align-items:center;gap:.3em;margin-top:.2em}
  .fm-acts .sp{flex:1}
  #fm-panel .fm-txb{display:inline-flex;align-items:center;gap:.35em;border:0;background:transparent;padding:.3em .2em;color:var(--sub);border-radius:8px}
  #fm-panel .fm-txb svg{width:1.05em;height:1.05em}
  #fm-panel .fm-txb.dng{color:var(--dng)}
  .fm-tag{font-size:.75em;padding:.15em .55em;border-radius:999px;border:1px solid var(--line);color:var(--sub);flex-shrink:0}
  .fm-li-st{font-size:.82em;color:var(--sub);margin:.2em .2em 0;word-break:break-all}
  .fm-li-st:empty{display:none}
  .fm-li-st.bad,.fm-li-st .bad{color:var(--dng)}

  .fm-bgs{display:grid;grid-template-columns:repeat(5,1fr);gap:.4em;padding:.8em 0 .5em}
  .fm-bgo{text-align:center;cursor:pointer;font-size:.82em;color:var(--sub);white-space:nowrap}
  .fm-bgo .sq{height:2.6em;border-radius:10px;border:1px solid var(--line);margin-bottom:.35em}
  .fm-bgo.on .sq{border:2px solid var(--act)}
  .fm-bgo.on{color:var(--fg);font-weight:600}
  .fm-rsb{margin-bottom:.5em}
  .fm-rsb small{display:block;color:var(--sub);font-size:.8em;margin:.3em .3em 0}
  .fm-dz{margin-top:1.3em;padding-top:1em;border-top:1px solid var(--line)}
  .fm-dz .t{color:var(--sub);font-size:.82em;margin:0 .3em .5em;letter-spacing:.06em}
  #fm-panel .fm-danger{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%;padding:.8em;border:0;border-radius:12px;background:var(--dngbg);color:var(--dng);font-weight:600}
  #fm-panel .fm-danger:active{opacity:.7}
  .fm-dz small{display:block;color:var(--sub);font-size:.8em;margin:.4em .3em 0;line-height:1.5}

  .fm-mask{position:absolute;left:0;top:0;right:0;bottom:0;z-index:10;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);padding:1.2em}
  .fm-dlg{width:100%;max-width:21em;background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:1.1em 1.1em .9em}
  .fm-dlg .t{font-weight:600;font-size:1.1em;margin-bottom:.4em}
  .fm-dlg .m{color:var(--sub);line-height:1.5;margin-bottom:.9em;white-space:pre-wrap}
  .fm-dlg .b{display:flex;gap:.5em}
  .fm-dlg .b button{flex:1;padding:.65em 0;border-radius:11px}
  #fm-panel .fm-dlg .b button{border:0;background:var(--inp);color:var(--sub);font-weight:500}
  #fm-panel .fm-dlg .b .ok{background:var(--okbg);color:var(--fg);font-weight:600}
  #fm-panel .fm-dlg .b .dng{background:var(--dngbg);color:var(--dng);font-weight:600}
  .fm-toast{position:absolute;left:50%;bottom:1.1em;transform:translateX(-50%);z-index:11;background:var(--acc);color:var(--on);padding:.5em 1em;border-radius:999px;font-size:.92em;white-space:normal;text-align:center;line-height:1.4;max-width:90%;pointer-events:none}
  #fm-panel .fm-ib.dng{color:var(--dng)}
  .fm-sub{font-size:.8em;color:var(--sub);margin:-.15em 0 .5em;line-height:1.4}
  .fm-sp{width:2em;flex-shrink:0}
  .fm-dim{opacity:.4;pointer-events:none}
  .fm-ck{width:1.4em;height:1.4em;border-radius:50%;border:1.5px solid var(--act);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--on)}
  .fm-ck.on{background:var(--acc);border-color:var(--acc)}
  .fm-rsn{display:flex;align-items:center;gap:.5em;padding:.1em 0 .9em;cursor:pointer;color:var(--sub);font-size:.9em}
  .fm-ck svg{width:.9em!important;height:.9em!important}
  .fm-tools{display:flex;align-items:center;gap:.4em;flex-wrap:wrap;margin-bottom:.6em}
  .fm-tools .sp{flex:1}
  #fm-panel .fm-mini.on{background:var(--acc);color:var(--on)}
  #fm-panel .fm-tools .fm-mini{background:var(--card)}
  .fm-cat{margin-bottom:.4em}
  .fm-chd{display:flex;align-items:center;gap:.3em;padding:.4em .3em;cursor:pointer}
  .fm-chd .nm{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-chd .fm-cnt{flex:1;color:var(--sub);font-size:.85em}
  .fm-chd>svg{color:var(--sub);width:1.1em!important;height:1.1em!important}
  .fm-exl{flex:1;min-height:0;max-height:15em;overflow-y:auto;margin:.5em 0;scrollbar-width:none}
  .fm-exl::-webkit-scrollbar{display:none}
  .fm-exi{display:flex;align-items:center;gap:.6em;padding:.55em .2em;border-top:1px solid var(--line);cursor:pointer}
  .fm-exi .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-exh{display:flex;align-items:center;gap:.4em;margin-top:.5em}
  .fm-exh .sp{flex:1;color:var(--sub);font-size:.88em;text-align:right}
  .fm-dlg.big{display:flex;flex-direction:column;max-height:100%}
  .fm-dlg .b.col{flex-direction:column}
  .fm-mvl{display:flex;flex-direction:column;gap:.4em;max-height:13em;overflow-y:auto;margin-bottom:.7em;scrollbar-width:none}
  #fm-panel .fm-mvl button{text-align:left}
  .fm-btnrow{display:flex;gap:.5em}
  .fm-btnrow button{flex:1}
  .fm-bf{color:var(--sub);font-size:.9em;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-prw>svg{color:var(--sub)}
  #fm-panel .fm-cc input[type=text]:focus::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important}
  .fm-lbr{display:flex;align-items:center;justify-content:space-between;font-size:.82em;color:var(--sub);margin:.9em .3em .4em;letter-spacing:.06em}
  #fm-panel .fm-lbr .fm-ib{margin-right:-.3em}
  [data-act="nedit"] svg,[data-act="cedit"] svg{width:1em!important;height:1em!important}
  .fm-shps{display:grid;grid-template-columns:repeat(5,1fr);gap:.5em;padding:.4em 0 .7em}
  .fm-shp{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border:1px solid var(--line);border-radius:10px;color:var(--sub);cursor:pointer;background:var(--fld)}
  #fm-panel .fm-shp svg{width:56%;height:56%;overflow:visible}
  .fm-shp svg *{fill:none;stroke:currentColor;stroke-width:6;stroke-linejoin:round}
  .fm-shp.on{border-color:var(--act);color:var(--fg);background:var(--card)}
  .fm-ico{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border:1px solid var(--line);border-radius:10px;color:var(--sub);cursor:pointer;background:var(--fld);--bbg:var(--fld)}
  #fm-panel .fm-ico svg{width:58%;height:58%}
  .fm-ico.on{border-color:var(--act);color:var(--fg);background:var(--card);--bbg:var(--card)}
  `;
  const _cut = UICSS.indexOf('#fm-panel{');
  ui.textContent = UICSS.slice(0, _cut);
  doc.head.appendChild(ui);
  /* 面板放进 Shadow DOM：页面 / 美化里的任何 CSS 都进不来，面板样式只由下面的规则决定 */
  const ROOT_CSS = `
  :host{position:fixed!important;left:0;top:0;z-index:99999;display:none;flex-direction:column;width:330px;max-width:calc(100vw - 8px);margin:0!important;padding:0!important;border:0!important;background:none!important;box-sizing:border-box;filter:none!important}
  #fm-in{all:initial;position:relative;display:flex;flex-direction:column;flex:1 1 auto;width:100%;min-width:0;min-height:0;box-sizing:border-box;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:18px;overflow:hidden;font-family:var(--pff,system-ui,-apple-system,sans-serif);font-size:var(--fs,13px);line-height:1.45;letter-spacing:normal;font-weight:400;text-align:left;font-style:normal;text-rendering:optimizeLegibility;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-text-size-adjust:100%;text-shadow:none}
  #fm-in input[type=number]{font-family:system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif!important;font-size:.9em!important;line-height:1.3;font-weight:400;font-variant-numeric:tabular-nums;letter-spacing:0}
  .fm-c .pv.nl{text-decoration:none}
  .fm-rec.on{border-color:var(--act)}
  `;
  const PANEL_CSS = ROOT_CSS + UICSS.slice(_cut).replace(/^#fm-panel\{[^}]*\}/, '').replace(/#fm-panel\.fm-dragging/g, ':host(.fm-dragging)').replace(/#fm-panel\.fm-resizing/g, ':host(.fm-resizing)').replace(/#fm-panel/g, '#fm-in');

  /* ========== 主题 ========== */
  const parseC = s => {
    s = String(s || '').trim(); let m;
    if ((m = /^#([0-9a-f]{3,8})$/i.exec(s))) {
      let h = m[1]; if (h.length < 6) h = [...h.slice(0, 3)].map(c => c + c).join('');
      const n = parseInt(h.slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255, 1];
    }
    if ((m = /^rgba?\(([^)]+)\)/i.exec(s))) {
      const t = m[1].split(/[\s,\/]+/).filter(Boolean);
      const ch = x => /%$/.test(x) ? parseFloat(x) * 2.55 : parseFloat(x);
      const a = t[3] == null ? 1 : (/%$/.test(t[3]) ? parseFloat(t[3]) / 100 : parseFloat(t[3]));
      const r = [ch(t[0]), ch(t[1]), ch(t[2]), a];
      return r.every(x => isFinite(x)) ? r : null;
    }
    return null;
  };
  const toHex = a => '#' + a.slice(0, 3).map(x => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('');
  const mixA = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const lumA = a => (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255;
  const lum = hex => { const c = parseC(hex); return c ? lumA(c) : 1; };
  const tone = (a, t) => t >= 0 ? mixA(a, [255, 255, 255], t) : mixA(a, [0, 0, 0], -t);
  /* 由面板底色推出整套配色：保持底色的色相，输入框、按钮、开关都随之变化 */
  const derive = (bg, fg) => {
    const B = parseC(bg).slice(0, 3), F = parseC(fg).slice(0, 3), light = lumA(B) > 0.5;
    const away = t => toHex(tone(B, light ? -t : t));
    return { bg: toHex(B), card: light ? toHex(tone(B, 0.7)) : away(0.06), line: away(0.11), fg: toHex(F), sub: toHex(mixA(F, B, 0.4)), inp: away(0.06), fld: light ? toHex(tone(B, 0.55)) : away(0.05), acc: light ? toHex(tone(B, -0.74)) : toHex(tone(B, 0.8)), on: light ? toHex(tone(B, 0.92)) : toHex(tone(B, -0.85)), track: away(0.11), ph: away(0.3), act: away(0.24) };
  };
  const THEMES = {
    gray: { bg: '#f4f4f5', card: '#ffffff', line: '#e4e4e7', fg: '#18181b', sub: '#65656d', inp: '#ececef', fld: '#f9f9fa', acc: '#18181b', on: '#ffffff', track: '#dcdce0', ph: '#b2b2ba', act: '#bfbfc6' },
    white: { bg: '#ffffff', card: '#f6f6f7', line: '#e8e8eb', fg: '#18181b', sub: '#65656d', inp: '#f1f1f3', fld: '#f8f8f9', acc: '#18181b', on: '#ffffff', track: '#e2e2e6', ph: '#b2b2ba', act: '#c6c6cd' },
    dark: { bg: '#1b1b1d', card: '#262628', line: '#38383b', fg: '#f2f2f3', sub: '#a8a8ae', inp: '#2e2e31', fld: '#2e2e31', acc: '#f2f2f3', on: '#1b1b1d', track: '#3c3c40', ph: '#66666c', act: '#5e5e64' },
  };
  function followVars() {
    try {
      const cs = P.getComputedStyle(doc.documentElement);
      const gv = n => parseC(cs.getPropertyValue(n));
      const fgV = gv('--SmartThemeBodyColor');
      /* 优先取真实界面元素的底色（美化往往直接改元素背景，而不是改变量），把半透明层逐层叠起来 */
      const sample = el => {
        const layers = []; let e = el, cov = 1;
        while (e && e.nodeType === 1) {
          const st = P.getComputedStyle(e);
          if ((e === doc.body || e === doc.documentElement) && st.backgroundImage !== 'none' && cov > 0.02) return null;
          const c = parseC(st.backgroundColor);
          if (c && c[3] > 0.02) { layers.push(c); cov *= (1 - c[3]); if (c[3] >= 0.98) break; }
          e = e.parentElement;
        }
        if (1 - cov < 0.45) return null;
        const f = parseC(P.getComputedStyle(el).color) || fgV; if (!f) return null;
        let acc = lumA(f) < 0.5 ? [255, 255, 255] : [22, 22, 24];
        for (let i = layers.length - 1; i >= 0; i--) acc = mixA(acc, layers[i], layers[i][3]);
        return { bg: acc, fg: f };
      };
      for (const sl of ['.drawer-content.openDrawer', '#send_form', '#chat', '#top-bar', '#sheld', '.mes']) {
        const el = doc.querySelector(sl); if (!el || !el.getClientRects().length) continue;
        const r = sample(el); if (r) return derive(toHex(r.bg), toHex(r.fg));
      }
      let bg = gv('--SmartThemeBlurTintColor') || gv('--SmartThemeChatTintColor');
      if (!fgV || !bg) return null;
      const base = lumA(fgV) < 0.5 ? [255, 255, 255] : [22, 22, 24];
      const o = mixA(base, bg, bg[3]);
      return derive(toHex(o), toHex(fgV));
    } catch (e) { return null; }
  }
  function themeVars(followed) {
    const m = S.ui.bg; let v;
    if (m === 'custom') v = derive(S.ui.custom, lum(S.ui.custom) > 0.55 ? '#18181b' : '#f2f2f3');
    else if (m === 'follow') v = { ...((followed === undefined ? followVars() : followed) || THEMES.gray) };
    else v = { ...(THEMES[m] || THEMES.gray) };
    const fc = parseC(S.ui.fc);
    if (S.ui.fc && fc) { v.fg = toHex(fc); v.sub = toHex(mixA(parseC(v.bg), fc, 0.62)); }
    const dk = lum(v.bg) < 0.5;
    v.dng = dk ? '#ff7b72' : '#d23a2f';
    v.dngbg = dk ? 'rgba(255,123,114,.14)' : 'rgba(210,58,47,.09)';
    v.okbg = toHex(mixA(parseC(v.bg), parseC(v.fg), 0.12));
    return v;
  }
  /* 悬浮球的主题配色与手动配色各自保留。 */
  function ballCols(followed) {
    if (S.ui.ballFollow) {
      const palette = (followed === undefined ? followVars() : followed) || (themeScheme?.matches ? THEMES.dark : THEMES.white);
      return {
        bg: palette.bg, fg: palette.fg, icon: palette.fg,
        ring: `var(--SmartThemeBorderColor,${palette.line})`,
        on: `var(--SmartThemeQuoteColor,${palette.acc})`, off: palette.sub, dotBorder: palette.bg,
      };
    }
    const base = parseC(S.ui.ballColor) || [255, 255, 255, 1], bg = toHex(base);
    const fg = lumA(base) > 0.55 ? '#18181b' : '#ffffff', ink = parseC(fg);
    const color = (value, fallback) => { const parsed = parseC(value); return parsed ? toHex(parsed) : fallback; };
    return {
      bg, fg, icon: color(S.ui.ballIconColor, fg),
      ring: color(S.ui.ballBorderColor, toHex(mixA(base, ink, 0.1))),
      on: color(S.ui.ballDot, fg), off: color(S.ui.ballDotOff, toHex(mixA(base, ink, 0.25))),
      dotBorder: color(S.ui.ballDotBorderColor, bg),
    };
  }
  function paintPanelTheme(v) {
    for (const k in v) panel.style.setProperty('--' + k, v[k]);
    { const Bc = parseC(v.bg), Fc = parseC(v.fld), Lc = parseC(v.line);
      if (Bc && Fc && Lc) {
        panel.style.setProperty('--selbg', toHex(lumA(Bc) > 0.5 ? mixA(Fc, [255, 255, 255], 0.55) : mixA(Fc, [255, 255, 255], 0.04)));
        panel.style.setProperty('--selln', toHex(mixA(Lc, Bc, 0.45)));
      } }
    { const pfv = resolveFamily(S.ui.pf); if (pfv) panel.style.setProperty('--pff', pfv); else panel.style.removeProperty('--pff'); }
    const dn = SR.querySelector('[data-act="daynight"]');
    if (dn) dn.innerHTML = lum(v.bg) < 0.5 ? IC.sun : IC.moon;
  }
  function paintBallTheme(bc) {
    const values = { '--bbg': bc.bg, '--bfg': bc.fg, '--bic': bc.icon, '--bring': bc.ring, '--bon': bc.on, '--boff': bc.off, '--bdb': bc.dotBorder };
    for (const [name, value] of Object.entries(values)) {
      if (btn.style.getPropertyValue(name) !== value) btn.style.setProperty(name, value);
    }
  }
  const followsTextPalette = () => S.enabled && S.colorFollow;
  const followsHostTheme = () => S.ui.bg === 'follow' || S.ui.ballFollow || followsTextPalette();
  function theme() {
    const palette = followsHostTheme() ? followVars() : undefined;
    paintPanelTheme(themeVars(palette));
    paintBallTheme(ballCols(palette));
    watchHostPalette();
    recordDisplayDiag('settings');
  }
  const isDark = () => lum(themeVars().bg) < 0.5;

  const themeScheme = P.matchMedia?.('(prefers-color-scheme: dark)');
  const hostColorProps = ['--SmartThemeBodyColor', '--SmartThemeEmColor', '--SmartThemeQuoteColor', '--SmartThemeUnderlineColor', '--SmartThemeBlurTintColor', '--SmartThemeChatTintColor', '--SmartThemeBorderColor', '--SmartThemeUserMesBlurTintColor', '--SmartThemeBotMesBlurTintColor'];
  const hostColorKey = () => hostColorProps.map(name => doc.documentElement.style.getPropertyValue(name)).join('|');
  let themeFrame = 0, hostPaletteObserver = null, paletteStyle = null, paletteKey = '';
  function watchHostPalette() {
    if (!followsHostTheme()) {
      hostPaletteObserver?.disconnect();
      hostPaletteObserver = null;
      paletteStyle = null;
      return;
    }
    const style = doc.getElementById('custom-style');
    if (hostPaletteObserver && style === paletteStyle) return;
    if (!hostPaletteObserver) {
      hostPaletteObserver = new P.MutationObserver(records => {
        const next = hostColorKey();
        if (next !== paletteKey || records.some(record => record.target !== doc.documentElement)) {
          paletteKey = next;
          queueHostPalette('theme-colors');
        }
      });
    }
    hostPaletteObserver.disconnect();
    paletteStyle = style;
    paletteKey = hostColorKey();
    hostPaletteObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ['style'] });
    if (style) hostPaletteObserver.observe(style, { childList: true, subtree: true, characterData: true });
  }
  function queueHostPalette(reason) {
    if (themeFrame || doc.hidden || !followsHostTheme()) return;
    themeFrame = P.requestAnimationFrame(() => {
      themeFrame = 0;
      if (stopped || doc.hidden || !followsHostTheme()) return;
      watchHostPalette();
      const palette = followVars();
      if (followsTextPalette()) {
        const colors = autoColors(palette);
        // Rebuild only if a previously missing host palette becomes available, or vice versa.
        // Routine color changes update the palette stylesheet, not typography or chat nodes.
        if (Boolean(colors) !== hasProsePalette) apply();
        else syncProsePalette(colors);
      }
      if (S.ui.bg === 'follow') {
        const v = themeVars(palette);
        if (v.bg !== panel.style.getPropertyValue('--bg') || v.fg !== panel.style.getPropertyValue('--fg')) paintPanelTheme(v);
      }
      if (S.ui.ballFollow) paintBallTheme(ballCols(palette));
      recordDisplayDiag(reason);
    });
  }
  const onHostScheme = () => queueHostPalette('system-scheme');
  const onHostResume = () => queueHostPalette('foreground');

  /* ========== DOM ========== */
  const btn = doc.createElement('button'); btn.id = 'fm-btn'; btn.type = 'button'; btn.setAttribute('aria-label', NAME);
  const panel = doc.createElement('div'); panel.id = 'fm-panel';
  const SR = panel.attachShadow({ mode: 'open' });
  const pst = doc.createElement('style'); pst.textContent = PANEL_CSS; SR.appendChild(pst);
  const inner = doc.createElement('div'); inner.id = 'fm-in'; SR.appendChild(inner);
  inner.innerHTML = `
    <div class="fm-top">
      <span class="fm-title">${NAME}</span>
      <button type="button" class="fm-sw" role="switch" aria-label="启用字体管理" data-act="toggle" data-nodrag></button>
      <button class="fm-ib" data-act="daynight" aria-label="切换明暗外观" data-nodrag></button>
      <button class="fm-ib" data-act="close" aria-label="关闭字体管理面板" data-nodrag>${IC.close}</button>
    </div>
    <div class="fm-tabs">
      <button type="button" data-act="tab" data-v="type">排版</button><button type="button" data-act="tab" data-v="color">文字样式</button>
      <button type="button" data-act="tab" data-v="fonts">字体库</button><button type="button" data-act="tab" data-v="look">设置</button>
    </div>
    <div class="fm-body"></div>
    <div class="fm-rz" data-nodrag></div>
    <div class="fm-mask" hidden></div>
    <div class="fm-toast" hidden></div>
    <input type="file" id="fm-file" multiple><input type="file" id="fm-file2" accept=".json,application/json">`;
  doc.body.appendChild(btn); doc.body.appendChild(panel);
  const $ = s => SR.querySelector(s), $$ = s => [...SR.querySelectorAll(s)];
  const body = $('.fm-body'), fileEl = $('#fm-file'), fileEl2 = $('#fm-file2'), mask = $('.fm-mask'), toastEl = $('.fm-toast'), rzEl = $('.fm-rz');

  let toastT = 0;
  function toast(t, ms) { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastT); toastT = later(() => { toastEl.hidden = true; }, ms || 1600); }
  let cfm = null;
  function ask(title, msg, ok, danger, fn) {
    cfm = fn;
    mask.innerHTML = `<div class="fm-dlg"><div class="t">${esc(title)}</div><div class="m">${esc(msg)}</div><div class="b"><button data-act="cno">取消</button><button class="${danger ? 'dng' : 'ok'}" data-act="cok">${esc(ok)}</button></div></div>`;
    mask.hidden = false;
  }
  let rsNo = false;
  function askRs(nm, fn) {
    rsNo = false;
    ask('重置样式', `确定重置「${nm}」的所有样式吗？`, '重置', false, () => { if (rsNo) { S.ui.noRsAsk = true; save(); } fn(); });
    const m = mask.querySelector('.m'); if (m) m.insertAdjacentHTML('afterend', '<div class="fm-rsn" data-act="rsnk"><span class="fm-ck"></span><span>不再提醒</span></div>');
  }
  const closeAsk = () => { mask.hidden = true; mask.innerHTML = ''; cfm = null; try { dropPack(); } catch (x) {} };

  /* ========== 渲染 ========== */
  let pick = null, pickRet = 0, q = '', lq = '', impKind = 'url', impMsg = '', impType = '', editScope = 'global', pvMenu = false, lastHas = false;
  const openTypography = new Set();
  const pvOpen = new Set(), libOpen = new Set(), ciOpen = new Set(), nameEdit = new Set();
  const dr = { url: '', css: '', html: '', name: '' };
  let justDragged = false;
  const seg = (items, act, cur) => `<div class="fm-seg">${items.map(([k, n]) => `<span data-act="${act}" data-v="${k}" class="${cur === k ? 'on' : ''}">${n}</span>`).join('')}</div>`;
  const fam1 = v => esc(resolveFamily(v) || 'inherit');
  const objOf = row => row.dataset.g ? S.g[row.dataset.g] : S.cx[row.dataset.cx];

  /* 颜色控件：圆形色点（点击取色）+ 无边框色号文字，整体是一个胶囊 */
  const colorCtl = (v, ph, dflt) => { const sh = v || dflt || ''; return `<span class="fm-cc"><label class="fm-dot ${sh ? '' : 'unset'}" ${sh ? `style="background:${esc(sh)}"` : ''}><input type="color" value="${isHex6(sh) ? sh : '#888888'}"></label><input type="text" class="hx" placeholder="${esc(ph || '')}" value="${esc(v)}" autocapitalize="off" autocomplete="off" spellcheck="false"></span>`; };

  const prow = (attr, obj, list, phO) => `<div class="fm-card">${list.map(([p, lb, u]) => {
    const v = obj[p];
    return `<div class="fm-prw fm-p" ${attr} data-p="${p}"><span class="fm-pl">${lb}</span>
      <input type="number" inputmode="decimal" step="any" placeholder="${(phO && phO[p] != null) ? phO[p] : PDEF[p]}${u || ''}" value="${v ?? ''}"><button class="fm-ib sm" data-act="rs">${IC.reset}</button></div>`;
  }).join('')}</div>`;
  const selRow = (attr, val, mini, label) => `<div class="fm-sel ${mini ? 'mini' : 'fm-bar2'}" data-act="pick" ${attr}><span class="fl">${label || '字体'}</span>
    <span class="fp" style="font-family:${fam1(val)}">${esc(val ? fontName(val) : '默认字体')}</span>${IC.chevR}</div>`;
  const searchBox = (id, val, ph, tk) => `<div class="fm-search">${IC.search}<input type="text" id="${id}" placeholder="${ph}" value="${esc(val)}" autocomplete="off"><button class="fm-x" data-act="sclear" data-t="${tk}">${IC.close}</button></div>`;
  const swH = (act, on, label) => label
    ? `<button type="button" class="fm-sw ${on ? 'on' : ''}" role="switch" aria-label="${label}" aria-checked="${on}" data-act="${act}"></button>`
    : `<div class="fm-sw ${on ? 'on' : ''}" style="margin-right:0" data-act="${act}"></div>`;

  function parentTypography(key) {
    const groups = [];
    for (let parent = PARENT_SCOPE[key]; parent; parent = PARENT_SCOPE[parent]) {
      const group = S.g[parent];
      groups.unshift(parent === 'text' && S.eye ? { ...group, ...eyeParams() } : group);
    }
    return mergeG(...groups);
  }
  function hasScopeChanges(key) {
    const g = S.g[key];
    return !!(g.family || g.sys || g.bold || g.thin || g.sbar !== (key === 'global') ||
      g.numSys === false || g.sbFamily || g.sbSize != null || g.sbWeight != null || PARAMS.some(([p]) => g[p] != null) || (isProseScope(key) && PROSE_FIELDS.some(([p]) => g[p] != null)) ||
      (key === 'text' && S.eye) || (key === 'global' && (S.useThemeInitialStyles || !S.preservePluginFonts || S.extraPluginPanels)));
  }
  function typographyField(key, [p, label, unit], inherited, locked = false) {
    const value = locked ? eyeParams()[p] : S.g[key][p];
    const prose = p === 'insetPx' || p === 'indentEm';
    const proseLabel = prose ? ` min="0" max="${p === 'insetPx' ? 48 : 4}" aria-describedby="fm-prose-help"` : '';
    const follow = inherited == null ? (prose && key === 'text' ? '跟随主题' : PARENT_SCOPE[key] ? '跟随上级' : '跟随酒馆') : `${inherited}${unit}`;
    return `<div class="fm-prw fm-p" data-g="${key}" data-p="${p}">
      <label class="fm-pl" for="fm-layout-${p}">${label}</label>
      <input id="fm-layout-${p}" type="number" inputmode="decimal" step="any"${proseLabel} placeholder="${follow}" value="${value ?? ''}"${locked ? ' disabled title="由护眼模式调整"' : ''}>
      <button type="button" class="fm-ib sm" aria-label="清除${label}设置" data-act="rs"${locked ? ' disabled' : ''}>${IC.reset}</button></div>`;
  }
  function overrideList() {
    return `<h2 class="fm-layout-heading">局部覆盖</h2>
      <div class="fm-card fm-scope-list">${GROUPS.slice(1).map(key => {
        const g = S.g[key];
        const font = g.sys ? SYSV : g.family;
        const label = font ? fontName(font) : hasScopeChanges(key) ? '已单独设置' : `继承${GNAME[PARENT_SCOPE[key]]}`;
        const info = `${GNAME[key]}，${label}`;
        return `<button type="button" class="fm-scope-row" data-act="scope" data-v="${key}" aria-label="${esc(info)}"><strong>${GNAME[key]}</strong><span title="${esc(label)}">${esc(label)}</span>${IC.chevR}</button>`;
      }).join('')}</div>`;
  }
  function tabType() {
    const key = editScope, g = S.g[key], isGlobal = key === 'global';
    const inherited = parentTypography(key);
    const font = g.sys ? SYSV : g.family;
    const fontText = font ? fontName(font) : inherited.family ? `继承 · ${fontName(inherited.family)}` : isGlobal ? '跟随酒馆' : '跟随上级';
    const statusFont = g.sbFamily || inherited.sbFamily;
    const statusFontText = g.sbFamily ? fontName(g.sbFamily) : statusFont ? `继承 · ${fontName(statusFont)}` : '跟随状态栏设置';
    const eye = key === 'text' && S.eye;
    const toggle = (act, label, on) => `<div class="fm-prw"><span class="fm-pl">${label}</span>${swH(act, on, label)}</div>`;
    const advanced = `<details class="fm-advanced" data-typography="${key}"${openTypography.has(key) ? ' open' : ''}>
      <summary>更多排版 ${IC.chevR}</summary>
      <div class="fm-advanced-body">
        <div class="fm-card">${PARAMS.slice(1).map(setting => typographyField(key, setting, inherited[setting[0]], eye)).join('')}</div>
        ${isProseScope(key) ? `<div class="fm-card">
           ${PROSE_FIELDS.map(setting => typographyField(key, setting, key === 'text' ? null : S.g.text[setting[0]])).join('')}
           <div class="fm-sub" id="fm-prose-help">留空跟随主题或上级；填 0 不留边距或缩进。边距为每侧的数值，窄屏会自动限制宽度；只调整普通正文段落。</div>
         </div>` : ''}
        <div class="fm-card">${toggle('gsys', '使用设备系统字体', g.sys)}${toggle('gbold', '粗细增强', g.bold)}${toggle('gthin', '粗细减弱', g.thin)}</div>
        ${isGlobal ? `<div class="fm-card">${toggle('pluginFonts', '保留插件自带字体', S.preservePluginFonts)}
          <div class="fm-sub">已适配构画、百面相、千千结、两三事和千机伞。插件专用字体优先，普通文字可跟随酒馆。</div>
          <details><summary>其他插件面板</summary><div class="fm-prw"><input type="text" id="fm-plugin-panels" aria-label="其他插件面板的 ID 或类名" placeholder="#面板ID, .面板类名" value="${esc(S.extraPluginPanels)}" autocomplete="off" spellcheck="false"></div></details></div>` : ''}
        ${isGlobal ? `<div class="fm-card">${toggle('themeInitials', '沿用主题首字和首行', S.useThemeInitialStyles)}
          <div class="fm-sub">减少流式回复时的样式计算。主题可单独设置首字、首行的字体、字号和字重。</div></div>` : ''}
        <div class="fm-card">${toggle('gsbar', '状态栏跟随此范围', g.sbar)}
          <button type="button" class="fm-sel fm-layout-setting" data-act="pick" data-sb="${key}" aria-label="状态栏字体，${esc(statusFontText)}"><span class="fl">状态栏字体</span>
            <span class="fp" style="font-family:${fam1(statusFont)}" title="${esc(statusFontText)}">${esc(statusFontText)}</span>${IC.chevR}</button>
          <div class="fm-sub">单独选择的字体优先应用，也适用于同源前端卡。</div>
          ${typographyField(key, ['sbSize', '状态栏字号', 'px'], inherited.sbSize)}
          ${typographyField(key, ['sbWeight', '状态栏粗细', ''], inherited.sbWeight)}
          ${isGlobal ? `<div class="fm-prw"><input type="text" id="fm-sbsel" aria-label="自定义状态栏选择器" placeholder="状态栏选择器（选填）" value="${esc(S.sbarSel)}" autocomplete="off" spellcheck="false"></div>` : ''}
        </div>
        ${isGlobal ? langSec() : ''}
        ${isGlobal ? `<button type="button" class="fm-scope-reset" data-act="greset"${hasScopeChanges(key) ? '' : ' disabled'}>重置全界面排版</button>` : ''}
      </div>
    </details>`;
    return `<section class="fm-layout">
      ${ovBanner()}
      ${isGlobal ? '' : `<button type="button" class="fm-scope-back" data-act="gback">${IC.back}返回排版</button>`}
      <h2 class="fm-layout-heading" tabindex="-1">${GNAME[key]}</h2>
      <p class="fm-layout-note">${isGlobal ? '为酒馆界面和聊天设置默认字体。' : `仅修改${GNAME[key]}，未设置的项目跟随${GNAME[PARENT_SCOPE[key]]}。`}</p>
      <div class="fm-layout-primary">
        <button type="button" class="fm-sel fm-layout-setting" data-act="pick" data-g="${key}"><span class="fl">字体</span>
          <span class="fp" style="font-family:${fam1(font || inherited.family)}" title="${esc(fontText)}">${esc(fontText)}</span>${IC.chevR}</button>
        <div class="fm-card">${typographyField(key, PARAMS[0], inherited.size, eye)}
          ${key === 'text' ? toggle('eyesw', '护眼模式', S.eye) : ''}
          ${eye ? '<div class="fm-sub">字号和间距随屏幕自动调整</div>' : ''}</div>
      </div>
      ${isGlobal ? overrideList() : ''}
      ${advanced}
      ${isGlobal ? '' : `<button type="button" class="fm-scope-reset" data-act="greset"${hasScopeChanges(key) ? '' : ' disabled'}>清除${GNAME[key]}的覆盖</button>`}
    </section>`;
  }
  function langSec() {
    const folded = S.ui.fold.lang, n = FLANGS.filter(l => S.lang[l[0]]).length;
    const h = `<div class="fm-gh fold" data-act="fold" data-k="lang"><span>特定语言字体${n ? ' · ' + n : ''}</span>${folded ? IC.chevR : IC.chevD}</div>`;
    return folded ? h : h + FLANGS.map(l => selRow(`data-l="${l[0]}"`, S.lang[l[0]] || '', false, l[1])).join('');
  }

  const fxPvRaw = (k, v) => { const g = gParse(v), t = g.dir ? { img: gBuild(g.dir, g.c1, g.c2), c1: g.c1 } : null; const d = fxDecls(k, S.fx[k], t); if (t) { d.push('color:transparent'); if (!S.fx[k].lineColor) d.push(`text-decoration-color:${g.c1}`); } return d.join(';'); };
  const fxPv = (k, v) => esc(fxPvRaw(k, v));
  function updPvColor(k) {
    const pv = SR.querySelector(`[data-c="${k}"] .pv`); if (!pv) return;
    const A = S.colorFollow ? autoColors() : null, val = S.colors[k] || (A && A[k]) || '';
    if (k === 'text') { pv.setAttribute('style', gPv(val)); return; }
    pv.setAttribute('style', gPvO(val)); const sp = pv.firstElementChild; if (sp) sp.setAttribute('style', fxPvRaw(k, val));
  }
  const FXL = [['', '默认'], ['none', '无'], ['solid', '单实线'], ['double', '双实线'], ['wavy', '波浪线'], ['dashed', '虚单线'], ['ddash', '虚双线'], ['dotted', '单点线'], ['ddot', '双点线'], ['dotmark', '着重点'], ['box', '实线框'], ['dbox', '虚线框']];
  const FXP = [['', '自动'], ['under', '下划线'], ['over', '上划线'], ['through', '删除线']];
  const FXM = [['', '默认'], ['none', '无'], ['full', '全涂'], ['half', '下半涂'], ['third', '下三分之一'], ['upper', '上半涂']];
  const FXG = [['', '纯色'], ['h', '横向渐变'], ['v', '竖向渐变']];
  const FXR = [['', '默认'], ['sq', '方角'], ['rd', '圆角']];
  const chips = (arr, field, cur) => `<div class="fm-lgs" style="padding:.2em 0 .6em">${arr.map(([v, n]) => `<span class="fm-lg ${cur === v ? 'on' : ''}" data-act="fxset" data-f="${field}" data-v="${v}">${n}</span>`).join('')}</div>`;
  const fxNum = (k, key, lb, ph, v) => `<div class="fm-prw" data-fx="${k}"><span class="fm-pl">${lb}</span><input type="number" inputmode="decimal" step="any" aria-label="${lb}" data-fxn="${key}" placeholder="${ph}" value="${v ?? ''}"><button class="fm-ib sm" data-act="fxnrs" data-fxn="${key}">${IC.reset}</button></div>`;
  const fxCol = (k, key, lb, v, ph, d) => `<div class="fm-prw" data-fx="${k}" data-fxk="${key}"><span class="fm-pl">${lb}</span>${colorCtl(v, ph, d)}<button class="fm-ib sm" data-act="fxcrs">${IC.reset}</button></div>`;
  const fxDim = (on, h) => on ? h : `<div class="fm-dim">${h}</div>`;
  const fxLab = (t, w) => `<div class="fm-prw"><span class="fm-pl">${t}</span><button class="fm-ib sm" data-act="fxrs" data-w="${w}">${IC.reset}</button></div>`;
  const fxT = t => `<div class="fm-prw"><span class="fm-pl">${t}</span></div>`;
  const fxBlock = (k, f) => {
    const lo = f.line && f.line !== 'none', mo = f.mark && f.mark !== 'none', fr = f.line === 'box' || f.line === 'dbox';
    const c1 = `<div class="fm-card" style="margin-top:.7em">` + fxLab('划线', 'line') + chips(FXL, 'line', f.line)
      + fxDim(lo, fxT('位置') + chips(FXP, 'lpos', f.lpos) + fxNum(k, 'lth', '线条粗细', '1px', f.lth) + fxNum(k, 'loff', '与文字距离', ['ddash', 'ddot', 'dotmark'].includes(f.line) ? '0px' : '3px', f.loff) + fxCol(k, 'line', '线条颜色', f.lineColor, '跟随文字')
        + (['solid', 'double'].includes(f.line) && f.lpos !== 'through' && !(k === 'del' && !f.lpos) ? fxNum(k, 'linePct', '划线长度（%）', '100%', f.linePct) : '')
        + (f.line === 'dotmark' ? fxNum(k, 'dotPx', '着重点大小（px）', '自动', f.dotPx) + fxNum(k, 'dotGap', '着重点间隔（px）', '自动', f.dotGap) : '')
        + (fr ? fxT('边角') + chips(FXR, 'lround', f.lround) + (f.lround === 'rd' ? fxNum(k, 'lrad', '圆角大小', '6px', f.lrad) : '') : '')) + `</div>`;
    const c2 = `<div class="fm-card" style="margin-top:.5em">` + fxLab('涂色', 'mark') + chips(FXM, 'mark', f.mark)
      + fxDim(mo, fxT('样式') + chips(FXG, 'grad', f.grad) + fxCol(k, 'mark', f.grad ? '渐变起点色' : '涂色颜色', f.markColor, '默认灰', FXDEF) + (f.grad ? fxCol(k, 'mark2', '渐变终点色', f.markColor2, '默认白', '#ffffff') : '')
        + fxNum(k, 'markWidth', '高亮宽度（%）', '100%', f.markWidth) + fxNum(k, 'markHeight', '高亮高度（%）', '跟随样式', f.markHeight)
        + `<div class="fm-prw"><span class="fm-pl">包裹划线</span>${swH('mwrap', f.mwrap)}</div>` + fxT('边角') + chips(FXR, 'round', f.round) + (f.round === 'rd' ? fxNum(k, 'rad', '圆角大小', '6px', f.rad) : '')) + `</div>`;
    return c1 + c2;
  };
  const phCtl = (v, d) => colorCtl(v, d, d).replace('class="hx"', 'class="hx" data-phg="1"');
  const mainCtl = v => { const g = gParse(v); return g.dir ? phCtl(g.c1 === GD1 ? '' : g.c1, GD1) : colorCtl(v); };
  const rcBtn = `<button class="fm-ib sm" data-act="ccrs" title="重置颜色">${IC.close}</button>`;
  const GCH = [['', '纯色'], ['h', '横向渐变'], ['v', '竖向渐变']];
  const gradBlock = (k, v) => { const g = gParse(v); return `<div class="fm-card" style="margin-top:.5em"><div class="fm-prw"><span class="fm-pl">颜色样式</span></div><div class="fm-lgs" style="padding:.2em 0 .6em">${GCH.map(([d, n]) => `<span class="fm-lg ${g.dir === d ? 'on' : ''}" data-act="cgset" data-k="${k}" data-v="${d}">${n}</span>`).join('')}</div>${g.dir ? `<div class="fm-prw" data-gc2="${k}"><span class="fm-pl">渐变终点色</span>${phCtl(g.c2 === GD2 ? '' : g.c2, GD2)}</div>` : ''}</div>`; };
  function tabColor() {
    const A = S.colorFollow ? autoColors() : null;
    const eff = k => S.colors[k] || (A && A[k]) || '';
    const tv = eff('text');
    const top = `<button class="fm-rsall" data-act="crsall" style="color:var(--fg);margin:.2em 0 .6em">${IC.reset}<span>全部恢复默认</span></button>
      <div class="fm-card fm-bar1"><div class="fm-prw"><span class="fm-pl">跟随酒馆</span>${swH('cfollow', S.colorFollow)}</div></div>
      <div class="fm-lbr"><span>正文样式</span></div>
      <div class="fm-card"><div class="fm-ci" data-c="text"><div class="fm-c" data-act="cmore" style="cursor:pointer"><span class="pv text" style="${esc(gPv(tv))}">正文</span>${mainCtl(tv)}<span class="fm-ib sm" aria-hidden="true" style="visibility:hidden;pointer-events:none"></span>${rcBtn}<button class="fm-ib sm" data-act="cmore">${ciOpen.has('text') ? IC.chevU : IC.chevD}</button></div>${ciOpen.has('text') ? `<div class="fm-more">${gradBlock('text', tv)}</div>` : ''}</div></div>`;
    const items = STYLE_ITEMS.map(([k, n]) => {
      const v = eff(k), x = S.cx[k], open = ciOpen.has(k);
      const more = open ? `<div class="fm-more">${gradBlock(k, v)}${selRow(`data-c="${k}"`, x.family, true)}${prow(`data-cx="${k}"`, x, CXPARAMS)}
        <div class="fm-card" style="margin-bottom:.3em"><div class="fm-prw"><span class="fm-pl">粗细增强</span>${swH('cbold', x.bold)}</div><div class="fm-prw"><span class="fm-pl">粗细减弱</span>${swH('cthin', x.thin)}</div></div>${fxBlock(k, S.fx[k])}</div>` : '';
      return `<div class="fm-card"><div class="fm-ci" data-c="${k}"><div class="fm-c" data-act="cmore" style="cursor:pointer"><span class="pv ${k} ${S.fx[k].line ? 'nl' : ''}" style="${esc(gPvO(v))}"><span style="${fxPv(k, v)}">${n}</span></span>${mainCtl(v)}
        ${rcBtn}<button class="fm-ib sm" data-act="crs" title="重置全部样式">${IC.reset}</button><button class="fm-ib sm" data-act="cmore">${open ? IC.chevU : IC.chevD}</button></div>${more}</div></div>`;
    }).join('');
    return ovBanner() + top + `<div class="fm-lbr"><span>文字样式</span></div>` + items;
  }

  /* ----- 预览条：一个「预览语言切换」按钮 + 自定义文字 + 已保存文案 ----- */
  let trBusy = false;
  const trBtn = () => trBusy ? '<button class="fm-pri fm-trn" data-act="tr" disabled>' + [...'翻译中…'].map((c, i) => `<i style="animation-delay:${(i * 0.12).toFixed(2)}s">${c}</i>`).join('') + '</button>' : '<button class="fm-pri" data-act="tr">翻译</button>';
  const curLabel = () => hasCustom() ? '自定义文字' : langName(S.pv.lang);
  function lmHTML() {
    if (!hasCustom()) return `<div class="fm-lgs">${LANGS.map(([k, n]) => `<span class="fm-lg ${S.pv.lang === k ? 'on' : ''}" data-act="lang" data-v="${k}">${n}</span>`).join('')}</div>`;
    const opt = (arr, cur) => arr.map(([k, n]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${n}</option>`).join('');
    return `<div class="fm-tbox"><div class="fm-trr"><span>原文</span><select id="fm-src">${opt([['auto', '自动识别'], ...TLANGS], S.pv.src)}</select></div>
      <div class="fm-trr"><span>译为</span><select id="fm-tgt">${opt(TLANGS, S.pv.tgt)}</select></div>
      ${trBtn()}</div>`;
  }
  function pvBar() {
    const fold = S.ui.fold.pv; lastHas = hasCustom();
    let h = `<div class="fm-gh fold" data-act="pvfold"><span>预览</span>${fold ? IC.chevR : IC.chevD}</div>`;
    if (fold) return h;
    h += `<button class="fm-langbtn" data-act="pvmenu">${IC.globe}<span class="t">语言切换</span><span class="cur" id="fm-cur">${esc(curLabel())}</span>${pvMenu ? IC.chevU : IC.chevD}</button>
      <div class="fm-lm" id="fm-lm" ${pvMenu ? '' : 'hidden'}>${lmHTML()}</div>
      <div class="fm-prow"><input type="text" id="fm-sample" placeholder="自定义预览文字" value="${esc(S.pv.custom)}" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="pvclear">清空</button><button class="fm-sbtn" data-act="pvsave">保存</button></div>`;
    if (S.pv.saved.length) {
      const sf = S.ui.fold.pvSaved, cur = S.pv.custom.trim();
      h += `<div class="fm-gh fold" data-act="svfold" style="margin-top:.2em"><span>已保存文案 · ${S.pv.saved.length}</span>${sf ? IC.chevR : IC.chevD}</div>`;
      if (!sf) h += `<div class="fm-svl">${S.pv.saved.map(s => `<div class="fm-sv ${cur === s.text ? 'on' : ''}" data-act="svuse" data-id="${s.id}"><span class="t">${esc(s.text)}</span><button class="fm-ib" data-act="pvdel" data-id="${s.id}">${IC.close}</button></div>`).join('')}</div>`;
    }
    return h;
  }
  const updPvText = () => { const t = sampleText(); $$('.fm-pvt[data-pv]').forEach(n => n.textContent = t); };
  function syncPv() {
    const cur = $('#fm-cur'); if (cur) cur.textContent = curLabel();
    if (hasCustom() !== lastHas) { lastHas = hasCustom(); const lm = $('#fm-lm'); if (lm) lm.innerHTML = lmHTML(); }
    const t = S.pv.custom.trim();
    $$('.fm-sv').forEach(n => { const s = S.pv.saved.find(x => x.id === n.dataset.id); n.classList.toggle('on', !!s && s.text === t); });
    updPvText();
  }
  let fontUiT = 0;
  function refreshFontsSoon() {
    if (fontUiT || stopped) return;
    fontUiT = later(() => { fontUiT = 0; if (S.ui.pf) theme(); UPDATE_UI(); }, 50);
  }
  function refreshPvBar() { const b = $('#fm-pvbar'); if (b) b.innerHTML = pvBar(); updPvText(); }

  async function translate(text, tl, sl) {
    try {
      const r = await P.fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl || 'auto'}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`);
      if (!r.ok) throw new Error('http');
      const j = await r.json();
      const out = (j[0] || []).map(x => x[0]).join('');
      if (out) return out;
    } catch (e) {}
    const r2 = await P.fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sl && sl !== 'auto' ? sl : 'Autodetect'}|${tl}`);
    const j2 = await r2.json();
    const t2 = j2 && j2.responseData && j2.responseData.translatedText;
    if (!t2) throw new Error('fail');
    return t2;
  }

  const eyeBtn = (act, on, key) => `<button class="fm-ib sm" data-act="${act}" ${key ? `data-key="${esc(key)}"` : ''}>${on ? IC.eyeoff : IC.eye}</button>`;

  /* ----- 字体库 ----- */
  const tagOf = { url: '链接', css: 'CSS', html: 'HTML', file: '本地' };
  let selMode = false, exScope = 'all', exSel = new Set(), exq = '', tq = '';
  const selIds = new Set(), catEdit = new Set();

  function fontLoadStatus(value, font = langEntry(value)) {
    if (!font) return '';
    if (loading.has(font.id)) return '<span>加载中…</span>';
    const error = errs.get(font.id);
    if (error) return `<span class="bad">${esc(error)}</span> <button type="button" class="fm-mini" data-act="fretry" data-val="${esc(value)}">重新加载</button>`;
    if (lazyKind(font) && loaded.has(font.id) && !famOf(font).length) return '<span>未检测到字体名</span>';
    return '';
  }
  function previewStatus(value, font) {
    return `<div class="fm-li-st" data-font-status="${esc(value)}" aria-live="polite">${fontLoadStatus(value, font)}</div>`;
  }
  function fontRow(f) {
    const open = libOpen.has(f.id), editing = nameEdit.has(f.id), sel = selIds.has(f.id);
    const ck = selMode ? `<span class="fm-ck ${sel ? 'on' : ''}">${sel ? IC.check : ''}</span>` : '';
    const tools = (open && !selMode) ? `<button class="fm-ib sm" data-act="nedit">${IC.edit}</button><button class="fm-ib sm dng" data-act="del">${IC.bin}</button>` : '';
    const head = `<div class="fm-lrow" data-act="lopen">${ck}<span class="nm">${esc(f.name)}</span><span class="fm-tag">${tagOf[f.kind]}</span>${tools}${selMode ? '' : (open ? IC.chevU : IC.chevD)}</div>`;
    if (!open || selMode) return `<div class="fm-li" data-id="${f.id}">${head}</div>`;
    previewFont(f);
    const guess = (f.kind === 'css' || f.kind === 'html') && (!lazyKind(f) || loaded.has(f.id)) && !(f.fams && f.fams.length)
      ? `<input type="text" class="fm-guess" placeholder="CSS 中的 font-family 名称" value="${esc(f.famGuess || '')}" style="margin:.4em 0 .3em">` : '';
    const ned = editing ? `<div class="fm-ned"><input type="text" class="fm-nm" value="${esc(f.name)}" placeholder="字体名称" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="nsave">保存</button><button class="fm-sbtn" data-act="nclear">清空</button></div>` : '';
    return `<div class="fm-li" data-id="${f.id}">${head}<div class="fm-lbody">${ned}
      <div class="fm-pvt" data-pv="1" data-fv="f:${f.id}" style="font-family:${fam1('f:' + f.id)}">${esc(sampleText())}</div>
      ${previewStatus('f:' + f.id, f)}${guess}</div></div>`;
  }
  function libList() {
    const kw = lq.trim().toLowerCase();
    const list = S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw));
    if (!S.fonts.length) return `<div class="fm-card"><div class="fm-empty">暂无字体</div></div>`;
    const nf = `<div class="fm-card"><div class="fm-empty">Not Found</div></div>`;
    if (!S.cats.length) return list.length ? `<div class="fm-card">${list.map(fontRow).join('')}</div>` : nf;
    const secs = [...S.cats.map(c => ({ c, list: list.filter(f => f.cat === c.id) })), { c: null, list: list.filter(f => !f.cat) }];
    let h = '';
    for (const sc of secs) {
      if (kw && !sc.list.length) continue;
      const id = sc.c ? sc.c.id : '';
      const fold = S.ui.fold['c:' + (id || '_')] && !kw;
      const tools = (sc.c && !fold) ? `<button class="fm-ib sm" data-act="cedit">${IC.edit}</button><button class="fm-ib sm dng" data-act="cdel">${IC.bin}</button>` : '';
      h += `<div class="fm-cat" data-cid="${id}"><div class="fm-chd" data-act="cfold"><span class="nm">${esc(sc.c ? sc.c.name : '未分类')}</span><span class="fm-cnt">${sc.list.length}</span>${tools}${fold ? IC.chevR : IC.chevD}</div>`;
      if (sc.c && catEdit.has(id)) h += `<div class="fm-ned"><input type="text" class="fm-cn" value="${esc(sc.c.name)}" placeholder="分类名称" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="csave">保存</button><button class="fm-sbtn" data-act="cclear">清空</button></div>`;
      if (!fold) h += `<div class="fm-card">${sc.list.length ? sc.list.map(fontRow).join('') : '<div class="fm-empty">暂无字体</div>'}</div>`;
      h += `</div>`;
    }
    return h || nf;
  }
  const visFonts = () => { const kw = lq.trim().toLowerCase(); return S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw)); };
  const toolsHTML = () => `<button class="fm-mini" data-act="exopen">导出</button><button class="fm-mini" data-act="selmode">${selMode ? '完成' : '整理'}</button><button class="fm-mini" data-act="catnew">新建分类</button>${selMode ? `<span class="sp"></span><span class="fm-sub" style="margin:0">已选 ${selIds.size}</span><button class="fm-mini" data-act="selall">${(() => { const v = visFonts(); return v.length && v.every(f => selIds.has(f.id)) ? '全不选' : '全选'; })()}</button><button class="fm-mini" data-act="mvopen">移入分类</button><button class="fm-mini" data-act="seldel" style="color:var(--dng)">删除</button>` : ''}`;
  function bRow(p) {
    const val = 'p:' + p[0], open = pvOpen.has(val);
    const font = BI.get(p[0]);
    if (open) previewFont(font);
    const head = `<div class="fm-lrow" data-act="bpv" data-val="${val}"><span class="nm">${esc(p[1])}</span>${open ? `<button class="fm-ib sm dng" data-act="bdel" data-val="${val}">${IC.bin}</button>` : ''}${open ? IC.chevU : IC.chevD}</div>`;
    if (!open) return `<div class="fm-li">${head}</div>`;
    return `<div class="fm-li">${head}<div class="fm-lbody"><div class="fm-pvt" data-pv="1" data-fv="${val}" style="font-family:${fam1(val)}">${esc(sampleText())}</div>${previewStatus(val, font)}</div></div>`;
  }
  function blistHTML() {
    const kw = lq.trim().toLowerCase();
    if (S.ui.fold.libBuiltin && !kw) return '';
    const list = visiblePresets().filter(p => !kw || p[1].toLowerCase().includes(kw));
    return list.length ? `<div class="fm-card">${list.map(bRow).join('')}</div>` : '';
  }
  const refreshB = () => { const b = $('#fm-blist'); if (b) b.innerHTML = blistHTML(); };
  const refreshLib = () => { refreshB(); const l = $('#fm-llist'); if (l) l.innerHTML = libList(); const t = $('#fm-tools'); if (t) t.innerHTML = toolsHTML(); schedulePreviewRelease(); };

  /* ----- 字体配方：保存 / 改名 / 删除 / 使用，并可绑定到酒馆主题 ----- */
  const recEdit = new Set(); let recName = '';
  const boundOf = n => { const b = S.bind[n]; if (!b) return null; if (String(b).startsWith('font:')) return { name: '字体 · ' + fontName(b.slice(5)) }; return S.recipes.find(r => r.id === b) || null; };
  const inUse = r => !!(S.use && S.use.id === r.id && S.use.theme === curTheme());
  const snapNow = () => JSON.parse(JSON.stringify({ g: S.g, cx: S.cx, colors: S.colors, fx: S.fx, eye: S.eye }));
  function applyRecipe(d) {
    d = d || {};
    for (const k of GROUPS) {
      S.g[k] = Object.assign(newGroup(), d.g && d.g[k]);
      S.g[k].sbFamily = statusFontValue(S.g[k].sbFamily);
    }
    for (const k of CKEYS) S.cx[k] = Object.assign(newCx(), d.cx && d.cx[k]);
    S.colors = Object.assign(Object.fromEntries(CKEYS.map(k => [k, ''])), d.colors);
    for (const k of STYLE_KEYS) S.fx[k] = Object.assign(newFx(), d.fx && d.fx[k]);
    S.eye = !!d.eye; apply();
    recordFeatureDiag('preset', { outcome: 'applied' });
  }
  const uniqName = base => { let n = base, i = 2; while (S.recipes.some(r => r.name === n)) n = base + ' ' + (i++); return n; };
  function recipeListHTML() {
    if (!S.recipes.length) return `<div class="fm-card"><div class="fm-empty">暂无配方</div></div>`;
    return `<div class="fm-svl">` + S.recipes.map(r => recEdit.has(r.id)
      ? `<div class="fm-rec" data-id="${r.id}"><div class="fm-ned"><input type="text" class="fm-rn" value="${esc(r.name)}" placeholder="配方名称" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="rnsave">保存</button><button class="fm-sbtn" data-act="rnclear">清空</button></div></div>`
      : `<div class="fm-sv fm-rec ${inUse(r) ? 'on' : ''}" data-id="${r.id}" data-act="ruse"><span class="t">${esc(r.name)}</span>${inUse(r) ? '<button class="fm-mini" data-act="runuse">取消</button>' : ''}<button class="fm-ib" data-act="rren">${IC.edit}</button><button class="fm-ib dng" data-act="rdel">${IC.bin}</button></div>`).join('') + `</div>`;
  }
  function recipeSec() {
    const folded = S.ui.fold.recipe;
    const h = `<div class="fm-gh fold" data-act="fold" data-k="recipe"><span>字体配方 · ${S.recipes.length}</span>${folded ? IC.chevR : IC.chevD}</div>`;
    if (folded) return h;
    return h + `<div class="fm-hint">配方保存当前的字体、字号、粗细、颜色和文字效果。点击配方即可使用到当前页面。</div>
      <div class="fm-prow"><input type="text" id="fm-rname" placeholder="配方名称，留空自动命名" value="${esc(recName)}" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="rsave">保存当前</button></div><div id="fm-rlist">${recipeListHTML()}</div>`;
  }
  const refreshRec = () => { const l = $('#fm-rlist'); if (l) l.innerHTML = recipeListHTML(); const t = $('#fm-tlist'); if (t) t.innerHTML = themeListHTML(); };
  function askBind(th) {
    cfm = null; const cur = boundOf(th);
    mask.innerHTML = `<div class="fm-dlg"><div class="t">绑定</div><div class="m">${esc(th)}${cur ? '\n当前：' + esc(cur.name) : ''}</div><div class="fm-mvl"><button data-act="bfont" data-th="${esc(th)}">仅绑定字体</button><button data-act="brec" data-th="${esc(th)}">绑定字体配方</button></div><div class="b col">${cur ? `<button class="dng" data-act="bun" data-th="${esc(th)}">解除绑定</button>` : ''}<button data-act="cno">取消</button></div></div>`;
    mask.hidden = false;
  }
  function askBindRec(th) {
    cfm = null; const cur = boundOf(th);
    mask.innerHTML = `<div class="fm-dlg"><div class="t">绑定字体配方</div><div class="m">${esc(th)}${cur ? '\n当前：' + esc(cur.name) : ''}</div><div class="fm-mvl"><button data-act="bnow" data-th="${esc(th)}">绑定当前配方</button>${S.recipes.map(r => `<button data-act="bto" data-th="${esc(th)}" data-id="${r.id}">${esc(r.name)}</button>`).join('')}</div><div class="b col">${cur ? `<button class="dng" data-act="bun" data-th="${esc(th)}">解除绑定</button>` : ''}<button data-act="bback" data-th="${esc(th)}">返回</button></div></div>`;
    mask.hidden = false;
  }
  function themeListHTML() {
    const names = themeNames(), cur = curTheme(), kw = tq.trim().toLowerCase();
    if (!names.length) return `<div class="fm-card"><div class="fm-empty">未检测到酒馆主题</div></div>`;
    const list = names.filter(n => !kw || n.toLowerCase().includes(kw));
    if (!list.length) return `<div class="fm-card"><div class="fm-empty">Not Found</div></div>`;
    const row = n => { const r = boundOf(n); return `<div class="fm-prw" data-act="tbind" data-th="${esc(n)}" style="cursor:pointer"><span class="fm-pl">${esc(n)}${n === cur ? '<i>当前</i>' : ''}</span><span class="fm-bf">${r ? esc(r.name) : ''}</span>${IC.chevR}</div>`; };
    const sec = (t, arr) => arr.length ? `<div class="fm-gh"><span>${t} · ${arr.length}</span></div><div class="fm-card">${arr.map(row).join('')}</div>` : '';
    return sec('已绑定', list.filter(n => boundOf(n))) + sec('未绑定', list.filter(n => !boundOf(n)));
  }
  function themeSec() {
    const folded = S.ui.fold.theme;
    const h = `<div class="fm-gh fold" data-act="fold" data-k="theme"><span>主题绑定 · ${themeNames().length}</span>${folded ? IC.chevR : IC.chevD}</div>`;
    if (folded) return h;
    return h + `<div class="fm-srow">${searchBox('fm-tq', tq, '搜索主题', 'tq')}</div><div id="fm-tlist">${themeListHTML()}</div>`;
  }

  function tabFonts() {
    const kinds = [['url', '链接'], ['css', 'CSS'], ['html', 'HTML'], ['file', '本地']];
    let form;
    if (impKind === 'file') form = `<div class="fm-drop" data-act="pickfile">${IC.upload}<b>从本地上传</b><span class="fmt">支持导入TTF • OTF • WOFF • WOFF2文件</span><span class="fmt">支持导入JSON文件</span></div>`;
    else {
      const nmPh = { url: '字体名称，每行一个，与链接对应，留空使用默认', css: '字体名称，每行一个，与CSS对应，留空使用默认', html: '字体名称，每行一个，与HTML对应，留空使用默认' }[impKind];
      const field = impKind === 'url'
        ? `<textarea class="s" id="fm-imp-url" placeholder="上传字体链接，每行一个，可批量上传" spellcheck="false" autocapitalize="off">${esc(dr.url)}</textarea>`
        : impKind === 'css'
          ? `<textarea id="fm-imp-css" placeholder="@font-face / @import 代码，或 CSS 链接，可批量上传" spellcheck="false">${esc(dr.css)}</textarea>`
          : `<textarea id="fm-imp-html" placeholder="&lt;link href=&quot;…&quot; rel=&quot;stylesheet&quot;&gt;，可批量上传" spellcheck="false">${esc(dr.html)}</textarea>`;
      form = `${field}<textarea class="s" id="fm-imp-name" placeholder="${nmPh}" spellcheck="false" style="margin-top:.5em">${esc(dr.name)}</textarea><button class="fm-pri" data-act="add">${IC.plus}添加</button>`;
    }
    const folded = S.ui.fold.libMine && !lq.trim();
    const allOpen = S.fonts.length > 0 && S.fonts.every(f => libOpen.has(f.id));
    const bFold = S.ui.fold.libBuiltin && !lq.trim();
    const mine = folded ? '' : `<div class="fm-srow">${searchBox('fm-lq', lq, '搜索', 'lq')}<button class="fm-ebtn" data-act="lexp">${allOpen ? '收起' : '展开'}</button></div>
      <div id="fm-pvbar">${pvBar()}</div>
      <div class="fm-gh fold" data-act="fold" data-k="libBuiltin"><span>内置字体 · ${visiblePresets().length}</span>${bFold ? IC.chevR : IC.chevD}</div>
      <div id="fm-blist">${blistHTML()}</div>
      <div class="fm-gh fold" data-act="fold" data-k="fontList"><span>我的字体 · ${S.fonts.length}</span>${S.ui.fold.fontList ? IC.chevR : IC.chevD}</div>
      ${S.ui.fold.fontList ? '' : `<div class="fm-tools" id="fm-tools">${toolsHTML()}</div><div id="fm-llist">${libList()}</div>`}`;
    return `<div class="fm-links"><a href="https://fonts.zeoseven.com" target="_blank" rel="noopener">ZeoSeven${IC.ext}</a><a href="https://fonts.google.com" target="_blank" rel="noopener">Google Fonts${IC.ext}</a></div>
      <div class="fm-card pad">${seg(kinds, 'kind', impKind)}${form}<div class="fm-msg ${impType}">${esc(impMsg)}</div></div>
      <div class="fm-gh fold" data-act="fold" data-k="libMine"><span>字体 · ${visiblePresets().length + S.fonts.length}</span>${S.ui.fold.libMine ? IC.chevR : IC.chevD}</div>${mine}${recipeSec()}${themeSec()}`;
  }

  /* ----- 字体库导出 / 分类 / 打包 ----- */
  const b64 = buf => { let t = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return P.btoa(t); };
  const unb64 = t => { const bin = P.atob(t), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
  const fname = t => `Pie字体管理-${t}-${new Date().toISOString().slice(0, 10)}.json`;
  const tick = () => new Promise(r => P.setTimeout(r, 0));
  /* 分块转 base64 并分段写入 Blob，避免一次性拼出巨大的字符串（大字体文件会把手机浏览器撑爆，表现为卡住后页面自动刷新） */
  async function fileToParts(v, push) {
    const size = v.size != null ? v.size : v.byteLength, STEP = 3 * 8192;
    const isBlob = typeof v.arrayBuffer === 'function';
    for (let i = 0; i < size; i += STEP) {
      let u;
      if (isBlob) u = new Uint8Array(await v.slice(i, Math.min(size, i + STEP)).arrayBuffer());
      else if (ArrayBuffer.isView(v)) u = new Uint8Array(v.buffer, v.byteOffset + i, Math.min(STEP, size - i));
      else u = new Uint8Array(v, i, Math.min(STEP, size - i));
      push(P.btoa(String.fromCharCode.apply(null, u)));
      if ((i / STEP) % 16 === 15) await tick();
    }
  }
  async function packBlob(head, list, keepCat, onProg) {
    const parts = []; let buf = '';
    const push = t => { buf += t; if (buf.length >= (1 << 20)) { parts.push(buf); buf = ''; } };
    push(JSON.stringify(head).slice(0, -1) + ',"fonts":[');
    let n = 0;
    for (const f of list) {
      const o = JSON.parse(JSON.stringify(f));
      if (!keepCat) { const c = S.cats.find(x => x.id === f.cat); if (c) o.catName = c.name; delete o.cat; }
      let v = null;
      if (f.kind === 'file') { v = mem.get(f.id); if (!v) { try { v = await idbGet(f.id); } catch (e) {} } }
      const js = JSON.stringify(o);
      if (n++) push(',');
      if (v) { push(js.slice(0, -1) + ',"data":"'); await fileToParts(v, push); push('"}'); }
      else push(js);
      if (onProg) onProg(n, list.length);
      await tick();
    }
    push(']}'); if (buf) parts.push(buf);
    return new P.Blob(parts, { type: 'application/json' });
  }
  async function packFonts(list, keepCat) {
    const out = [];
    for (const f of list) {
      const o = JSON.parse(JSON.stringify(f));
      if (!keepCat) { const c = S.cats.find(x => x.id === f.cat); if (c) o.catName = c.name; delete o.cat; }
      if (f.kind === 'file') {
        let v = mem.get(f.id); if (!v) { try { v = await idbGet(f.id); } catch (e) {} }
        if (v) o.data = b64(v.arrayBuffer ? await v.arrayBuffer() : v);
      }
      out.push(o);
    }
    return out;
  }
  /* 打包完成后弹出「保存」按钮：由用户亲手点击来触发下载，手机浏览器 / 内置浏览器才不会拦截 */
  let packing = false, lastPack = null;
  function dropPack() { if (lastPack) { try { P.URL.revokeObjectURL(lastPack.url); } catch (x) {} lastPack = null; } }
  function showPack(name, blob) {
    dropPack();
    lastPack = { name, blob, url: P.URL.createObjectURL(blob) };
    recordFeatureDiag('backup-export', { outcome: 'packed', bytes: blob.size });
    const mb = blob.size / 1048576, sz = mb >= 1 ? mb.toFixed(1) + ' MB' : Math.max(1, Math.round(blob.size / 1024)) + ' KB';
    let canShare = false;
    try { canShare = !!(P.navigator.canShare && P.navigator.share && P.navigator.canShare({ files: [new P.File([blob], name, { type: 'application/json' })] })); } catch (x) {}
    mask.innerHTML = `<div class="fm-dlg"><div class="t">打包完成</div><div class="m">${esc(name)}<br>${sz}</div><div class="b col"><button class="ok" data-act="dlsave">保存文件</button>${canShare ? '<button data-act="dlshare">分享 / 存到文件</button>' : ''}<button data-act="cno">关闭</button></div></div>`;
    mask.hidden = false;
  }
  function savePack() {
    if (!lastPack) return;
    const a = doc.createElement('a'); a.href = lastPack.url; a.download = lastPack.name; a.style.display = 'none'; doc.body.appendChild(a); a.click(); a.remove();
    recordFeatureDiag('backup-export', { outcome: 'download-requested' });
  }
  async function sharePack() {
    if (!lastPack) return;
    try {
      await P.navigator.share({ files: [new P.File([lastPack.blob], lastPack.name, { type: 'application/json' })] });
      recordFeatureDiag('backup-export', { outcome: 'shared' });
    } catch (e) {
      recordFeatureDiag('backup-export', { outcome: e?.name === 'AbortError' ? 'cancelled' : 'share-failed' });
      if (e?.name !== 'AbortError') toast('分享失败，请改用「保存文件」');
    }
  }
  const packErr = e => { packing = false; recordFeatureDiag('backup-export', { outcome: 'failed' }); try { console.error('[字体管理] 导出失败', e); } catch (x) {} toast('导出失败：' + ((e && e.message) || '内存不足或文件过大，请减少选择数量后分批导出'), 5000); };
  let packBad = [];
  async function addPacked(arr, keepCat, strict) {
    let n = 0; packBad = [];
    if (strict) await ensureSigs();
    const dd = dupSets();
    for (const o of arr) {
      if (!o || !o.kind || !o.id) continue;
      const e = Object.assign({}, o), data = e.data, cn = e.catName; delete e.data; delete e.catName;
      if (S.fonts.some(f => f.id === e.id)) { if (strict) packBad.push(`${e.name || '字体'}：该字体已存在`); continue; }
      if (strict) {
        if (e.kind === 'file' && data && !e.sig) { try { e.sig = fileSig(unb64(data)); } catch (x) {} }
        const why = dupWhy(e, dd); if (why) { packBad.push(`${e.name || '字体'}：${why}`); continue; }
        dupAdd(e, dd);
      }
      if (!keepCat) {
        e.cat = '';
        if (cn) { let c = S.cats.find(x => x.name === cn); if (!c) { c = { id: uid(), name: cn }; S.cats.push(c); } e.cat = c.id; }
      }
      if (e.kind === 'file') {
        if (!data) continue;
        const buf = unb64(data); try { await idbPut(e.id, buf); } catch (x) { mem.set(e.id, buf); recordFeatureDiag('font-storage', { outcome: 'memory-only' }); }
      }
      S.fonts.push(e); if (!lazyKind(e)) await ensureMounted(e); n++;
    }
    recordFeatureDiag('font-pack-import', { imported: n, skipped: arr.length - n });
    save(); apply(); return n;
  }
  function removeFont(e) {
    if (streamDiag) recordFeatureDiag('font-remove', { source: diagFontKind(e) });
    unmount(e); if (e.kind === 'file') idbDel(e.id).catch(() => {});
    S.fonts = S.fonts.filter(f => f.id !== e.id);
    for (const k of GROUPS) {
      if (S.g[k].family === 'f:' + e.id) S.g[k].family = '';
      if (S.g[k].sbFamily === 'f:' + e.id) S.g[k].sbFamily = '';
      for (const recipe of S.recipes) {
        const group = recipe.data?.g?.[k];
        if (group?.sbFamily === 'f:' + e.id) group.sbFamily = '';
      }
    }
    for (const k of CKEYS) if (S.cx[k].family === 'f:' + e.id) S.cx[k].family = '';
    for (const k in S.bind) if (S.bind[k] === 'f:' + e.id) delete S.bind[k];
    if (S.ui.pf === 'f:' + e.id) S.ui.pf = '';
    theme();
    libOpen.delete(e.id); nameEdit.delete(e.id); selIds.delete(e.id);
  }
  function exListHTML() {
    const kw = exq.trim().toLowerCase(), list = S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw));
    return list.length ? list.map(f => `<div class="fm-exi" data-act="exchk" data-id="${f.id}"><span class="fm-ck ${exSel.has(f.id) ? 'on' : ''}">${exSel.has(f.id) ? IC.check : ''}</span><span class="nm">${esc(f.name)}</span><span class="fm-tag">${tagOf[f.kind]}</span></div>`).join('') : '<div class="fm-empty">Not Found</div>';
  }
  const exCount = () => `已选 ${exSel.size} / ${S.fonts.length}`;
  function openExport() {
    if (!S.fonts.length) { toast('字体库是空的'); return; }
    exSel = new Set(S.fonts.map(f => f.id)); exq = ''; cfm = null;
    mask.innerHTML = `<div class="fm-dlg big"><div class="t">导出字体</div>${searchBox('fm-exq', '', '搜索字体', 'exq')}
      <div class="fm-exh"><button class="fm-mini" data-act="exall">全选</button><button class="fm-mini" data-act="exnone">全不选</button><span class="sp" id="fm-exn">${exCount()}</span></div>
      <div class="fm-exl" id="fm-exl">${exListHTML()}</div>
      <div class="b"><button data-act="cno">取消</button><button class="ok" data-act="exgo">导出</button></div></div>`;
    mask.hidden = false;
  }
  async function exportFonts() {
    const list = S.fonts.filter(f => exSel.has(f.id)); if (!list.length) { toast('没有选中字体'); return; }
    if (packing) { toast('正在打包，请稍候…'); return; }
    packing = true;
    try {
      toast('正在打包…', 60000);
      const blob = await packBlob({ fmType: 'pie-fonts', version: 1 }, list, false, (n, t) => toast(`正在打包 ${n}/${t}…`, 60000));
      packing = false; closeAsk(); toast(`已打包 ${list.length} 个字体`); showPack(fname('字体库'), blob);
    } catch (e) { packErr(e); }
  }
  function askMove() {
    if (!selIds.size) { toast('请先选择字体'); return; }
    cfm = null;
    mask.innerHTML = `<div class="fm-dlg"><div class="t">移入分类 · ${selIds.size} 个字体</div><div class="fm-mvl"><button data-act="mvto" data-id="">未分类</button>${S.cats.map(c => `<button data-act="mvto" data-id="${c.id}">${esc(c.name)}</button>`).join('')}</div>
      <div class="fm-ned"><input type="text" id="fm-newcat" placeholder="新分类名称" autocomplete="off"><button class="fm-sbtn" data-act="mvnew">创建并移入</button></div>
      <div class="b"><button data-act="cno">取消</button></div></div>`;
    mask.hidden = false;
  }
  function moveSel(cid) {
    S.fonts.forEach(f => { if (selIds.has(f.id)) f.cat = cid; });
    selIds.clear(); closeAsk(); save(); render(); toast('已移入分类');
  }
  function askCatDel(id) {
    const c = S.cats.find(x => x.id === id); if (!c) return;
    const n = S.fonts.filter(f => f.cat === id).length; cfm = null;
    mask.innerHTML = `<div class="fm-dlg"><div class="t">删除分类</div><div class="m">「${esc(c.name)}」里有 ${n} 个字体。</div><div class="b col"><button class="ok" data-act="cdelonly" data-id="${id}">只删除分类，字体保留</button><button class="dng" data-act="cdelall" data-id="${id}">删除分类和其中的字体</button><button data-act="cno">取消</button></div></div>`;
    mask.hidden = false;
  }

  /* ----- 导入导出（整个脚本 / 当前配方） ----- */
  async function exportScope(scope) {
    if (packing) { toast('正在打包，请稍候…'); return; }
    packing = true;
    try {
      toast('正在打包…', 60000);
      const prog = (n, t) => toast(`正在打包 ${n}/${t}…`, 60000);
      let blob, name;
      if (scope === 'all') {
        const st = JSON.parse(JSON.stringify(S)); st.fonts = [];
        blob = await packBlob({ fmType: 'pie-fm', kind: 'all', version: 1, state: st }, S.fonts, true, prog); name = fname('全部');
      } else {
        const refs = new Set();
        [...GROUPS.flatMap(k => [S.g[k].family, S.g[k].sbFamily]), ...CKEYS.map(k => S.cx[k].family)].forEach(v => { if (v && v.startsWith('f:')) refs.add(v.slice(2)); });
        const used = S.fonts.filter(f => refs.has(f.id));
        blob = await packBlob({ fmType: 'pie-fm', kind: 'recipe', version: 1, recipe: JSON.parse(JSON.stringify({ g: S.g, cx: S.cx, colors: S.colors, fx: S.fx, eye: S.eye })) }, used, false, prog); name = fname('配方');
      }
      packing = false; toast('已打包'); showPack(name, blob);
    } catch (e) { packErr(e); }
  }
  async function doImportAll(j) {
    S.fonts.forEach(e => { unmount(e); if (e.kind === 'file') idbDel(e.id).catch(() => {}); });
    S = loadState(Object.assign({}, j.state, { fonts: [] }));
    pick = null; libOpen.clear(); nameEdit.clear(); catEdit.clear(); selIds.clear(); selMode = false;
    const imported = await addPacked(j.fonts || [], true);
    recordFeatureDiag('backup-import', { scope: 'all', outcome: 'applied', imported });
    apply(); theme(); updEnable(); updBall(); applySize(); placeBall(); save(); render(true); toast('已导入全部内容');
  }
  async function doImportRecipe(j) {
    const r = j.recipe || {};
    for (const k of GROUPS) {
      const group = r.g?.[k];
      if (!group) continue;
      Object.assign(S.g[k], group);
      S.g[k].sbFamily = statusFontValue(group.sbFamily);
    }
    for (const k of CKEYS) Object.assign(S.cx[k], r.cx && r.cx[k]);
    Object.assign(S.colors, r.colors); S.eye = !!r.eye;
    for (const k of STYLE_KEYS) Object.assign(S.fx[k], r.fx && r.fx[k]);
    const imported = await addPacked(j.fonts || [], false);
    recordFeatureDiag('backup-import', { scope: 'recipe', outcome: 'applied', imported });
    apply(); save(); render(); toast('已导入当前配方');
  }
  fileEl2.addEventListener('change', async () => {
    const f = (fileEl2.files || [])[0];
    try {
      if (!f) return;
      const j = JSON.parse(new P.TextDecoder().decode(await readBuf(f)));
      if (!j || j.fmType !== 'pie-fm') throw new Error('不是本脚本导出的配置文件');
      if (j.kind !== exScope) throw new Error(`这是“${j.kind === 'all' ? '全部内容' : '当前配方'}”文件，请切换到对应选项再导入`);
      if (j.kind === 'all') ask('导入全部内容', '将覆盖当前全部设置和字体库。\n确定继续吗？', '导入', true, () => { doImportAll(j); });
      else await doImportRecipe(j);
    } catch (err) {
      recordFeatureDiag('backup-import', { scope: exScope === 'all' ? 'all' : 'recipe', outcome: 'failed' });
      toast((err && err.message) || '导入失败');
    }
    finally { try { fileEl2.value = ''; } catch (x) {} }
  });

  /* ----- 设置 ----- */
  function tabLook() {
    const fb = followVars(), U = S.ui, F = U.fold, bcl = ballCols(fb);
    const bgs = [['gray', '灰白', '#f4f4f5'], ['white', '纯白', '#ffffff'], ['dark', '深色', '#1b1b1d'], ['follow', '跟随酒馆', fb ? fb.bg : '#999999'], ['custom', '自定义', U.custom]];
    const uirow = (k, lb) => `<div class="fm-prw" data-ui="${k}"><span class="fm-pl">${lb}</span><input type="number" inputmode="decimal" step="1" placeholder="${UD[k]}${UNIT[k]}" value="${U[k] ?? ''}"><button class="fm-ib sm" data-act="uirs" data-k="${k}">${IC.reset}</button></div>`;
    const secRow = (k, lb) => `<div class="fm-prw" data-act="fold" data-k="${k}" style="cursor:pointer"><span class="fm-pl">${lb}</span>${F[k] ? IC.chevR : IC.chevD}</div>`;
    const crow = (attr, lb, v, ph, rs, dflt) => `<div class="fm-prw" ${attr}="1"><span class="fm-pl">${lb}</span>${colorCtl(v, ph, dflt)}<button class="fm-ib sm" data-act="${rs}">${IC.reset}</button></div>`;
    const sec = (k, lb, inner) => secRow(k, lb) + (F[k] ? '' : inner);
    const shapes = `<div class="fm-shps">${SHAPES.map(([k, n]) => `<span class="fm-shp ${U.ballShape === k ? 'on' : ''}" data-act="ballshape" data-v="${k}" title="${n}"><svg viewBox="-8 -8 116 116"><g>${ballShapeEl(k)}</g></svg></span>`).join('')}</div>`;
    const ballColorRow = (...args) => U.ballFollow ? '' : crow(...args);
    const colorIn = ballColorRow('data-ballc', '色号', U.ballColor, bcl.bg, 'ballcrs', bcl.bg);
    const borderIn = `<div class="fm-prw"><span class="fm-pl">开启边框</span>${swH('ballborder', U.ballBorder)}</div><div class="${U.ballBorder ? '' : 'fm-dim'}">${ballColorRow('data-ballb', '边框颜色', U.ballBorderColor, bcl.ring, 'ballbcrs', bcl.ring)}</div>`;
    const dotIn = `<div class="fm-prw"><span class="fm-pl">开启圆点</span>${swH('balldoton', U.ballDotOn)}</div><div class="${U.ballDotOn ? '' : 'fm-dim'}">${ballColorRow('data-balld', '激活颜色', U.ballDot, bcl.on, 'balldcrs', bcl.on)}${ballColorRow('data-balldo', '未激活颜色', U.ballDotOff, bcl.off, 'balldocrs', bcl.off)}</div>
      <div class="${U.ballDotOn ? '' : 'fm-dim'}"><div class="fm-prw"><span class="fm-pl">圆点边框</span>${swH('balldotborder', U.ballDotBorder)}</div><div class="${U.ballDotBorder ? '' : 'fm-dim'}">${ballColorRow('data-balldb', '边框颜色', U.ballDotBorderColor, bcl.dotBorder, 'balldbcrs', bcl.dotBorder)}</div></div>`;
    const icons = `<div class="fm-shps">${BICONS.map(([k, n]) => `<span class="fm-ico ${U.ballIcon === k ? 'on' : ''}" data-act="ballicon" data-v="${k}" title="${n}">${ballIconSvg(k, U.ballIconSolid)}</span>`).join('')}</div>` + seg([['hollow', '空心'], ['solid', '实心']], 'iconstyle', U.ballIconSolid ? 'solid' : 'hollow');
    const iconIn = icons + uirow('ballIconSize', '大小') + ballColorRow('data-ballic', '颜色', U.ballIconColor, bcl.icon, 'balliccrs', bcl.icon);
    const pfRow = `<div class="fm-sel" data-act="pick" data-u="pf"><span class="fl">字体</span><span class="fp" style="font-family:${fam1(U.pf)}">${esc(U.pf ? fontName(U.pf) : '系统默认')}</span>${IC.chevR}</div>`;
    return `<div class="fm-lb">面板颜色</div>
      <div class="fm-card"><div class="fm-bgs">${bgs.map(([k, n, c]) => `<div class="fm-bgo ${U.bg === k ? 'on' : ''}" data-act="bg" data-v="${k}"><div class="sq" style="background:${c}"></div>${n}</div>`).join('')}</div>
      ${U.bg === 'custom' ? `<div class="fm-c" style="border-top:1px solid var(--line)"><span class="fm-pl">自定义颜色</span><label class="fm-dot" style="background:${esc(U.custom)};width:2em;height:2em"><input type="color" id="fm-bgc" value="${U.custom}"></label></div>` : ''}</div>
      <div class="fm-lb">面板设置</div>
      <div class="fm-card">${UIP.map(([k, lb]) => uirow(k, lb)).join('')}${uirow('panelTr', '透明度')}</div>
      <div class="fm-lb">面板字体</div>
      ${pfRow}
      <div class="fm-card"><div class="fm-prw" data-fc="1"><span class="fm-pl">字体颜色</span>${colorCtl(U.fc)}<button class="fm-ib sm" data-act="fcrs">${IC.reset}</button></div></div>
      <div class="fm-lb">悬浮球</div>
      <div class="fm-card">
        <div class="fm-prw"><span class="fm-pl">开启悬浮球</span>${swH('ballsw', U.ball && !U.ballHidden)}</div>
        <div class="fm-prw"><span class="fm-pl">跟随 ST 主题</span>${swH('ballfollow', U.ballFollow, '悬浮球跟随 ST 主题')}</div>
        ${sec('ballSizeSec', '大小', uirow('ballSize', '数值'))}
        ${sec('ballShape', '形状', shapes)}
        ${U.ballFollow ? '' : sec('ballColorSec', '球身颜色', colorIn)}
        ${sec('ballTrSec', '透明度', uirow('ballTr', '数值'))}
        ${sec('ballBorderSec', '边框', borderIn)}
        ${sec('ballDotSec', '圆点', dotIn)}
        ${sec('ballIconSec', '中央图标', iconIn)}
      </div>
      <div class="fm-lb">位置</div>
      <div class="fm-card"><div class="fm-prw"><span class="fm-pl">面板位置</span><button class="fm-ib sm" data-act="rspanel">${IC.reset}</button></div>
        <div class="fm-prw"><span class="fm-pl">悬浮球位置</span><button class="fm-ib sm" data-act="rsball">${IC.reset}</button></div></div>
      <div class="fm-lb">备份</div>
      <div class="fm-card pad">${seg([['all', '全部内容'], ['recipe', '当前配方']], 'exscope', exScope)}<div class="fm-btnrow"><button data-act="doexport">导出</button><button data-act="doimport">导入</button></div></div>
      <div class="fm-lb">重置</div>
      <div class="fm-rsb"><button class="fm-btn block" data-act="rs-style">${IC.reset}重置面板样式</button><small>面板颜色、大小、字号、字体、字体颜色</small></div>
      <div class="fm-rsb"><button class="fm-btn block" data-act="rs-font">${IC.reset}重置字体和颜色样式</button><small>排版参数、字体选择、各类文字颜色</small></div>
      <div class="fm-dz"><div class="t">危险操作</div><button class="fm-danger" data-act="rs-all">${IC.trash}<span>清空设置</span></button>
        <small>清空全部设置，并删除字体库中所有字体，无法恢复</small></div>`;
  }

    /* ----- 选择字体 ----- */
  const presetItems = () => visiblePresets().map(p => ({ val: 'p:' + p[0], name: p[1], css: preFam(p[0]) }));
  const mineItems = () => S.fonts.map(f => ({ val: 'f:' + f.id, name: f.name, css: resolveFamily('f:' + f.id), cat: f.cat || '' }));
  function tgGet({ t, k }) {
    if (t === 'l') return S.lang[k] || '';
    if (t === 'b') return String(S.bind[k] || '').startsWith('font:') ? S.bind[k].slice(5) : '';
    if (t === 'u') return S.ui[k] || '';
    if (t === 'c') return S.cx[k].family;
    if (t === 'sb') return S.g[k].sbFamily;
    return S.g[k].sys ? SYSV : S.g[k].family;
  }
  function tgSet({ t, k }, value) {
    if (t === 'l') { if (value) S.lang[k] = value; else delete S.lang[k]; }
    else if (t === 'b') { if (value) S.bind[k] = 'font:' + value; else delete S.bind[k]; }
    else if (t === 'u') S.ui[k] = value;
    else if (t === 'c') S.cx[k].family = value;
    else if (t === 'sb') S.g[k].sbFamily = statusFontValue(value);
    else S.g[k].family = value;
    if (streamDiag) {
      const target = { l: 'language', b: 'theme', u: 'panel', c: 'text-style', sb: 'status-bar', g: 'typography' }[t] || 'typography';
      const scope = (target === 'typography' || target === 'status-bar') && GROUPS.includes(k) ? k : null;
      recordFeatureDiag('font-select', { target, scope, source: diagFontValue(value) });
    }
  }
  function tgName({ t, k }) {
    if (t === 'l') return (FLANGS.find(l => l[0] === k)?.[1] || '') + '字体';
    if (t === 'b') return k;
    if (t === 'u') return '面板字体';
    if (t === 'c') return CITEMS.find(c => c[0] === k)?.[1] || '';
    if (t === 'sb') return GNAME[k] + ' · 状态栏字体';
    return GNAME[k];
  }
  function focusLayoutFont({ t, k }) {
    if (t === 'g') $(`.fm-layout-setting[data-g="${k}"]`)?.focus();
    if (t === 'sb') $(`.fm-layout-setting[data-sb="${k}"]`)?.focus();
  }
  function fiHTML(it, isCur) {
    const open = S.pv.pAll || pvOpen.has(it.val);
    const font = open ? langEntry(it.val) : null;
    if (font) previewFont(font);
    return `<div class="fm-fi ${isCur ? 'sel' : ''} ${open ? 'open' : ''}"><div class="fm-fr"><button type="button" class="fm-choice" aria-pressed="${isCur}" data-act="choose" data-val="${esc(it.val)}"><span class="nm">${esc(it.name)}</span>${isCur ? IC.check : ''}</button>${eyeBtn('pvt', open, it.val)}</div>
      ${open ? `<div class="fm-pvt" data-pv="1" data-fv="${esc(it.val)}" style="font-family:${esc(it.css || 'inherit')}">${esc(sampleText())}</div>${font ? previewStatus(it.val, font) : ''}` : ''}</div>`;
  }
  function fontListHTML() {
    const cur = tgGet(pick), kw = q.trim().toLowerCase();
    const pres = presetItems(), mine = mineItems();
    const match = it => !kw || it.name.toLowerCase().includes(kw);
    let h = '';
    if (cur) {
      let it = [...pres, ...mine].find(x => x.val === cur);
      if (!it && cur.startsWith('p:') && PRE_MAP[cur.slice(2)]) { const p = PRE_MAP[cur.slice(2)]; it = { val: cur, name: p[1], css: preFam(p[0]) }; }
      if (it && match(it)) h += `<div class="fm-gh"><span>当前使用</span></div>` + fiHTML(it, true);
    }
    const sec = (key, title, arr) => {
      const list = arr.filter(it => it.val !== cur && match(it)); if (!list.length) return '';
      const folded = S.ui.fold[key] && !kw;
      return `<div class="fm-gh fold" data-act="fold" data-k="${key}"><span>${title} · ${list.length}</span>${folded ? IC.chevR : IC.chevD}</div>` + (folded ? '' : list.map(it => fiHTML(it, false)).join(''));
    };
    h += sec('builtin', '内置字体', pres);
    {
      const list = mine.filter(it => it.val !== cur && match(it));
      if (list.length) {
        const folded = S.ui.fold.mine && !kw;
        h += `<div class="fm-gh fold" data-act="fold" data-k="mine"><span>我的字体 · ${list.length}</span>${folded ? IC.chevR : IC.chevD}</div>`;
        if (!folded) {
          if (!S.cats.length) h += list.map(it => fiHTML(it, false)).join('');
          else {
            const groups = [...S.cats.map(c => ({ id: c.id, name: c.name })), { id: '', name: '未分类' }];
            for (const gp of groups) {
              const gl = list.filter(it => (it.cat || '') === gp.id); if (!gl.length) continue;
              const fk = 'pc:' + (gp.id || '_'), gf = S.ui.fold[fk] && !kw;
              h += `<div class="fm-gh fold" data-act="pcfold" data-k="${fk}" style="margin-left:.7em"><span>${esc(gp.name)} · ${gl.length}</span>${gf ? IC.chevR : IC.chevD}</div>` + (gf ? '' : gl.map(it => fiHTML(it, false)).join(''));
            }
          }
        }
      }
    }
    return h || '<div class="fm-empty">没有匹配的字体</div>';
  }
  function pickerView() {
    return `<div class="fm-pk"><button class="fm-ib" data-act="pkback" aria-label="退出字体选择">${IC.back}</button><span class="fm-pkt">选择字体 · ${esc(tgName(pick))}</span><button class="fm-ib" data-act="pkreset" aria-label="清除所选字体" title="清除所选字体">${IC.reset}</button></div>
      <div class="fm-srow">${searchBox('fm-q', q, '搜索', 'q')}${eyeBtn('pall', S.pv.pAll)}</div>
      <div id="fm-pvbar">${pvBar()}</div>
      <div id="fm-flist">${fontListHTML()}</div>`;
  }
  function render(resetScroll) {
    const st = body.scrollTop;
    const disclosure = body.querySelector('details[data-typography]');
    if (disclosure?.open) openTypography.add(disclosure.dataset.typography);
    else if (disclosure) openTypography.delete(disclosure.dataset.typography);
    body.innerHTML = pick ? pickerView() : ({ type: tabType, color: tabColor, fonts: tabFonts, look: tabLook }[S.tab] || tabType)();
    $$('.fm-tabs>button').forEach(button => {
      const active = button.dataset.v === S.tab && !pick;
      button.classList.toggle('on', active);
      button.setAttribute('aria-pressed', active);
    });
    body.scrollTop = resetScroll ? 0 : st;
    schedulePreviewRelease();
  }
  function refreshAfterFont() {
    if (panel.style.display !== 'flex') return;
    const ae = SR.activeElement;
    if (pick) { $$('.fm-pvt[data-fv]').forEach(n => { n.style.fontFamily = resolveFamily(n.dataset.fv) || 'inherit'; }); }
    else if (S.tab === 'fonts') { const l = $('#fm-llist'); if (l && !(ae && l.contains(ae))) l.innerHTML = libList(); refreshB(); $$('.fm-pvt[data-fv]').forEach(n => { n.style.fontFamily = resolveFamily(n.dataset.fv) || 'inherit'; }); }
    $$('.fm-li-st[data-font-status]').forEach(node => {
      const html = fontLoadStatus(node.dataset.fontStatus);
      if (node.innerHTML !== html) node.innerHTML = html;
    });
  }
  function updEnable() {
    const toggle = $('[data-act="toggle"]');
    toggle.classList.toggle('on', S.enabled);
    toggle.setAttribute('aria-checked', S.enabled);
    btn.classList.toggle('on', S.enabled);
  }
  function updBall() {
    btn.innerHTML = `<svg class="bgs" viewBox="0 0 100 100" preserveAspectRatio="none"><g>${ballShapeEl(S.ui.ballShape)}</g></svg>` + ballIconSvg(S.ui.ballIcon, S.ui.ballIconSolid) + (S.ui.ballDotOn ? '<i></i>' : '');
    btn.classList.toggle('nb', S.ui.ballBorder === false);
    btn.classList.toggle('ndb', S.ui.ballDotBorder === false);
    btn.style.setProperty('--bs', uiVal('ballSize') + 'px');
    btn.style.setProperty('--bis', uiVal('ballIconSize') + '%');
    btn.style.setProperty('--bop', 1 - clamp(uiVal('ballTr'), 0, 90) / 100);
    btn.style.display = (S.ui.ball && !S.ui.ballHidden) ? 'flex' : 'none';
  }

  /* ========== 添加字体 ========== */
  const nameFromUrl = u => { try { const m = /[?&]family=([^:&;]+)/i.exec(u); if (m) return decodeURIComponent(m[1].replace(/\+/g, ' ')); return decodeURIComponent(u.split('#')[0].split('?')[0].split('/').pop()).replace(/\.[a-z0-9]+$/i, '') || '字体'; } catch (e) { return '字体'; } };
  const splitCss = text => {
    const re = /@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?[^;]*;/gi;
    const links = [...text.matchAll(re)].map(m => m[1]);
    const rest = text.replace(re, '').trim();
    return { links, styles: rest ? [rest] : [] };
  };
  const isCssUrl = u => /\.css(\?|#|$)/i.test(u) || /fonts\.googleapis\.com\/css|fonts\.zeoseven\.com/i.test(u);
  function setMsg(t, type) { impMsg = t; impType = type || ''; const m = $('.fm-msg'); if (m) { m.textContent = t; m.className = 'fm-msg ' + (type || ''); } }
  const mkE = (kind, extra) => Object.assign({ id: uid(), kind, name: '', def: '', auto: true }, extra);

  function cssEntries(links, styles, kind) {
    const out = [];
    const text = styles.join('\n');
    const blocks = [...text.matchAll(/@font-face\s*\{[^}]*\}/gi)].map(m => m[0]);
    if (links.length && blocks.length) {
      /* 同时有链接和 @font-face：合并为一份字体 */
      const fams = [...new Set(blocks.map(b => famsFromText(b)[0]).filter(Boolean))];
      const e = mkE(kind, { links: [...links], styles: [blocks.join('\n')], fams, famGuess: '' });
      e.def = fams[0] || nameFromUrl(links[0]); e.name = e.def; return [e];
    }
    for (const l of links) { const e = mkE(kind, { links: [l], styles: [], fams: [], famGuess: '' }); e.def = nameFromUrl(l); e.name = e.def; out.push(e); }
    if (blocks.length) {
      const grp = new Map();
      for (const b of blocks) { const f = famsFromText(b)[0] || '字体'; if (!grp.has(f)) grp.set(f, []); grp.get(f).push(b); }
      for (const [f, arr] of grp) { const e = mkE(kind, { links: [], styles: [arr.join('\n')], fams: [f], famGuess: '' }); e.def = f; e.name = f; out.push(e); }
    } else if (!links.length && text.trim()) {
      const e = mkE(kind, { links: [], styles: [text], fams: [], famGuess: '' }); e.def = '字体 ' + (S.fonts.length + 1); e.name = e.def; out.push(e);
    }
    return out;
  }
  function entriesFromString(t) {
    t = String(t || '').trim(); if (!t) return [];
    { const dm = /^data:text\/css(?:;charset=[^;,]+)?(;base64)?,([\s\S]*)$/i.exec(t);
      if (dm) { try { t = dm[1] ? decodeURIComponent(escape(atob(dm[2]))) : decodeURIComponent(dm[2]); } catch (x) {} } }
    if (/<(link|style)\b/i.test(t)) {
      const d = new P.DOMParser().parseFromString(t, 'text/html');
      const links = [...d.querySelectorAll('link[rel~="stylesheet"],link[as="style"]')].map(l => l.getAttribute('href')).filter(Boolean);
      const styles = [];
      d.querySelectorAll('style').forEach(s => { const r = splitCss(s.textContent); links.push(...r.links); styles.push(...r.styles); });
      return cssEntries([...new Set(links)], styles, 'html');
    }
    if (/@font-face|@import/i.test(t)) { const r = splitCss(t); return cssEntries(r.links, r.styles, 'css'); }
    const out = [];
    for (const u of t.split(/\s+/).filter(Boolean)) {
      if (isCssUrl(u)) out.push(...cssEntries([u], [], 'css'));
      else { const e = mkE('url', { url: u }); e.family = 'FM-' + e.id; e.def = nameFromUrl(u); e.name = e.def; out.push(e); }
    }
    return out;
  }
  const looksFont = s => /^(https?:)?\/\//i.test(s) || /^data:/i.test(s) || /@font-face|@import|<link|<style/i.test(s);
  function jsonToEntries(data) {
    const items = [];
    const pushStr = (s, name) => { if (typeof s === 'string' && s.trim() && looksFont(s.trim())) items.push({ name: name || '', val: s.trim() }); };
    const walk = (v, name, depth) => {
      if (v == null || depth > 6) return;
      if (typeof v === 'string') { pushStr(v, name); return; }
      if (Array.isArray(v)) { v.forEach(x => walk(x, name, depth + 1)); return; }
      if (typeof v !== 'object') return;
      const nm0 = v.name || v.title || v.label || v.fontName || v.family || v.fontFamily || v['font-family'] || '';
      const nm = typeof nm0 === 'string' ? nm0 : '';
      if (Array.isArray(v.links) || Array.isArray(v.styles)) {
        const links = (v.links || []).filter(x => typeof x === 'string'), styles = (v.styles || []).filter(x => typeof x === 'string');
        if (links.length || styles.length) { items.push({ name: nm || name || '', links, styles }); return; }
      }
      for (const k of ['url', 'src', 'link', 'href', 'cssUrl', 'css', 'style', 'html', 'code', 'content', 'value', 'file']) {
        if (typeof v[k] === 'string' && looksFont(v[k].trim())) { pushStr(v[k], nm || name); return; }
      }
      for (const [k, x] of Object.entries(v)) {
        if (typeof x === 'string') pushStr(x, /^(name|id|type|title|label)$/.test(k) ? '' : k);
        else walk(x, Array.isArray(x) ? '' : (nm || k), depth + 1);
      }
    };
    walk(data, '', 0);
    const out = [];
    for (const it of items) {
      const es = (it.links || it.styles) ? cssEntries(it.links || [], it.styles || [], 'css') : entriesFromString(it.val);
      if (it.name && es.length === 1) { es[0].name = it.name; es[0].auto = false; }
      out.push(...es);
    }
    return out;
  }
  const nkey = s => String(s || '').trim().toLowerCase();
  const fileSig = buf => { const u = new Uint8Array(buf); let h = 2166136261 >>> 0; for (let i = 0; i < u.length; i++) { h ^= u[i]; h = Math.imul(h, 16777619) >>> 0; } return 'f:' + u.length + ':' + h.toString(36); };
  const sigOf2 = e => e.kind === 'url' ? 'u:' + String(e.url || '').trim() : (e.kind === 'css' || e.kind === 'html') ? 'c:' + [...(e.links || [])].map(s => String(s).trim()).sort().join('|') + '#' + (e.styles || []).join('\n').replace(/\s+/g, '') : (e.sig || '');
  async function ensureSigs() {
    for (const f of S.fonts) if (f.kind === 'file' && !f.sig) {
      try { let v = mem.get(f.id); if (!v) v = await idbGet(f.id); if (v) f.sig = fileSig(v.arrayBuffer ? await v.arrayBuffer() : v); } catch (x) {}
    }
  }
  const dupSets = () => ({ sigs: new Set(S.fonts.map(sigOf2).filter(Boolean)), names: new Set(S.fonts.map(f => nkey(f.name))) });
  const dupWhy = (e, d) => { const sg = sigOf2(e); if (sg && d.sigs.has(sg)) return '该字体已存在'; if (e.name && d.names.has(nkey(e.name))) return '该名称已存在，请修改'; return ''; };
  const dupAdd = (e, d) => { const sg = sigOf2(e); if (sg) d.sigs.add(sg); d.names.add(nkey(e.name)); };
  async function commit(entries) {
    await ensureSigs();
    const ok = [], bad = [], dd = dupSets();
    for (const e of entries) {
      const why = dupWhy(e, dd);
      if (why) { bad.push(`${e.name || '字体'}：${why}`); continue; }
      if (e.kind === 'url' && !(await mountUrl(e))) { bad.push(`${e.name}：${(errs.get(e.id) || '失败').replace(/^加载失败：/, '')}`); errs.delete(e.id); continue; }
      dupAdd(e, dd); ok.push(e);
    }
    ok.forEach(e => S.fonts.push(e));
    const lz = ok.filter(lazyKind);
    if (lz.length <= 5) await Promise.all(lz.map(e => ensureMounted(e)));
    if (ok.length) { save(); apply(); ok.forEach(warm); }
    return { ok: ok.length, bad };
  }
  function report(n, bad, source) {
    recordFeatureDiag('font-import', { source, added: n, issues: bad.length });
    /* 重复提示只保留一句话，不带名字前缀，相同的提示合并 */
    bad = [...new Set(bad.flatMap(x => String(x).split('；')).map(x => { const m = /(该字体已存在|该名称已存在，请修改)$/.exec(x); return m ? m[1] : x; }).filter(Boolean))];
    if (n && !bad.length) setMsg(`已添加 ${n} 个字体`, 'ok');
    else if (n) setMsg(`已添加 ${n} 个；未添加：${bad.join('；')}`, 'err');
    else setMsg(bad.join('；') || '没有识别到字体', 'err');
  }

  async function importFiles(list) {
    list = [...list]; if (!list.length) return;
    setMsg(`正在导入 ${list.length} 个文件…`);
    const bad = [], pend = []; let okFile = 0;
    await ensureSigs(); const dd = dupSets();
    for (const f of list) {
      try {
        const nm = f.name || '';
        if (/\.json$/i.test(nm) || f.type === 'application/json') {
          const txt = new P.TextDecoder().decode(await readBuf(f));
          const jj = JSON.parse(txt);
          if (jj && jj.fmType === 'pie-fonts') {
            const n = await addPacked(jj.fonts || [], false, true);
            const pb = packBad.slice();
            if (!n) throw new Error(pb.length ? pb.join('；') : '字体包是空的');
            okFile += n; pb.forEach(x => bad.push(x)); dd.sigs = dupSets().sigs; dd.names = dupSets().names; continue;
          }
          if (jj && jj.fmType === 'pie-fm') throw new Error('这是配置文件，请到设置页导入');
          const es = jsonToEntries(jj);
          if (!es.length) throw new Error('JSON 中没有识别到字体');
          pend.push(...es); continue;
        }
        if (/\.(css|txt)$/i.test(nm)) {
          const es = entriesFromString(new P.TextDecoder().decode(await readBuf(f)));
          if (!es.length) throw new Error('没有识别到字体');
          pend.push(...es); continue;
        }
        const buf = await readBuf(f);
        const fmt = sniff(buf);
        if (fmt === 'ttc') throw new Error('不支持 ttc 合集');
        if (!fmt) throw new Error('不是有效的字体文件');
        const e = { id: uid(), kind: 'file', family: '', name: '', def: '', auto: true, ext: fmt };
        e.family = 'FM-' + e.id; e.def = nm.replace(/\.[^.]+$/, '') || '字体'; e.name = e.def; e.sig = fileSig(buf);
        { const why = dupWhy(e, dd); if (why) throw new Error(why); }
        try { await idbPut(e.id, buf); } catch (x) { mem.set(e.id, buf); recordFeatureDiag('font-storage', { outcome: 'memory-only' }); }
        if (!(await mountFace(e, buf))) { await idbDel(e.id).catch(() => {}); mem.delete(e.id); throw new Error(errs.get(e.id) || '无法解析'); }
        errs.delete(e.id); S.fonts.push(e); dupAdd(e, dd); okFile++;
      } catch (err) { bad.push(`${f.name}：${(err && err.message) || '失败'}`); }
    }
    const r = await commit(pend);
    bad.push(...r.bad);
    if (okFile) { save(); apply(); }
    report(okFile + r.ok, bad, 'files');
    if (S.tab === 'fonts' && !pick) render();
  }
  fileEl.addEventListener('change', async () => {
    const files = [...(fileEl.files || [])];
    try { await importFiles(files); } finally { try { fileEl.value = ''; } catch (x) {} }
  });

  async function addFont() {
    const names = ($('#fm-imp-name') ? $('#fm-imp-name').value : '').split('\n').map(x => x.trim());
    const addBtn = $('[data-act="add"]'); if (addBtn) addBtn.disabled = true;
    setMsg('处理中…');
    try {
      const el = $('#fm-imp-' + impKind);
      const t = ((el && el.value) || '').trim();
      if (!t) throw new Error(impKind === 'url' ? '请输入链接' : impKind === 'css' ? '请粘贴 CSS 或链接' : '请粘贴 HTML');
      if (impKind === 'html' && !/<(link|style)\b|@font-face|@import/i.test(t)) throw new Error('没有找到 <link> 或 <style>');
      const es = entriesFromString(t);
      if (!es.length) throw new Error('没有识别到字体');
      es.forEach((e, i) => { if (names[i]) { e.name = names[i]; e.auto = false; } });
      const r = await commit(es);
      if (r.ok && !r.bad.length) { dr[impKind] = ''; dr.name = ''; }
      report(r.ok, r.bad, ['url', 'css', 'html'].includes(impKind) ? impKind : 'other'); render();
    } catch (err) {
      recordFeatureDiag('font-import', { source: ['url', 'css', 'html'].includes(impKind) ? impKind : 'other', added: 0, issues: 1 });
      impMsg = (err && err.message) || '添加失败'; impType = 'err'; render();
    }
  }

  /* ========== 重置 ========== */
  function centerPanel() { put(panel, pp, (P.innerWidth - panel.offsetWidth) / 2, (P.innerHeight - panel.offsetHeight) / 2); }
  function doResetStyle() {
    Object.assign(S.ui, { bg: 'gray', custom: '#f4f4f5', pw: null, ph: null, fs: null, fc: '', pf: '', panelTr: null });
    theme(); applySize(); keepInView(); save(); render(); toast('已重置面板样式');
  }
  function doResetFont() {
    for (const k of GROUPS) S.g[k] = newGroup();
    S.eye = false; S.colorFollow = false; S.lang = {};
    for (const k of CKEYS) { S.colors[k] = ''; S.cx[k] = newCx(); } for (const k of STYLE_KEYS) S.fx[k] = newFx();
    apply(); save(); render(); toast('已重置字体和颜色样式');
  }
  function doResetAll() {
    S.fonts.forEach(e => { unmount(e); if (e.kind === 'file') idbDel(e.id).catch(() => {}); });
    S = DEF(); pick = null; q = ''; lq = ''; impMsg = ''; impType = ''; pvOpen.clear(); libOpen.clear(); ciOpen.clear(); nameEdit.clear(); catEdit.clear(); selIds.clear(); selMode = false; pvMenu = false;
    dr.url = dr.css = dr.html = dr.name = '';
    try { P.localStorage.removeItem(KEY); } catch (e) {}
    apply(); theme(); updEnable(); updBall(); applySize(); centerPanel(); placeBall(); save(); render(true); toast('已清空设置');
  }

  /* ========== 事件 ========== */
  const uiDefault = k => UD[k];
  SR.addEventListener('click', ev => {
    if (justDragged) { ev.stopPropagation(); ev.preventDefault(); return; }
    const t = ev.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act;
    if (a === 'cno') { closeAsk(); return; }
    if (a === 'dlsave') { savePack(); return; }
    if (a === 'dlshare') { sharePack(); return; }
    if (a === 'cok') { const f = cfm; closeAsk(); if (f) f(); return; }
    if (a === 'tab') { S.tab = t.dataset.v; pick = null; editScope = 'global'; save(); render(true); }
    else if (a === 'scope') { editScope = t.dataset.v; render(true); $('.fm-layout-heading')?.focus(); }
    else if (a === 'gback') {
      const scope = editScope;
      editScope = 'global';
      render(true);
      $(`[data-act="scope"][data-v="${scope}"]`)?.focus();
    }
    else if (a === 'pick') {
      const kind = ['sb', 'l', 'u', 'c', 'g'].find(key => t.dataset[key]);
      pick = { t: kind, k: t.dataset[kind] };
      q = ''; pickRet = body.scrollTop; render(true);
    }
    else if (a === 'pkback') {
      const target = pick;
      pick = null; render(); body.scrollTop = pickRet;
      focusLayoutFont(target);
    }
    else if (a === 'pkreset') {
      tgSet(pick, '');
      if (pick.t === 'g') S.g[pick.k].sys = false;
      apply(); if (pick.t === 'u') theme(); save(); render(); toast('已清除所选字体');
    }
    else if (a === 'choose') {
      const isU = pick.t === 'u', pk = pick, val = t.dataset.val;
      const go = () => {
        tgSet(pk, val);
        if (pk.t === 'g') S.g[pk.k].sys = false;
        if (pk.t === 'g' || pk.t === 'sb') pick = null;
        apply(); if (isU) theme(); save(); render();
        if (!pick) { body.scrollTop = pickRet; focusLayoutFont(pk); }
      };
      if (pk.t === 'b' && S.bind[pk.k] && S.bind[pk.k] !== 'font:' + val) ask('更换绑定', '是否确认更换绑定？', '确认', false, go); else go();
    }
    else if (a === 'pvt') { const k = t.dataset.key; pvOpen.has(k) ? pvOpen.delete(k) : pvOpen.add(k); $('#fm-flist').innerHTML = fontListHTML(); schedulePreviewRelease(); }
    else if (a === 'bpv') { const k = t.dataset.val; pvOpen.has(k) ? pvOpen.delete(k) : pvOpen.add(k); refreshB(); }
    else if (a === 'bdel') {
      const k = (t.dataset.val || '').slice(2), p = PRE_MAP[k]; if (!p) return;
      ask('删除字体', `确定删除「${p[1]}」吗？\n删除后可通过「清空设置」恢复。`, '删除', true, () => { if (!S.bdel.includes(k)) S.bdel.push(k); pvOpen.delete('p:' + k); save(); render(); toast('已删除'); });
    }
    else if (a === 'pcfold') { const k = t.dataset.k; S.ui.fold[k] = !S.ui.fold[k]; save(); const l = $('#fm-flist'); if (l) l.innerHTML = fontListHTML(); schedulePreviewRelease(); }
    else if (a === 'pall') { S.pv.pAll = !S.pv.pAll; pvOpen.clear(); save(); render(); }
    else if (a === 'fold') { const k = t.dataset.k; S.ui.fold[k] = !S.ui.fold[k]; save(); render(); }

    /* 预览 */
    else if (a === 'pvfold') { S.ui.fold.pv = !S.ui.fold.pv; save(); refreshPvBar(); }
    else if (a === 'svfold') { S.ui.fold.pvSaved = !S.ui.fold.pvSaved; save(); refreshPvBar(); }
    else if (a === 'pvmenu') { pvMenu = !pvMenu; refreshPvBar(); }
    else if (a === 'lang') { S.pv.lang = t.dataset.v; save(); refreshPvBar(); }
    else if (a === 'pvsave') {
      const tx = (S.pv.custom || '').trim();
      if (!tx) { toast('请先输入预览文字'); return; }
      if (S.pv.saved.some(x => x.text === tx)) { toast('已经保存过了'); return; }
      S.pv.saved.push({ id: uid(), text: tx }); save(); refreshPvBar(); toast('已保存');
    }
    else if (a === 'pvclear') {
      S.pv.custom = ''; save(); const inp = $('#fm-sample'); if (inp) inp.value = '';
      const lm = $('#fm-lm'); if (lm) lm.innerHTML = lmHTML();
      syncPv(); refreshPvBar();
    }
    else if (a === 'svuse') {
      const s = S.pv.saved.find(x => x.id === t.dataset.id); if (!s) return;
      S.pv.custom = s.text; save();
      const inp = $('#fm-sample'); if (inp) inp.value = s.text;
      syncPv();
    }
    else if (a === 'pvdel') {
      const id = t.dataset.id; S.pv.saved = S.pv.saved.filter(x => x.id !== id);
      save(); refreshPvBar();
    }
    else if (a === 'tr') {
      const tx = (S.pv.custom || '').trim(); if (!tx || trBusy) return;
      const sl = S.pv.src === 'auto' ? 'auto' : TCODE[S.pv.src], tl = TCODE[S.pv.tgt];
      const refLm = () => { const lm = $('#fm-lm'); if (lm) lm.innerHTML = lmHTML(); };
      trBusy = true; refLm();
      translate(tx, tl, sl).then(r => {
        S.pv.custom = r; save();
        const inp = $('#fm-sample'); if (inp) inp.value = r;
        trBusy = false; refLm();
        syncPv(); toast('已翻译');
      }).catch(() => { trBusy = false; refLm(); toast('翻译失败，请检查网络'); });
    }

    /* 排版 / 颜色 */
    else if (a === 'rs') {
      const r = t.closest('.fm-p');
      objOf(r)[r.dataset.p] = null; const input = r.querySelector('input'); input.value = ''; input.removeAttribute('aria-invalid'); apply(); save();
      if (r.dataset.g) $('[data-act="greset"]').disabled = !hasScopeChanges(r.dataset.g);
    }
    else if (a === 'cgset') { const k = t.dataset.k, dir = t.dataset.v, g = gParse(S.colors[k]); S.colors[k] = dir ? gBuild(dir, g.dir ? g.c1 : GD1, g.dir ? g.c2 : GD2) : (g.dir ? (g.c1 === GD1 ? '' : g.c1) : g.c1); apply(); save(); render(); }
    else if (a === 'ccrs') { const k = t.closest('[data-c]').dataset.c; S.colors[k] = ''; apply(); save(); render(); }
    else if (a === 'crs') {
      const r = t.closest('[data-c]'), k = r.dataset.c;
      const run = () => { S.colors[k] = ''; if (r.classList.contains('fm-ci') || r.closest('.fm-ci')) { S.cx[k] = newCx(); if (S.fx[k]) S.fx[k] = newFx(); } apply(); save(); render(); };
      if (S.ui.noRsAsk) run(); else askRs(k === 'text' ? '正文' : ((CITEMS.find(c => c[0] === k) || [])[1] || ''), run);
    }
    else if (a === 'rsnk') { rsNo = !rsNo; const ck = t.querySelector('.fm-ck'); ck.classList.toggle('on', rsNo); ck.innerHTML = rsNo ? IC.check : ''; }
    else if (a === 'cmore') { if (ev.target.closest && ev.target.closest('.fm-cc')) return; const k = t.closest('.fm-ci').dataset.c; ciOpen.has(k) ? ciOpen.delete(k) : ciOpen.add(k); render(); }

    /* 顶栏 */
    else if (a === 'toggle') { S.enabled = !S.enabled; apply(); save(); updEnable(); }
    else if (a === 'daynight') { S.ui.bg = isDark() ? 'gray' : 'dark'; theme(); save(); if (S.tab === 'look' && !pick) render(); }
    else if (a === 'close') closePanel();
    else if (a === 'eyesw') { S.eye = !S.eye; apply(); save(); render(); }
    else if (a === 'gbold' || a === 'gthin') {
      const g = S.g[editScope];
      if (a === 'gbold') { g.bold = !g.bold; if (g.bold) g.thin = false; } else { g.thin = !g.thin; if (g.thin) g.bold = false; }
      apply(); save(); render();
    }
    else if (a === 'greset') {
      const scope = editScope, isGlobal = scope === 'global', label = GNAME[scope];
      const action = isGlobal ? '重置全界面排版' : `清除${label}的覆盖`;
      const description = isGlobal
        ? '全界面恢复跟随酒馆。局部覆盖、文字样式和字体库会保留。'
        : `${label}的排版恢复跟随${GNAME[PARENT_SCOPE[scope]]}。`;
      ask(action, description, isGlobal ? '重置全界面' : '恢复继承', false, () => {
        S.g[scope] = { ...newGroup(), sbar: isGlobal };
        if (isGlobal) { S.useThemeInitialStyles = false; S.preservePluginFonts = true; S.extraPluginPanels = ''; }
        if (scope === 'text') S.eye = false;
        apply(); save(); render();
        toast(isGlobal ? '已重置全界面排版' : `${label}已恢复继承`);
      });
    }
    else if (a === 'pluginFonts') {
      S.preservePluginFonts = !S.preservePluginFonts;
      t.classList.toggle('on', S.preservePluginFonts);
      t.setAttribute('aria-checked', String(S.preservePluginFonts));
      $('[data-act="greset"]').disabled = !hasScopeChanges('global');
      apply(); save();
    }
    else if (a === 'themeInitials') {
      S.useThemeInitialStyles = !S.useThemeInitialStyles;
      t.classList.toggle('on', S.useThemeInitialStyles);
      t.setAttribute('aria-checked', String(S.useThemeInitialStyles));
      $('[data-act="greset"]').disabled = !hasScopeChanges('global');
      apply(); save();
    }
    else if (a === 'gsys' || a === 'gsbar' || a === 'gnum') {
      const g = S.g[editScope];
      if (a === 'gsys') g.sys = !g.sys; else if (a === 'gnum') g.numSys = !g.numSys; else g.sbar = !g.sbar;
      apply(); save(); render();
    }
    else if (a === 'cfollow') { S.colorFollow = !S.colorFollow; apply(); save(); render(); toast(S.colorFollow ? '已跟随酒馆主题' : '已关闭跟随'); }
    else if (a === 'cbold' || a === 'cthin') {
      const x = S.cx[t.closest('.fm-ci').dataset.c];
      if (a === 'cbold') { x.bold = !x.bold; if (x.bold) x.thin = false; } else { x.thin = !x.thin; if (x.thin) x.bold = false; }
      apply(); save(); render();
    }
    else if (a === 'crsall') {
      ask('恢复默认', '将清除所有文字颜色和样式设置。', '恢复', false, () => {
        for (const k of CKEYS) { S.colors[k] = ''; S.cx[k] = newCx(); } for (const k of STYLE_KEYS) S.fx[k] = newFx();
        S.colorFollow = false; apply(); save(); render(); toast('已恢复默认');
      });
    }
    else if (a === 'sclear') {
      const k = t.dataset.t;
      const m = {
        q: ['#fm-q', () => { q = ''; const l = $('#fm-flist'); if (l) l.innerHTML = fontListHTML(); }],
        lq: ['#fm-lq', () => { lq = ''; refreshLib(); }],
        exq: ['#fm-exq', () => { exq = ''; const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); }],
        tq: ['#fm-tq', () => { tq = ''; const l = $('#fm-tlist'); if (l) l.innerHTML = themeListHTML(); }],
      }[k];
      const i = $(m[0]); if (i) { i.value = ''; i.focus(); } m[1]();
    }
    else if (a === 'rspanel') { S.ui.panel = null; centerPanel(); save(); toast('面板已复位'); }
    else if (a === 'rsball') { S.ui.btn = null; placeBall(); save(); toast('悬浮球已复位'); }
    else if (a === 'ballborder') { S.ui.ballBorder = !S.ui.ballBorder; updBall(); save(); render(); }
    else if (a === 'ballbcrs') { S.ui.ballBorderColor = ''; theme(); save(); render(); }
    else if (a === 'balldcrs') { S.ui.ballDot = ''; theme(); save(); render(); }

    /* 设置 */
    else if (a === 'bg') { S.ui.bg = t.dataset.v; theme(); save(); render(); }
    else if (a === 'uirs') {
      S.ui[t.dataset.k] = null;
      theme(); updBall(); applySize(); keepInView(); keepBall(); save(); render();
    }
    else if (a === 'fcrs') { S.ui.fc = ''; theme(); save(); render(); }
    else if (a === 'ballsw') {
      if (S.ui.ball && S.ui.ballHidden) S.ui.ballHidden = false; else { S.ui.ball = !S.ui.ball; S.ui.ballHidden = false; }
      updBall(); keepBall(); save(); render();
      if (S.ui.ball) toast('双击屏幕任意处可隐藏 / 显示悬浮球', 3800);
    }
    else if (a === 'ballicon') { S.ui.ballIcon = t.dataset.v; updBall(); save(); render(); }
    else if (a === 'iconstyle') { S.ui.ballIconSolid = t.dataset.v === 'solid'; updBall(); save(); render(); }
    else if (a === 'balldotborder') { if (!S.ui.ballDotOn) return; S.ui.ballDotBorder = !S.ui.ballDotBorder; updBall(); save(); render(); }
    else if (a === 'balldbcrs') { S.ui.ballDotBorderColor = ''; theme(); save(); render(); }

    else if (a === 'ballfollow') {
      S.ui.ballFollow = !S.ui.ballFollow; theme(); save(); render();
      $('[data-act="ballfollow"]')?.focus({ preventScroll: true });
    }
    else if (a === 'ballshape') { S.ui.ballShape = t.dataset.v; updBall(); keepBall(); save(); render(); }
    else if (a === 'exscope') { exScope = t.dataset.v; render(); }
    else if (a === 'doexport') { ask('备份', exScope === 'all' ? '是否导出管理器的所有内容？' : '是否导出当前字体配方？', '导出', false, () => { exportScope(exScope).catch(() => toast('导出失败')); }); }
    else if (a === 'doimport') { try { fileEl2.click(); } catch (x) {} }
    else if (a === 'ballcrs') { S.ui.ballColor = ''; theme(); save(); render(); }
    else if (a === 'balldoton') { S.ui.ballDotOn = !S.ui.ballDotOn; updBall(); save(); render(); }
    else if (a === 'balldocrs') { S.ui.ballDotOff = ''; theme(); save(); render(); }
    else if (a === 'balliccrs') { S.ui.ballIconColor = ''; theme(); save(); render(); }

    else if (a === 'mwrap') { const k = t.closest('.fm-ci').dataset.c; S.fx[k].mwrap = !S.fx[k].mwrap; apply(); save(); render(); }
    else if (a === 'fxset') { const k = t.closest('.fm-ci').dataset.c; S.fx[k][t.dataset.f] = t.dataset.v; apply(); save(); render(); }
    else if (a === 'fxrs') {
      const k = t.closest('.fm-ci').dataset.c, f = S.fx[k], n = newFx();
      const ks = t.dataset.w === 'line' ? ['line', 'lineColor', 'lpos', 'lth', 'loff', 'linePct', 'dotPx', 'dotGap', 'lround', 'lrad'] : ['mark', 'markColor', 'grad', 'markColor2', 'markWidth', 'markHeight', 'round', 'rad', 'mwrap'];
      ks.forEach(x => f[x] = n[x]); apply(); save(); render();
    }
    else if (a === 'fxcrs') { const r = t.closest('[data-fxk]'); S.fx[r.dataset.fx][FXC[r.dataset.fxk]] = ''; apply(); save(); render(); }
    else if (a === 'fxnrs') { const r = t.closest('[data-fx]'); S.fx[r.dataset.fx][t.dataset.fxn] = null; apply(); save(); render(); }

    /* 字体库 */
    else if (a === 'kind') { impKind = t.dataset.v; impMsg = ''; impType = ''; render(); }
    else if (a === 'pickfile') { try { fileEl.click(); } catch (x) {} }
    else if (a === 'add') addFont();
    else if (a === 'fretry') retryFont(t.dataset.val);
    else if (a === 'lopen') {
      const id = t.closest('.fm-li').dataset.id;
      if (selMode) { selIds.has(id) ? selIds.delete(id) : selIds.add(id); refreshLib(); }
      else { libOpen.has(id) ? libOpen.delete(id) : libOpen.add(id); refreshLib(); }
    }
    else if (a === 'lexp') {
      const all = S.fonts.length > 0 && S.fonts.every(f => libOpen.has(f.id));
      if (all) libOpen.clear(); else S.fonts.forEach(f => libOpen.add(f.id));
      render();
    }
    else if (a === 'nedit') {
      const id = t.closest('.fm-li').dataset.id; nameEdit.add(id); $('#fm-llist').innerHTML = libList();
      later(() => { const i = SR.querySelector(`.fm-li[data-id="${id}"] .fm-nm`); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) {} } }, 30);
    }
    else if (a === 'nclear') { const i = t.closest('.fm-li').querySelector('.fm-nm'); i.value = ''; i.focus(); }
    else if (a === 'nsave') {
      const li = t.closest('.fm-li'), inp = li.querySelector('.fm-nm'), e = S.fonts.find(f => f.id === li.dataset.id); if (!e) return;
      const v = inp.value.trim(), nn = v || e.def || '字体';
      if (S.fonts.some(f => f.id !== e.id && nkey(f.name) === nkey(nn))) { toast('该名称已存在，请修改'); return; }
      e.name = nn; e.auto = false;
      nameEdit.delete(e.id); save(); $('#fm-llist').innerHTML = libList(); toast(v ? '已保存' : '已恢复原名');
    }
    else if (a === 'del') {
      const id = t.closest('.fm-li').dataset.id, e = S.fonts.find(f => f.id === id); if (!e) return;
      ask('删除字体', `确定删除「${e.name}」吗？\n删除后无法恢复。`, '删除', true, () => { removeFont(e); apply(); save(); render(); toast('已删除'); });
    }
    else if (a === 'tbind') askBind(t.dataset.th);
    else if (a === 'brec') askBindRec(t.dataset.th);
    else if (a === 'bback') askBind(t.dataset.th);
    else if (a === 'bfont') { closeAsk(); pick = { t: 'b', k: t.dataset.th }; q = ''; pickRet = body.scrollTop; render(true); }
    else if (a === 'bnow' || a === 'bto' || a === 'bun') {
      const th = t.dataset.th, cur = S.bind[th], id = t.dataset.id;
      const run = () => {
        if (a === 'bun') { delete S.bind[th]; toast('已解除绑定'); }
        else if (a === 'bnow') { const r = { id: uid(), name: uniqName(th), data: snapNow() }; S.recipes.push(r); S.bind[th] = r.id; toast('已绑定当前配方'); }
        else { const r = S.recipes.find(x => x.id === id); if (!r) return; S.bind[th] = r.id; toast('已绑定「' + r.name + '」'); }
        closeAsk(); apply(); save(); render();
      };
      if (a !== 'bun' && cur && !(a === 'bto' && cur === id)) ask('更换绑定', '是否确认更换绑定？', '确认', false, run); else run();
    }
    else if (a === 'rsave') {
      const nm = (recName || '').trim() || uniqName('配方');
      if (S.recipes.some(r => r.name === nm)) { toast('该名称已存在，请修改'); return; }
      S.recipes.push({ id: uid(), name: nm, data: snapNow() }); recName = ''; const i = $('#fm-rname'); if (i) i.value = '';
      save(); refreshRec(); toast('已保存配方');
    }
    else if (a === 'ruse') { const r = S.recipes.find(x => x.id === t.closest('.fm-rec').dataset.id); if (!r) return; S.use = { id: r.id, theme: curTheme() }; apply(); save(); render(); toast('已使用「' + r.name + '」'); }
    else if (a === 'runuse') { S.use = null; apply(); save(); render(); toast('已取消使用'); }
    else if (a === 'rren') { const id = t.closest('.fm-rec').dataset.id; recEdit.add(id); refreshRec(); later(() => { const i = SR.querySelector(`.fm-rec[data-id="${id}"] .fm-rn`); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) {} } }, 30); }
    else if (a === 'rnclear') { const i = t.closest('.fm-rec').querySelector('.fm-rn'); i.value = ''; i.focus(); }
    else if (a === 'rnsave') {
      const box = t.closest('.fm-rec'), r = S.recipes.find(x => x.id === box.dataset.id); if (!r) return;
      const v = box.querySelector('.fm-rn').value.trim(); if (!v) { toast('名称不能为空'); return; }
      if (S.recipes.some(x => x.id !== r.id && x.name === v)) { toast('该名称已存在，请修改'); return; }
      r.name = v; recEdit.delete(r.id); save(); refreshRec(); toast('已保存');
    }
    else if (a === 'rdel') {
      const r = S.recipes.find(x => x.id === t.closest('.fm-rec').dataset.id); if (!r) return;
      ask('删除配方', `确定删除「${r.name}」吗？\n绑定了它的主题会一并解除绑定。`, '删除', true, () => {
        S.recipes = S.recipes.filter(x => x.id !== r.id); recEdit.delete(r.id); if (S.use && S.use.id === r.id) S.use = null;
        for (const th of Object.keys(S.bind)) if (S.bind[th] === r.id) delete S.bind[th];
        apply(); save(); refreshRec(); toast('已删除');
      });
    }

    /* 导出 / 整理 / 分类 */
    else if (a === 'exopen') openExport();
    else if (a === 'exchk') {
      const id = t.dataset.id; exSel.has(id) ? exSel.delete(id) : exSel.add(id);
      const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); const n = $('#fm-exn'); if (n) n.textContent = exCount();
    }
    else if (a === 'exall' || a === 'exnone') {
      const kw = exq.trim().toLowerCase();
      S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw)).forEach(f => a === 'exall' ? exSel.add(f.id) : exSel.delete(f.id));
      const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); const n = $('#fm-exn'); if (n) n.textContent = exCount();
    }
    else if (a === 'exgo') exportFonts().catch(() => toast('导出失败'));
    else if (a === 'selmode') { selMode = !selMode; selIds.clear(); refreshLib(); }
    else if (a === 'mvopen') askMove();
    else if (a === 'selall') { const v = visFonts(), all = v.length && v.every(f => selIds.has(f.id)); v.forEach(f => all ? selIds.delete(f.id) : selIds.add(f.id)); refreshLib(); }
    else if (a === 'seldel') {
      if (!selIds.size) { toast('请先选择字体'); return; }
      const dl = S.fonts.filter(f => selIds.has(f.id));
      ask('删除字体', `确定删除选中的 ${dl.length} 个字体吗？\n删除后无法恢复。`, '删除', true, () => { dl.forEach(removeFont); selIds.clear(); apply(); save(); render(); toast(`已删除 ${dl.length} 个字体`); });
    }
    else if (a === 'mvto') moveSel(t.dataset.id);
    else if (a === 'mvnew') {
      const v = (($('#fm-newcat') || {}).value || '').trim() || '新分类';
      const c = { id: uid(), name: v }; S.cats.push(c); moveSel(c.id);
    }
    else if (a === 'catnew') {
      const c = { id: uid(), name: '新分类' }; S.cats.push(c); catEdit.add(c.id); save(); refreshLib();
      later(() => { const i = SR.querySelector(`.fm-cat[data-cid="${c.id}"] .fm-cn`); if (i) { i.focus(); i.select(); } }, 30);
    }
    else if (a === 'cfold') { const k = 'c:' + (t.closest('.fm-cat').dataset.cid || '_'); S.ui.fold[k] = !S.ui.fold[k]; save(); refreshLib(); }
    else if (a === 'cedit') {
      const id = t.closest('.fm-cat').dataset.cid; catEdit.add(id); refreshLib();
      later(() => { const i = SR.querySelector(`.fm-cat[data-cid="${id}"] .fm-cn`); if (i) i.focus(); }, 30);
    }
    else if (a === 'csave') {
      const box = t.closest('.fm-cat'), c = S.cats.find(x => x.id === box.dataset.cid); if (!c) return;
      c.name = box.querySelector('.fm-cn').value.trim() || '新分类'; catEdit.delete(c.id); save(); refreshLib(); toast('已保存');
    }
    else if (a === 'cclear') { const i = t.closest('.fm-cat').querySelector('.fm-cn'); i.value = ''; i.focus(); }
    else if (a === 'cdel') askCatDel(t.closest('.fm-cat').dataset.cid);
    else if (a === 'cdelonly') {
      const id = t.dataset.id, c = S.cats.find(x => x.id === id); if (!c) return;
      ask('确认删除', `确定只删除分类「${c.name}」吗？\n其中的字体会保留在未分类。`, '确定删除', true, () => {
        S.fonts.forEach(f => { if (f.cat === id) f.cat = ''; });
        S.cats = S.cats.filter(x => x.id !== id); catEdit.delete(id); save(); render(); toast('已删除分类');
      });
    }
    else if (a === 'cdelall') {
      const id = t.dataset.id, c = S.cats.find(x => x.id === id); if (!c) return;
      const n = S.fonts.filter(f => f.cat === id).length;
      ask('确认删除', `确定删除分类「${c.name}」和其中的 ${n} 个字体吗？\n删除后无法恢复。`, '确定删除', true, () => {
        S.fonts.filter(f => f.cat === id).forEach(removeFont);
        S.cats = S.cats.filter(x => x.id !== id); catEdit.delete(id); apply(); save(); render(); toast('已删除分类和字体');
      });
    }
    else if (a === 'rs-style') ask('重置面板样式', '将恢复面板颜色、大小、字号、字体、字体颜色为初始状态。\n不会影响悬浮球、排版、颜色和字体库。', '重置', false, doResetStyle);
    else if (a === 'rs-font') ask('重置字体和颜色样式', '将清除所有排版参数、字体选择和文字颜色设置。\n不会删除字体库中的字体。', '重置', false, doResetFont);
    else if (a === 'rs-all') ask('清空设置', `将清空管理器的全部设置，并删除字体库中的所有字体，此操作无法恢复。\n确定要继续吗？`, '全部清空', true, doResetAll);
  });
  mask.addEventListener('click', ev => { if (ev.target === mask) closeAsk(); });
  SR.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('fm-rn')) { ev.preventDefault(); const b = ev.target.closest('.fm-rec').querySelector('[data-act="rnsave"]'); if (b) b.click(); }
    if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('fm-nm')) { ev.preventDefault(); const b = ev.target.closest('.fm-li').querySelector('[data-act="nsave"]'); if (b) b.click(); }
    if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('fm-cn')) { ev.preventDefault(); const b = ev.target.closest('.fm-cat').querySelector('[data-act="csave"]'); if (b) b.click(); }
  });

  SR.addEventListener('input', ev => {
    const el = ev.target;
    if (el.dataset && el.dataset.fxn) {
      const r = el.closest('[data-fx]'), key = el.dataset.fxn;
      if (!r || el.validity.badInput) return;
      const v = el.value === '' ? null : fxNumber(key, el.valueAsNumber);
      if (Object.hasOwn(FX_LIMITS, key)) el.setAttribute('aria-invalid', String(el.value !== '' && v == null));
      if (el.value !== '' && v == null) return;
      const f = S.fx[r.dataset.fx];
      if (f[key] === v) return;
      f[key] = v; updPvColor(r.dataset.fx); applySoon(); saveSoon(); return;
    }
    const row = el.closest('.fm-p');
    if (row && row.dataset.p && el.type === 'number') {
      const p = row.dataset.p, obj = objOf(row);
      if (p === 'indentEm' || p === 'insetPx') {
        if (el.validity.badInput) return;
        const n = el.value === '' ? null : proseNumber(p, el.valueAsNumber);
        el.setAttribute('aria-invalid', String(el.value !== '' && n == null));
        if (el.value !== '' && n == null) return;
        if (obj[p] === n) return;
        obj[p] = n;
      } else if (el.value === '') obj[p] = null; else if (isFinite(+el.value)) obj[p] = +el.value; else return;
      if (row.dataset.g) $('[data-act="greset"]').disabled = !hasScopeChanges(row.dataset.g);
      applySoon(); saveSoon(); return;
    }
    const cc = el.closest('.fm-cc');
    if (cc) {
      const cr = cc.closest('[data-fxk],[data-gc2],[data-c],[data-fc],[data-ballc],[data-ballb],[data-balld],[data-balldo],[data-balldb],[data-ballic]'); if (!cr) return;
      const dot = cc.querySelector('.fm-dot'), sw = cc.querySelector('input[type=color]'), hx = cc.querySelector('input.hx'); let v;
      if (el === sw) { v = sw.value; hx.value = v; }
      else {
        v = hx.value.trim();
        if (v && !((cr.dataset.c || cr.dataset.fxk || cr.dataset.gc2) ? P.CSS.supports('color', v) : parseC(v))) return;
        if (isHex6(v)) sw.value = v;
      }
      dot.classList.toggle('unset', !v); dot.style.background = v || '';
      if (cr.dataset.fxk) { S.fx[cr.dataset.fx][FXC[cr.dataset.fxk]] = v; updPvColor(cr.dataset.fx); applySoon(); }
      else if (cr.dataset.gc2) { const k2 = cr.dataset.gc2, g2 = gParse(S.colors[k2]); if (!v) { dot.classList.remove('unset'); dot.style.background = GD2; } if (g2.dir) S.colors[k2] = gBuild(g2.dir, g2.c1, v || GD2); updPvColor(k2); applySoon(); }
      else if (cr.dataset.c) { const k1 = cr.dataset.c, g1 = gParse(S.colors[k1]); if (g1.dir && !v) { dot.classList.remove('unset'); dot.style.background = GD1; } S.colors[k1] = g1.dir ? gBuild(g1.dir, v || GD1, g1.c2) : v; updPvColor(k1); applySoon(); }
      else if (cr.dataset.ballb) { S.ui.ballBorderColor = v; theme(); }
      else if (cr.dataset.balldb) { S.ui.ballDotBorderColor = v; theme(); }
      else if (cr.dataset.balld) { S.ui.ballDot = v; theme(); }
      else if (cr.dataset.balldo) { S.ui.ballDotOff = v; theme(); }
      else if (cr.dataset.ballic) { S.ui.ballIconColor = v; theme(); }
      else if (cr.dataset.ballc) { S.ui.ballColor = v; theme(); }
      else { S.ui.fc = v; theme(); }
      saveSoon(); return;
    }
    if (el.id === 'fm-bgc') {
      S.ui.custom = el.value; S.ui.bg = 'custom'; theme(); saveSoon();
      const d = el.closest('.fm-dot'); if (d) d.style.background = el.value;
      $$('.fm-bgo').forEach(b => { b.classList.toggle('on', b.dataset.v === 'custom'); if (b.dataset.v === 'custom') b.querySelector('.sq').style.background = el.value; });
    }
    else if (el.id === 'fm-rname') recName = el.value;
    else if (el.id === 'fm-rp') { S.resetProps = el.value.trim(); applySoon(); saveSoon(); }
    else if (el.id === 'fm-sbsel') { S.sbarSel = el.value.trim(); applySoon(); saveSoon(); }
    else if (el.id === 'fm-tq') { tq = el.value; const l = $('#fm-tlist'); if (l) l.innerHTML = themeListHTML(); }
    else if (el.id === 'fm-exq') { exq = el.value; const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); }
    else if (el.id === 'fm-q') { q = el.value; $('#fm-flist').innerHTML = fontListHTML(); schedulePreviewRelease(); }
    else if (el.id === 'fm-lq') { lq = el.value; refreshB(); const l = $('#fm-llist'); if (l) l.innerHTML = libList(); schedulePreviewRelease(); }
    else if (el.id === 'fm-sample') { S.pv.custom = el.value; saveSoon(); syncPv(); }
    else if (el.id === 'fm-imp-url') dr.url = el.value;
    else if (el.id === 'fm-imp-css') dr.css = el.value;
    else if (el.id === 'fm-imp-html') dr.html = el.value;
    else if (el.id === 'fm-imp-name') dr.name = el.value;
  });

  SR.addEventListener('focusin', ev => { const el = ev.target; if (el.dataset && el.dataset.phg) { el.dataset.ph = el.placeholder; el.placeholder = ''; } });
  SR.addEventListener('focusout', ev => { const el = ev.target; if (el.dataset && el.dataset.phg && el.dataset.ph != null) el.placeholder = el.dataset.ph; });
  SR.addEventListener('change', ev => {
    const el = ev.target;
    if (el.id === 'fm-plugin-panels') {
      const tokens = panelTokens(el.value);
      if (!tokens.every(validPanelToken)) {
        recordFeatureDiag('plugin-protection', { outcome: 'invalid-selector' });
        el.value = S.extraPluginPanels;
        toast('请输入 #面板ID 或 .面板类名，多个用逗号分隔');
        return;
      }
      S.extraPluginPanels = [...new Set(tokens)].join(', ');
      el.value = S.extraPluginPanels;
      $('[data-act="greset"]').disabled = !hasScopeChanges('global');
      apply(); save(); return;
    }
    if (el.id === 'fm-src') { S.pv.src = el.value; save(); return; }
    if (el.id === 'fm-tgt') { S.pv.tgt = el.value; save(); return; }
    /* 面板大小 / 悬浮球：输入完成后再生效，留空即默认 */
    const ur = el.closest('[data-ui]');
    if (ur && el.type === 'number') {
      const k = ur.dataset.ui; let v = parseFloat(el.value);
      if (!isFinite(v) || ((k === 'ballTr' || k === 'panelTr') && v <= 0)) { S.ui[k] = null; el.value = ''; }
      else { v = clamp(Math.round(v), RNG[k][0], RNG[k][1]); S.ui[k] = v; el.value = v; }
      theme(); updBall(); applySize(); keepInView(); keepBall(); save(); return;
    }
    const li = el.closest('.fm-li');
    if (!li || !el.classList.contains('fm-guess')) return;
    const e = S.fonts.find(f => f.id === li.dataset.id); if (!e) return;
    e.famGuess = el.value.trim(); save(); apply(); warm(e); UPDATE_UI();
  });

  /* ========== 位置 / 拖动（静止时用 left/top，避免文字发糊；拖动时用 transform） ========== */
  const pp = { x: 0, y: 0 }, bp = { x: 0, y: 0 };
  function dockOwnsBall() {
    // 千机伞接管原球的定位和命中区域，移出后会还原这两个属性。
    return btn.style.getPropertyValue('pointer-events') === 'none' &&
      btn.style.getPropertyPriority('pointer-events') === 'important' &&
      btn.style.getPropertyPriority('visibility') === 'important';
  }
  function put(el, o, x, y) {
    if (el === btn && dockOwnsBall()) return;
    const w = el.offsetWidth || (el === btn ? uiVal('ballSize') : 0), h = el.offsetHeight || (el === btn ? uiVal('ballSize') : 0);
    o.x = Math.round(clamp(x, 4, Math.max(4, P.innerWidth - w - 4)));
    o.y = Math.round(clamp(y, 4, Math.max(4, P.innerHeight - h - 4)));
    el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; el.style.transform = '';
  }
  function applySize() {
    panel.style.setProperty('--fs', uiVal('fs') + 'px');
    panel.style.width = Math.min(uiVal('pw'), P.innerWidth - 8) + 'px';
    panel.style.height = Math.min(uiVal('ph'), P.innerHeight - 8) + 'px';
    panel.style.opacity = String(1 - clamp(uiVal('panelTr'), 0, 70) / 100);
  }
  const keepInView = () => { if (panel.style.display === 'flex') put(panel, pp, pp.x, pp.y); };

  /* 悬浮球：自由拖动，不再自动贴边 */
  function placeBall() {
    const p = S.ui.btn || {};
    const sz = uiVal('ballSize');
    const x = p.x != null ? p.x : (p.side === 'l' ? 6 : P.innerWidth - sz - 6);
    const y = p.y != null ? p.y : P.innerHeight - 160;
    put(btn, bp, x, y);
  }
  function adoptBallDrop() {
    const { style } = btn;
    if (style.getPropertyPriority('left') !== 'important' || style.getPropertyPriority('top') !== 'important') return;
    if (!style.left.endsWith('px') || !style.top.endsWith('px')) return;
    bp.x = parseFloat(style.left);
    bp.y = parseFloat(style.top);
  }
  function keepBall() {
    if (dockOwnsBall()) return;
    adoptBallDrop();
    put(btn, bp, bp.x, bp.y);
  }

  /* zone: 0 不可拖；1 立即拖；2 长按后拖 */
  function makeDrag(el, o, zone, onSave, onTap) {
    const mg = 4;
    let down = false, drag = false, lp = false, timer = 0, sx = 0, sy = 0, ox = 0, oy = 0, w = 0, h = 0, vw = 0, vh = 0, nx = 0, ny = 0, raf = 0, pid = 0;
    const externallyPlaced = () => el === btn && dockOwnsBall();
    const begin = () => { drag = true; el.classList.add('fm-dragging'); try { el.setPointerCapture(pid); } catch (x) {} };
    el.addEventListener('pointerdown', e => {
      if (e.button > 0 || down || externallyPlaced()) return;
      const z = zone((e.composedPath && e.composedPath()[0]) || e.target); if (!z) return;
      if (el === btn) adoptBallDrop();
      down = true; drag = false; lp = z === 2; pid = e.pointerId; sx = e.clientX; sy = e.clientY; ox = o.x; oy = o.y;
      if (z === 1) { try { el.setPointerCapture(pid); } catch (x) {} }
      w = el.offsetWidth; h = el.offsetHeight; vw = P.innerWidth; vh = P.innerHeight; nx = ox; ny = oy;
      if (lp) timer = P.setTimeout(() => { timer = 0; if (down && !drag) { begin(); try { P.navigator.vibrate && P.navigator.vibrate(8); } catch (x) {} } }, 380);
    });
    el.addEventListener('pointermove', e => {
      if (!down || e.pointerId !== pid || externallyPlaced()) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!drag) {
        if (dx * dx + dy * dy < (lp ? 100 : 36)) return;
        if (lp) { clearTimeout(timer); timer = 0; down = false; return; }
        begin();
      }
      nx = Math.round(clamp(ox + dx, mg, Math.max(mg, vw - w - mg))); ny = Math.round(clamp(oy + dy, mg, Math.max(mg, vh - h - mg)));
      if (!raf) raf = P.requestAnimationFrame(() => {
        raf = 0;
        if (!externallyPlaced()) el.style.transform = `translate(${nx - ox}px,${ny - oy}px)`;
      });
    });
    const finish = ok => {
      if (!down) return; down = false; clearTimeout(timer); timer = 0;
      if (raf) { P.cancelAnimationFrame(raf); raf = 0; }
      el.classList.remove('fm-dragging');
      try { el.releasePointerCapture(pid); } catch (x) {}
      if (drag) {
        drag = false;
        if (externallyPlaced()) return;
        el.style.left = nx + 'px'; el.style.top = ny + 'px'; el.style.transform = '';
        const r = { x: nx, y: ny };
        o.x = nx; o.y = ny;
        onSave(r); justDragged = true; later(() => { justDragged = false; }, 80);
      } else if (ok && onTap) onTap();
    };
    el.addEventListener('pointerup', () => finish(true));
    el.addEventListener('pointercancel', () => finish(false));
    el.addEventListener('touchmove', e => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('contextmenu', e => { if (down || drag) e.preventDefault(); });
  }

  /* 面板右下角：直接拖动即可拉伸 */
  (function setupResize() {
    let down = false, pid = 0, sx = 0, sy = 0, w0 = 0, h0 = 0, nw = 0, nh = 0, raf = 0;
    rzEl.addEventListener('pointerdown', e => {
      if (e.button > 0 || down) return;
      e.stopPropagation(); e.preventDefault();
      down = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY; w0 = panel.offsetWidth; h0 = panel.offsetHeight; nw = w0; nh = h0;
      try { rzEl.setPointerCapture(pid); } catch (x) {}
      panel.classList.add('fm-resizing');
    });
    rzEl.addEventListener('pointermove', e => {
      if (!down || e.pointerId !== pid) return;
      nw = Math.round(clamp(w0 + e.clientX - sx, 240, Math.max(240, P.innerWidth - pp.x - 4)));
      nh = Math.round(clamp(h0 + e.clientY - sy, 280, Math.max(280, P.innerHeight - pp.y - 4)));
      if (!raf) raf = P.requestAnimationFrame(() => { raf = 0; panel.style.width = nw + 'px'; panel.style.height = nh + 'px'; });
    });
    const end = () => {
      if (!down) return; down = false;
      if (raf) { P.cancelAnimationFrame(raf); raf = 0; }
      try { rzEl.releasePointerCapture(pid); } catch (x) {}
      panel.classList.remove('fm-resizing');
      panel.style.width = nw + 'px'; panel.style.height = nh + 'px';
      if (nw !== w0 || nh !== h0) {
        S.ui.pw = nw; S.ui.ph = nh; save(); justDragged = true; later(() => { justDragged = false; }, 80);
        if (S.tab === 'look' && !pick) render();
      }
    };
    rzEl.addEventListener('pointerup', end); rzEl.addEventListener('pointercancel', end);
    rzEl.addEventListener('touchmove', e => { if (down && e.cancelable) e.preventDefault(); }, { passive: false });
  })();

  function openPanel() {
    panel.style.display = 'flex'; applySize(); theme();
    recordFeatureDiag('panel', { outcome: 'opened' });
    const p = S.ui.panel || { x: (P.innerWidth - panel.offsetWidth) / 2, y: (P.innerHeight - panel.offsetHeight) / 2 };
    put(panel, pp, p.x, p.y); render();
  }
  function closePanel() {
    panel.style.display = 'none';
    schedulePreviewRelease();
    recordFeatureDiag('panel', { outcome: 'closed' });
    try { const ae = SR.activeElement; if (ae && ae.blur) ae.blur(); } catch (e) {}
  }
  const togglePanel = () => panel.style.display === 'flex' ? closePanel() : openPanel();
  /* 单击悬浮球开关面板；双击悬浮球隐藏 */
  let ballTapT = 0, ballTapAt = 0, hideAt = 0;
  const refreshLookTab = () => { if (panel.style.display === 'flex' && S.tab === 'look' && !pick) render(); };
  const hideBall = () => { S.ui.ballHidden = true; hideAt = Date.now(); save(); updBall(); refreshLookTab(); };
  const ballTap = () => {
    const now = Date.now();
    if (ballTapT && now - ballTapAt < 340) { clearTimeout(ballTapT); ballTapT = 0; hideBall(); return; }
    ballTapAt = now; ballTapT = later(() => { ballTapT = 0; togglePanel(); }, 340);
  };
  // 收纳工具转发 click()。原球的单击和双击走同一个点击入口，拖动结束时跳过点击。
  let draggedBall = false;
  btn.addEventListener('pointerdown', () => { draggedBall = false; });
  makeDrag(btn, bp, () => 1, r => { draggedBall = true; S.ui.btn = { x: r.x, y: r.y }; save(); });
  btn.addEventListener('click', event => {
    recordFeatureDiag('ball-click', { source: event.isTrusted && event.detail > 0 ? 'pointer' : 'forwarded-or-keyboard' });
    if (event.isTrusted && event.detail > 0) {
      if (!draggedBall) ballTap();
      return;
    }
    clearTimeout(ballTapT); ballTapT = 0;
    if (panel.style.display !== 'flex') openPanel();
  });
  makeDrag(panel, pp, t => {
    if (t.closest && t.closest('[data-nodrag],input,textarea,select,.fm-mask')) return 0;
    return t.closest && t.closest('.fm-top') ? 1 : 2;
  }, p => { S.ui.panel = { x: p.x, y: p.y }; save(); });

  /* 点击面板以外的区域关闭面板（用 pointerdown，避免与魔法棒菜单的点击冲突） */
  /* 点击面板以外的区域关闭面板：必须是一次完整、短促、没有滑动的点按（抬起时才判定）。
     从手机底部上滑退出后台、滑动页面、系统手势取消等都不会关闭面板 */
  let wandEl = null, od = null;
  const isIn = t => !t || !t.nodeType || panel.contains(t) || btn.contains(t) || (wandEl && wandEl.contains(t));
  const onOutDown = e => {
    od = null;
    if (panel.style.display !== 'flex' || isIn(e.target)) return;
    if (e.clientY >= P.innerHeight - 20) return;
    od = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now() };
  };
  const onOutUp = e => {
    const d = od; od = null;
    if (!d || d.id !== e.pointerId || panel.style.display !== 'flex' || isIn(e.target)) return;
    if (Math.abs(e.clientX - d.x) > 12 || Math.abs(e.clientY - d.y) > 12 || Date.now() - d.t > 700) return;
    closePanel();
  };
  const onOutCancel = () => { od = null; };
  doc.addEventListener('pointerdown', onOutDown, true);
  doc.addEventListener('pointerup', onOutUp, true);
  doc.addEventListener('pointercancel', onOutCancel, true);

  /* 双击屏幕任意处：隐藏 / 显示悬浮球（仅在已开启悬浮球时有效） */
  const toggleBallVis = () => {
    if (!S.ui.ball || dockOwnsBall() || Date.now() - hideAt < 700) return;
    hideAt = Date.now(); S.ui.ballHidden = !S.ui.ballHidden; save(); updBall();
    if (!S.ui.ballHidden) placeBall();
    refreshLookTab();
  };
  const skipTarget = t => isIn(t) || t.closest?.('#st-tools-dock');
  const wake = e => { if (e && skipTarget(e.target)) return; toggleBallVis(); };
  let lastTap = { t: 0, x: 0, y: 0 };
  const onTap2 = e => {
    if (!S.ui.ball || skipTarget(e.target)) return;
    const now = Date.now();
    if (now - lastTap.t < 380 && Math.abs(e.clientX - lastTap.x) < 40 && Math.abs(e.clientY - lastTap.y) < 40) { lastTap.t = 0; toggleBallVis(); }
    else lastTap = { t: now, x: e.clientX, y: e.clientY };
  };
  doc.addEventListener('pointerup', onTap2, true);
  doc.addEventListener('dblclick', wake, true);

  const onResize = () => {
    keepBall(); if (S.eye) applySoon();
    if (panel.style.display === 'flex') { applySize(); put(panel, pp, pp.x, pp.y); }
  };
  P.addEventListener('resize', onResize);

  /* ========== 酒馆魔法棒菜单 ========== */
  function addWand() {
    const menu = doc.getElementById('extensionsMenu'); if (!menu) return false;
    const old = doc.getElementById('fm-wand'); if (old) old.remove();
    const w = doc.createElement('div');
    /* 结构和类名直接照搬菜单里已有的条目，图标位置和名称左右对齐就与其他条目完全一致 */
    const sib = [...menu.querySelectorAll('.extension_container')].find(x => x.id !== 'fm-wand');
    const sItem = sib && sib.querySelector('.list-group-item'), sIcon = sItem && sItem.querySelector('.extensionsMenuExtensionButton,[class*="fa-"]'), sTxt = sItem && sItem.querySelector('span');
    const keepCls = el => el ? [...el.classList].filter(c => !/^(fa|fas|far|fab)$/.test(c) && (!/^fa-/.test(c) || c === 'fa-fw')).join(' ') : '';
    w.id = 'fm-wand'; w.className = (sib && sib.className) || 'extension_container interactable'; w.tabIndex = 0;
    const svg = IC.apple.replace('viewBox="0 0 24 24"', 'viewBox="-2 -2 28 28"').replace('<svg ', '<svg style="display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;overflow:visible" ');
    w.innerHTML = `<div class="${esc(keepCls(sItem) || 'list-group-item flex-container flexGap5 interactable')}" tabindex="0" role="listitem"><div class="${esc(keepCls(sIcon) || 'fa-fw extensionsMenuExtensionButton')}" style="text-align:center;line-height:1;display:inline-block">${svg}</div><span${sTxt && sTxt.className ? ` class="${esc(sTxt.className)}"` : ''}>${NAME}</span></div>`;
    const go = () => { if (panel.style.display !== 'flex') openPanel(); };
    w.addEventListener('click', go);
    w.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    menu.appendChild(w); wandEl = w; return true;
  }
  let wandTry = 0, wandT = 0;
  const tryWand = () => { if (addWand() || ++wandTry > 30) return; wandT = later(tryWand, 1000); };

  /* 自动诊断只记录操作和结构统计。滚动采样不读取布局，也不监听正文的逐次重写。 */
  const diagScrollDelay = 750, diagLimit = 84;
  const diagBlockTags = new Set(['article', 'aside', 'blockquote', 'code', 'details', 'div', 'figure', 'iframe', 'ol', 'p', 'pre', 'section', 'table', 'ul']);
  function addDiagEntry(group, limit, event, data) {
    if (!streamDiag) return;
    const entries = streamDiag[group];
    entries.push({ ms: Math.round(P.performance.now() - streamDiag.start), event, ...data });
    if (entries.length > limit) {
      entries.splice(group === 'display' ? 1 : 0, 1);
      streamDiag.dropped++;
    }
  }
  function recordFeatureDiag(event, data) {
    addDiagEntry('features', 96, event, data);
  }
  function diagFontKind(font) {
    return font && isBI(font) ? 'preset' : ['file', 'url', 'css', 'html'].includes(font?.kind) ? font.kind : 'unknown';
  }
  function diagFontValue(value) {
    return value === SYSV ? 'system' : typeof value === 'string' && value ? diagFontKind(langEntry(value)) : 'inherit';
  }
  function diagFontReadiness(value) {
    const font = langEntry(value);
    if (!font) return null;
    if (errs.has(font.id)) return FACE.has(font.id) ? 'registered-with-error' : 'failed';
    if (faces.get(font.id)?.status === 'loaded') return 'loaded';
    if (loading.has(font.id)) return 'loading';
    return FACE.get(font.id)?.trim() ? 'registered' : 'pending';
  }
  function recordSettingsDiag() {
    if (!streamDiag) return;
    const numeric = (obj, keys) => Object.fromEntries(keys.filter(key => Number.isFinite(obj[key])).map(key => [key, obj[key]]));
    const state = {
      enabled: Boolean(S.enabled),
      typography: {
        groups: Object.fromEntries(GROUPS.map(key => {
          const g = S.g[key];
          return [key, {
            font: diagFontValue(g.sys ? SYSV : g.family), statusFont: diagFontValue(g.sbFamily), statusFollow: Boolean(g.sbar),
            systemNumbers: Boolean(g.numSys), bold: Boolean(g.bold), thin: Boolean(g.thin),
            ...numeric(g, ['size', 'lineHeight', 'para', 'ls', 'weight', 'sbSize', 'sbWeight']),
          }];
        })),
        language: FLANGS.filter(([key]) => S.lang[key]).map(([key]) => [key, diagFontValue(S.lang[key])]),
        eye: Boolean(S.eye), themeInitials: Boolean(S.useThemeInitialStyles),
      },
      colors: {
        follow: Boolean(S.colorFollow),
        overrides: CKEYS.filter(key => S.colors[key]),
        gradients: CKEYS.filter(key => gParse(S.colors[key]).dir),
        textStyles: CKEYS.filter(key => {
          const style = S.cx[key];
          return style.family || style.size != null || style.weight != null || style.bold || style.thin ||
            (S.fx[key] && Object.values(S.fx[key]).some(Boolean));
        }),
      },
      protection: {
        pluginFonts: Boolean(S.preservePluginFonts), customPanels: panelTokens(S.extraPluginPanels).length,
        customStatus: Boolean(S.sbarSel),
      },
      appearance: {
        panelMode: ['gray', 'white', 'dark', 'follow', 'custom'].includes(S.ui.bg) ? S.ui.bg : 'other',
        panelFont: diagFontValue(S.ui.pf), ball: Boolean(S.ui.ball), ballHidden: Boolean(S.ui.ballHidden),
        ballFollow: Boolean(S.ui.ballFollow), ballDot: Boolean(S.ui.ballDotOn),
        ...numeric(S.ui, ['pw', 'ph', 'fs', 'panelTr', 'ballSize', 'ballTr']),
      },
      presets: { count: S.recipes.length, themeBindings: Object.keys(S.bind).length, temporary: Boolean(S.use) },
      library: { fonts: S.fonts.length, categories: S.cats.length },
    };
    const previous = streamDiag.settings;
    streamDiag.settings = state;
    if (!previous) return;
    const sections = Object.keys(state).filter(key => JSON.stringify(state[key]) !== JSON.stringify(previous[key]));
    if (sections.length) recordFeatureDiag('settings', { sections });
  }
  function recordDisplayDiag(event) {
    if (!streamDiag) return;
    const color = (el, property) => {
      const value = el.style.getPropertyValue(property);
      return isHex6(value) ? value : null;
    };
    const state = {
      enabled: S.enabled,
      statusFonts: GROUPS.filter(scope => EF?.g[scope].sbFamily).map(scope => {
        const value = EF.g[scope].sbFamily;
        return { scope, source: diagFontValue(value), rule: Boolean(STATUS_FAMS[scope]), readiness: diagFontReadiness(value) };
      }),
      panelFollow: S.ui.bg === 'follow', ballFollow: Boolean(S.ui.ballFollow),
      systemDark: themeScheme?.matches ?? null,
      panelBg: color(panel, '--bg'), ballBg: color(btn, '--bbg'),
    };
    const key = JSON.stringify(state);
    if (event === 'settings' && key === streamDiag.displayKey) return;
    streamDiag.displayKey = key;
    addDiagEntry('display', 12, event, state);
  }
  function recordStreamFontWrite(node, field) {
    if (streamDiag?.reply?.contains(node)) {
      const writes = streamDiag.fontWrites;
      writes[field] = (writes[field] || 0) + 1;
    }
  }
  function diagNodeId(node) {
    if (!streamDiag.ids.has(node)) streamDiag.ids.set(node, ++streamDiag.nextId);
    return streamDiag.ids.get(node);
  }
  const diagTag = node => node ? diagBlockTags.has(node.localName) ? node.localName : 'other' : null;
  const diagCompactText = text => text.replace(/\s+/g, '');
  function diagReplyShape(body, excerpts) {
    const list = body.children, tail = body.lastElementChild;
    const paragraphs = body.getElementsByTagName('p');
    const positions = list.length ? [...new Set([0, Math.floor(list.length / 2), list.length - 1])] : [];
    if (excerpts) {
      for (const fraction of [0.25, 0.5, 0.75]) {
        const paragraph = paragraphs[Math.floor(paragraphs.length * fraction)];
        const excerpt = diagCompactText(paragraph?.textContent?.trimStart().slice(0, 72) || '');
        if (excerpt.length >= 10 && !excerpts.includes(excerpt)) excerpts.push(excerpt);
      }
    }
    return {
      node: diagNodeId(body), elements: list.length, paragraphs: paragraphs.length,
      sampleNodes: positions.map(pos => ({ pos, node: diagNodeId(list[pos]), tag: diagTag(list[pos]) })),
      tailTag: diagTag(tail),
      tailOpen: tail?.localName === 'details' ? tail.open : null,
      jsrWrapper: !!body.getElementsByClassName('TH-render')[0],
      lwbWrapper: !!body.getElementsByClassName('xiaobaix-iframe-wrapper')[0],
    };
  }
  const diagString = value => typeof value === 'string' ? value : null;
  function diagInput(context, messageId) {
    const model = context?.chat?.[messageId];
    const processor = context?.streamingProcessor;
    return {
      model, processor, raw: diagString(processor?.result),
      text: diagString(model?.mes), override: diagString(model?.extra?.display_text),
    };
  }
  function diagTextLengths(input) {
    return { rawChars: input.raw?.length ?? null, messageChars: input.text?.length ?? null,
      displayOverrideChars: input.override?.length ?? null };
  }
  function diagSameInput(previous, input) {
    if (!input.model || previous?.model !== input.model) return null;
    const same = (a, b) => a === null || b === null ? null : a === b;
    return {
      raw: same(previous.raw, input.raw), message: same(previous.text, input.text),
      effectiveDisplay: same(previous.override || previous.text, input.override || input.text),
    };
  }
  function diagMarkup(text) {
    if (text === null) return null;
    const counts = { details: 0, detailsEnd: 0, div: 0, divEnd: 0, backticks: 0, tildes: 0 };
    for (const [mark, close, tag] of text.matchAll(/<(\/?)(details|div)(?=[\s>])|`{3}|~{3}/gi)) {
      if (mark[0] === '`') counts.backticks++;
      else if (mark[0] === '~') counts.tildes++;
      else counts[tag.toLowerCase() + (close ? 'End' : '')]++;
    }
    return counts;
  }
  function diagTextPresence(body, excerpts) {
    if (!body || !excerpts?.length) return null;
    const paragraphs = new Set();
    for (const paragraph of body.getElementsByTagName('p')) {
      const text = diagCompactText(paragraph.textContent);
      for (const excerpt of excerpts) {
        if (text.includes(excerpt)) paragraphs.add(excerpt);
      }
      if (paragraphs.size === excerpts.length) break;
    }
    const tail = body.lastElementChild;
    const replyText = diagCompactText(body.textContent);
    const closedTail = tail?.localName === 'details' && !tail.open ? diagCompactText(tail.textContent) : '';
    const code = Array.from(body.getElementsByTagName('pre'), pre => diagCompactText(pre.textContent));
    return {
      sampled: excerpts.length, inParagraph: paragraphs.size,
      inReply: excerpts.filter(excerpt => replyText.includes(excerpt)).length,
      inClosedTail: excerpts.filter(excerpt => closedTail.includes(excerpt)).length,
      inPre: excerpts.filter(excerpt => code.some(block => block.includes(excerpt))).length,
    };
  }
  function diagStageDetails(context, input, body) {
    const formatter = context?.messageFormatter;
    const hook = stage => typeof formatter?.hasHooks === 'function' && formatter.stage?.[stage]
      ? Boolean(formatter.hasHooks(formatter.stage[stage])) : null;
    const tail = body?.lastElementChild;
    return {
      formatterHooks: { beforeRegex: hook('BEFORE_REGEX'), afterRegex: hook('AFTER_REGEX'), afterMarkdown: hook('AFTER_MARKDOWN') },
      markup: { raw: diagMarkup(input.raw), message: diagMarkup(input.text), displayOverride: diagMarkup(input.override) },
      tailDetails: tail?.localName === 'details' ? {
        redBird: tail.matches('[data-rbt-mesid]:is(.rbt-think,.custom-rbt-think)'),
        umbrellaControl: !!tail.querySelector(':scope > [data-myriad-details-collapse]'),
        paragraphs: tail.getElementsByTagName('p').length, codeBlock: !!tail.querySelector('pre > code'),
      } : null,
    };
  }
  function wrapDiagMethod(owner, name, call) {
    const own = owner && Object.getOwnPropertyDescriptor(owner, name);
    const original = owner?.[name];
    if (typeof original !== 'function' || (own && !own.writable)) return null;
    const wrapped = function (...args) { return call(original, this, args); };
    if (!Reflect.set(owner, name, wrapped)) return null;
    return () => {
      if (owner[name] !== wrapped) return;
      if (own) Reflect.set(owner, name, original);
      else Reflect.deleteProperty(owner, name);
    };
  }
  function observeDiagFormatter(formatter, messageId, excerpts) {
    if (!formatter?.stage) return () => [];
    const phases = [];
    let current;
    const section = () => ({ calls: 0, chars: 0, matches: new Set() });
    const stop = wrapDiagMethod(formatter, 'runStage', (original, receiver, args) => {
      const output = Reflect.apply(original, receiver, args);
      const [stage, text, base] = args;
      if (base?.messageId !== messageId || base.isReasoning || typeof output !== 'string') return output;
      const stages = formatter.stage;
      if (stage === stages.BEFORE_REGEX) {
        current = null;
        if (phases.length < 6) {
          current = { generating: doc.body.dataset.generating === 'true', input: section(), regexBlocks: section(), markdownBlocks: section() };
          phases.push(current);
        }
      }
      const field = stage === stages.BEFORE_REGEX ? current?.input : stage === stages.AFTER_REGEX ? current?.regexBlocks
        : stage === stages.AFTER_MARKDOWN ? current?.markdownBlocks : null;
      if (field) {
        const value = stage === stages.BEFORE_REGEX ? text : output;
        if (typeof value !== 'string') return output;
        // TT calls the later stages only for blocks that miss the streaming formatter cache.
        field.calls++;
        field.chars += value.length;
        if (field.matches.size < excerpts.length) {
          const compact = diagCompactText(stage === stages.AFTER_MARKDOWN ? value.replace(/<[^<>]*>/g, '') : value);
          for (const excerpt of excerpts) if (compact.includes(excerpt)) field.matches.add(excerpt);
        }
      }
      return output;
    });
    const counts = value => ({ calls: value.calls, chars: value.chars, excerptMatches: value.matches.size });
    return () => {
      stop?.();
      return phases.map(({ generating, input, regexBlocks, markdownBlocks }) => ({
        generating, input: counts(input), regexBlocks: counts(regexBlocks), markdownBlocks: counts(markdownBlocks),
      }));
    };
  }
  function diagNativeWriteState(body, excerpts) {
    if (!body?.isConnected) return null;
    return {
      reply: diagReplyShape(body), textPresence: diagTextPresence(body, excerpts),
      bodyHidden: body.hidden || body.classList.contains('hidden!') || body.style.display === 'none',
      siblingPreview: !!body.parentElement?.querySelector(':scope > :is(.TH-streaming,.mes_streaming)'),
    };
  }
  function armDiagNativeWrite(session, context, processor, body, excerpts) {
    const host = P.__TAURITAVERN__?.api?.chatSurface;
    if (host?.protocolVersion !== 1 || session.nativeSeen.has(processor)) return;
    session.nativeProbe?.stop();
    session.nativeSeen.add(processor);
    const messageId = processor.messageId;
    const restore = [];
    const probe = { stop() {
      P.clearTimeout(probe.timer);
      restore.splice(0).forEach(dispose => dispose());
      if (session.nativeProbe === probe) session.nativeProbe = null;
    } };
    session.nativeProbe = probe;
    const watch = (name, event, waitForCompletion) => {
      const reset = wrapDiagMethod(processor, name, (original, receiver, args) => {
        if (args[0] !== messageId) return Reflect.apply(original, receiver, args);
        reset();
        if (streamDiag !== session || doc.hidden) {
          if (waitForCompletion) probe.stop();
          return Reflect.apply(original, receiver, args);
        }
        const before = diagNativeWriteState(body, excerpts);
        const getPasses = observeDiagFormatter(context.messageFormatter, messageId, excerpts);
        restore.push(getPasses);
        const record = () => {
          try {
            const passes = getPasses();
            if (streamDiag === session) addDiagEntry('nativeWrites', 8, event, {
              run: diagNodeId(processor), managed: host.isManagedOwnershipRequired?.() ?? null,
              before, after: diagNativeWriteState(body, excerpts), passes,
            });
          } catch {
            // Diagnostics must not interrupt the host's write or finalization.
          } finally {
            if (waitForCompletion) probe.stop();
          }
        };
        let pending;
        try {
          pending = Reflect.apply(original, receiver, args);
          return pending;
        } finally {
          if (waitForCompletion && pending?.then) void pending.then(record, record);
          else record();
        }
      });
      if (reset) restore.push(reset);
    };
    watch('writeMesText', 'preview-write', false);
    watch('finalizeIntermediaryMessage', 'finalize-write', true);
    probe.timer = P.setTimeout(() => probe.stop(), 120000);
  }
  function findDiagReply(processor, messageId, chat) {
    const fromProcessor = processor?.messageTextDom;
    if (fromProcessor?.isConnected && (!chat || chat.contains(fromProcessor))) return fromProcessor;
    const selector = Number.isInteger(messageId) && messageId >= 0
      ? `:scope > .mes[mesid="${messageId}"] .mes_text`
      : ':scope > .mes.last_mes:not([is_user="true"]) .mes_text';
    if (chat) return chat.querySelector(selector);
    for (const candidate of doc.querySelectorAll('#chat')) {
      const reply = candidate.querySelector(selector);
      if (reply) return reply;
    }
    return null;
  }
  function sampleStreamDiag(event, context, chat) {
    const session = streamDiag;
    if (!session || doc.hidden) return;
    context ||= P.SillyTavern?.getContext?.();
    const processor = context?.streamingProcessor;
    const messageId = processor?.messageId;
    const body = findDiagReply(processor, messageId, chat);
    const family = VALS.char?.family;
    const input = diagInput(context, messageId);
    const activePreview = event === 'scroll' && body && input.model && processor && !processor.isFinished && !processor.isStopped;
    const excerpts = activePreview ? [] : null;
    const reply = body ? diagReplyShape(body, excerpts) : null;
    if (activePreview) {
      const previous = session.preview;
      let baseline = null;
      if (previous?.input.processor === processor && previous.input.model === input.model) {
        const dropped = previous.reply.node === reply.node && reply.paragraphs < previous.reply.paragraphs;
        const folded = previous.reply.tailTag !== 'details' && reply.tailTag === 'details' && reply.tailOpen === false;
        baseline = previous.baseline;
        if ((dropped || folded) && (input.raw?.length || input.text?.length)) {
          if (!baseline?.length) baseline = previous.excerpts;
          const textPresence = diagTextPresence(body, previous.excerpts);
          if (textPresence && textPresence.inReply < textPresence.sampled) {
            armDiagNativeWrite(session, context, processor, body, previous.excerpts);
          }
          addDiagEntry('previewChanges', 12, dropped ? 'paragraph-drop' : 'closed-tail-appeared', {
            run: diagNodeId(processor), previousMs: previous.ms, previousReply: previous.reply, reply,
            sameInput: diagSameInput(previous.input, input), ...diagTextLengths(input),
            rawStartsWithPrevious: previous.input.raw?.length && input.raw !== null ? input.raw.startsWith(previous.input.raw) : null,
            messageStartsWithPrevious: previous.input.text?.length && input.text !== null ? input.text.startsWith(previous.input.text) : null,
            previousMarkup: diagMarkup(previous.input.override || previous.input.text),
            textPresence,
            ...diagStageDetails(context, input, body),
          });
        }
      }
      session.preview = { input, reply, chat, excerpts, baseline, ms: Math.round(P.performance.now() - session.start) };
    }
    addDiagEntry('rows', diagLimit, event, {
      run: processor && input.model ? diagNodeId(processor) : null,
      generating: doc.body.dataset.generating === 'true', swiping: doc.body.dataset.swiping === 'true',
      enabled: Boolean(S.enabled), ...diagTextLengths(input),
      fontSource: diagFontValue(family), fontReadiness: diagFontReadiness(family),
      reply,
      mutationNode: session.reply ? diagNodeId(session.reply) : null, fontWrites: session.fontWrites,
    });
    session.reply = body;
    session.fontWrites = {};
  }
  function clearDiagFinish(session) {
    P.clearTimeout(session.finishTimer);
    session.finishTimer = 0;
    session.finish?.observer?.disconnect();
    session.finish = null;
    session.preview = null;
  }
  function observeDiagFinish(trace, body) {
    trace.activity = { addedChildNodes: 0, removedChildNodes: 0, maxRemovedChildNodes: 0,
      sawAriaBusy: body.getAttribute('aria-busy') === 'true' };
    trace.collect = records => {
      for (const record of records) {
        if (record.type === 'attributes') {
          if (record.oldValue === 'true') trace.activity.sawAriaBusy = true;
        } else {
          trace.activity.addedChildNodes += record.addedNodes.length;
          trace.activity.removedChildNodes += record.removedNodes.length;
          trace.activity.maxRemovedChildNodes = Math.max(trace.activity.maxRemovedChildNodes, record.removedNodes.length);
        }
      }
      if (body.getAttribute('aria-busy') === 'true') trace.activity.sawAriaBusy = true;
    };
    trace.observer = new P.MutationObserver(trace.collect);
    trace.observer.observe(body, { childList: true, attributes: true, attributeFilter: ['aria-busy'], attributeOldValue: true });
  }
  function addDiagPhase(event, context, input, body, trace) {
    trace.collect?.(trace.observer.takeRecords());
    addDiagEntry('phases', 25, event, {
      run: trace.run, reply: body ? diagReplyShape(body) : null,
      sameInput: diagSameInput(trace.input, input), ...diagTextLengths(input),
      textPresence: diagTextPresence(body, trace.baseline),
      ...diagStageDetails(context, input, body),
      activity: body && trace.body === body && trace.activity ? { ...trace.activity } : null,
    });
    trace.input = input;
    if (trace.activity) {
      trace.activity.addedChildNodes = trace.activity.removedChildNodes = trace.activity.maxRemovedChildNodes = 0;
      trace.activity.sawAriaBusy = trace.body.getAttribute('aria-busy') === 'true';
    }
  }
  function recordStreamPhase(event, messageId) {
    const session = streamDiag;
    if (!session || doc.hidden || !Number.isInteger(messageId) || messageId < 0) return;
    const context = P.SillyTavern?.getContext?.();
    const processor = context?.streamingProcessor;
    if (processor?.messageId !== messageId || !(processor.isFinished || processor.isStopped)) return;
    const input = diagInput(context, messageId);
    if (!input.model) return;
    let trace = session.finish;
    const previous = session.preview?.input.processor === processor ? session.preview : null;
    const chat = trace?.chat || previous?.chat;
    const body = (chat?.isConnected && findDiagReply(processor, messageId, chat)) || findDiagReply(processor, messageId);
    if (!trace || trace.processor !== processor || trace.input?.model !== input.model) {
      clearDiagFinish(session);
      trace = session.finish = { processor, run: diagNodeId(processor), body, chat,
        input: previous?.input || null, baseline: previous?.baseline || null };
      if (body) observeDiagFinish(trace, body);
      session.finishTimer = P.setTimeout(() => clearDiagFinish(session), 12000);
    }
    addDiagPhase(event, context, input, body, trace);
    if (event !== 'message-rendered-after') return;
    P.clearTimeout(session.finishTimer);
    session.finishTimer = P.setTimeout(() => {
      if (streamDiag === session && session.finish === trace && !doc.hidden) {
        const latest = P.SillyTavern?.getContext?.();
        const settled = diagInput(latest, messageId);
        if (settled.model === input.model && (!settled.processor || settled.processor === processor)) {
          const root = trace.body?.closest('#chat') || trace.chat;
          const settledBody = (root?.isConnected && findDiagReply(null, messageId, root)) || findDiagReply(null, messageId);
          addDiagPhase('render-settled', latest, settled, settledBody, trace);
        }
      }
      if (session.finish === trace) clearDiagFinish(session);
    }, 150);
  }
  function onDiagScroll(event) {
    const session = streamDiag;
    if (!session || session.scrollTimer || event.target?.id !== 'chat') return;
    const chat = event.target;
    session.scrollTimer = P.setTimeout(() => {
      session.scrollTimer = 0;
      if (streamDiag === session && chat.isConnected && (session.generating || session.swiping)) sampleStreamDiag('scroll', null, chat);
    }, diagScrollDelay);
  }
  function syncDiagLifecycle() {
    const session = streamDiag;
    const generating = doc.body.dataset.generating === 'true', swiping = doc.body.dataset.swiping === 'true';
    const wasActive = session.generating || session.swiping;
    if (generating && !session.generating) {
      session.nativeProbe?.stop();
      clearDiagFinish(session);
      for (const [type, listener, first] of session.phaseListeners) {
        if (first) session.eventSource.makeFirst(type, listener);
        else session.eventSource.makeLast?.(type, listener);
      }
    }
    if (generating !== session.generating) sampleStreamDiag(generating ? 'generation-start' : 'generation-end');
    if (swiping !== session.swiping) sampleStreamDiag(swiping ? 'swipe-start' : 'swipe-end');
    session.generating = generating;
    session.swiping = swiping;
    if (!wasActive && (generating || swiping)) {
      doc.addEventListener('scroll', onDiagScroll, { capture: true, passive: true });
    } else if (wasActive && !generating && !swiping) {
      doc.removeEventListener('scroll', onDiagScroll, true);
      P.clearTimeout(session.scrollTimer);
      session.scrollTimer = 0;
      session.reply = null;
      session.fontWrites = {};
      if (session.preview && !session.finishTimer) session.finishTimer = P.setTimeout(() => clearDiagFinish(session), 12000);
    }
  }
  function startStreamDiag() {
    const session = {
      start: P.performance.now(), rows: [], display: [], phases: [], features: [], previewChanges: [], nativeWrites: [],
      ids: new WeakMap(), nativeSeen: new WeakSet(), nextId: 0, reply: null, fontWrites: {}, dropped: 0,
      generating: false, swiping: false, scrollTimer: 0, finishTimer: 0, phaseListeners: [],
    };
    streamDiag = session;
    recordSettingsDiag();
    recordDisplayDiag('start');
    session.lifecycle = new P.MutationObserver(syncDiagLifecycle);
    session.lifecycle.observe(doc.body, { attributes: true, attributeFilter: ['data-generating', 'data-swiping'] });
    syncDiagLifecycle();
    const context = P.SillyTavern?.getContext?.();
    session.eventSource = context?.eventSource;
    if (!session.eventSource?.makeFirst || !session.eventSource?.removeListener) return;
    for (const [type, event, first] of [
      [context.eventTypes?.MESSAGE_RECEIVED, 'message-received-before', true],
      [context.eventTypes?.MESSAGE_RECEIVED, 'message-received-after', false],
      [context.eventTypes?.CHARACTER_MESSAGE_RENDERED, 'message-rendered', true],
      [context.eventTypes?.CHARACTER_MESSAGE_RENDERED, 'message-rendered-after', false],
    ]) {
      if (!type) continue;
      const listener = id => recordStreamPhase(event, id);
      if (first) session.eventSource.makeFirst(type, listener);
      else session.eventSource.on(type, listener);
      session.phaseListeners.push([type, listener, first]);
    }
  }
  function stopStreamDiag() {
    if (!streamDiag) return;
    streamDiag.lifecycle.disconnect();
    streamDiag.nativeProbe?.stop();
    P.clearTimeout(streamDiag.scrollTimer);
    clearDiagFinish(streamDiag);
    doc.removeEventListener('scroll', onDiagScroll, true);
    for (const [type, listener] of streamDiag.phaseListeners) streamDiag.eventSource.removeListener(type, listener);
    streamDiag = null;
  }
  function streamDiagText() {
    recordSettingsDiag();
    recordDisplayDiag('copy');
    if (streamDiag.generating || streamDiag.swiping) sampleStreamDiag('copy');
    const ua = P.navigator.userAgent;
    const platform = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' :
      /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'macOS' : 'other';
    const browser = ua.match(/(?:EdgA?|Chrome|CriOS|Firefox|FxiOS|Version)\/\d+/g)?.at(-1) || 'other';
    const nested = [...scopes.values()].filter(scope => scope.parent);
    const coverage = {
      enabled: surfaceStylesActive, framesSeen: frames.size,
      frameStyles: nested.filter(scope => isDocument(scope.root) && scope.style?.isConnected).length,
      shadowStyles: nested.filter(scope => !isDocument(scope.root) && scope.style?.isConnected).length,
      inlineOverrides: [...scopes.values()].reduce((total, scope) => total + scope.inline.size, 0),
      statusLocks: statusLocks.size, topLocks: topLocks.size,
    };
    const activeProfile = !EF?.src ? 'base' : EF.src.cancel === 'runuse' ? 'session-preset' :
      String(S.bind[curTheme()] || '').startsWith('font:') ? 'theme-font' : 'theme-preset';
    const applied = {
      profile: activeProfile, eye: Boolean(EF?.eye),
      colorOverrides: CKEYS.filter(key => EF?.colors[key]),
      groups: GROUPS.map(scope => {
        const { family, size, weight, lineHeight } = VALS[scope] || {};
        return { scope, font: diagFontValue(family), readiness: diagFontReadiness(family), size, weight, lineHeight };
      }),
    };
    const { display, phases, features, settings, previewChanges, nativeWrites } = streamDiag;
    const rows = streamDiag.rows.slice();
    let dropped = streamDiag.dropped;
    const limit = 59000 - JSON.stringify({ display, phases, features, settings, coverage, applied, previewChanges, nativeWrites }).length;
    const sizes = rows.map(row => JSON.stringify(row).length + 1);
    let size = sizes.reduce((sum, n) => sum + n, 0);
    for (const discard of [row => row.event === 'scroll', () => true]) {
      for (let i = 0; size > limit && i < rows.length - 1; i++) {
        if (!rows[i] || !discard(rows[i])) continue;
        rows[i] = null;
        size -= sizes[i];
        dropped++;
      }
    }
    return JSON.stringify({
      kind: 'TT-FontManager diagnostic', schema: 4, extension: VERSION, platform, browser,
      viewport: [P.innerWidth, P.innerHeight], pixelRatio: P.devicePixelRatio,
      scrollSampleMs: diagScrollDelay, dropped, settings, coverage, applied, features, display, phases, previewChanges, nativeWrites, rows: rows.filter(Boolean),
    });
  }

  /* ========== 启动 ========== */
  theme(); updEnable(); updBall(); apply(); applySize(); placeBall();
  startStreamDiag();
  themeScheme?.addEventListener?.('change', onHostScheme);
  doc.addEventListener('visibilitychange', onHostResume);
  P.addEventListener('pageshow', onHostResume);
  P.addEventListener('focus', onHostResume);
  /* 扩展设置入口 */
  let extT = 0, extMsgT = 0, extTry = 0;
  const ballVisible = () => !!(S.ui.ball && !S.ui.ballHidden);
  const refreshExt = () => {
    const box = doc.getElementById('fm-ext-settings'); if (!box) return;
    box.querySelector('#fm-ext-vt').textContent = '当前版本 v' + VERSION;
    box.querySelector('#fm-ext-sw').textContent = S.enabled ? '关闭字体管理' : '开启字体管理';
    box.querySelector('#fm-ext-ball').textContent = ballVisible() ? '关闭悬浮球' : '打开悬浮球';
    box.querySelector('#fm-diag-copy').disabled = !streamDiag;
  };
  const extMsg = t => { const n = doc.getElementById('fm-ext-msg'); if (!n) return; n.textContent = t ? ' • ' + t : ''; clearTimeout(extMsgT); if (t && !/…$/.test(t)) extMsgT = later(() => { n.textContent = ''; }, 4000); };
  const addExtEntry = () => {
    if (doc.getElementById('fm-ext-settings')) return true;
    const host = doc.getElementById('extensions_settings2') || doc.getElementById('extensions_settings');
    if (!host) return false;
    const box = doc.createElement('div');
    box.id = 'fm-ext-settings';
    box.className = 'extension_container';
    box.innerHTML = '<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><span style="display:flex;align-items:center;gap:14px;background:none!important;background-color:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;text-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;"><b style="background:none!important;background-color:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;text-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;">' + esc(NAME) + '</b></span><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>'
      + '<div class="inline-drawer-content"><div style="display:flex;flex-direction:column;gap:8px;padding:2px 0 12px">'
      + '<div style="display:flex;gap:8px">'
      + '<div id="fm-ext-sw" class="menu_button" style="margin:0;flex:1 1 0;justify-content:center;text-align:center"></div>'
      + '<div id="fm-ext-ball" class="menu_button" style="margin:0;flex:1 1 0;justify-content:center;text-align:center"></div>'
      + '</div>'
      + '<div style="display:flex;align-items:stretch;gap:8px">'
      + '<div id="fm-ext-ver" class="menu_button" style="margin:0;flex:1 1 auto;justify-content:flex-start;text-align:left;flex-wrap:wrap;cursor:default;pointer-events:none;background:transparent!important;box-shadow:none!important;border:1px solid var(--SmartThemeBorderColor, rgba(128,128,128,.4))!important"><span id="fm-ext-vt"></span><span id="fm-ext-msg" style="opacity:.75;white-space:pre-wrap"></span></div>'
      + '</div>'
      + '<details><summary>版本更新说明</summary>'
      + '<strong>v1.9.17</strong><ul><li>修复「跟随酒馆」在系统深浅色切换后保留旧正文颜色的问题；手动配色和排版设置保持不变。</li></ul>'
      + '<strong>v1.9.16</strong><ul><li>正文新增左右边距与首行缩进；可细调划线长度、着重点和高亮宽高。</li><li>撤下测试版首字下沉；新增设置不改写流式正文。</li></ul>'
      + '</details>'
      + '<details><summary>诊断日志</summary>'
      + '<p>自动保留本页近期的功能状态和操作结果。遇到问题后，直接复制日志。</p>'
      + '<div style="display:flex;flex-wrap:wrap;gap:8px">'
      + '<button type="button" id="fm-diag-copy" class="menu_button">复制诊断日志</button>'
      + '</div><div id="fm-diag-status" role="status"></div>'
      + '<textarea id="fm-diag-log" aria-label="诊断日志" rows="4" style="width:100%;user-select:text;-webkit-user-select:text" readonly hidden></textarea></details>'
      + '</div></div></div>';
    if (!doc.getElementById('fm-ext-style')) {
      const st = doc.createElement('style');
      st.id = 'fm-ext-style';
      st.textContent = '#fm-ext-settings .inline-drawer-header span,#fm-ext-settings .inline-drawer-header b{background:none!important;border:0!important;box-shadow:none!important;color:inherit!important}'
        + '#fm-ext-settings .inline-drawer-header span::before,#fm-ext-settings .inline-drawer-header span::after,#fm-ext-settings .inline-drawer-header b::before,#fm-ext-settings .inline-drawer-header b::after{content:none!important;display:none!important}'
        + '#fm-ext-settings #fm-diag-log[hidden]{display:none!important}';
      doc.head.appendChild(st);
    }
    host.appendChild(box);
    box.querySelector('.inline-drawer-toggle').addEventListener('click', () => later(refreshExt, 50));
    box.querySelector('#fm-ext-sw').addEventListener('click', e => {
      e.stopPropagation();
      S.enabled = !S.enabled; apply(); save(); updEnable();
      refreshExt();
      extMsg(S.enabled ? '字体管理已开启' : '字体管理已关闭');
    });
    box.querySelector('#fm-ext-ball').addEventListener('click', e => {
      e.stopPropagation();
      if (ballVisible()) S.ui.ball = false; else { S.ui.ball = true; S.ui.ballHidden = false; }
      updBall(); keepBall(); save();
      if (panel.style.display === 'flex') render();
      refreshExt();
      extMsg(ballVisible() ? '悬浮球已打开，双击屏幕任意处可隐藏 / 显示' : '悬浮球已关闭');
    });
    const diagStatus = box.querySelector('#fm-diag-status'), diagLog = box.querySelector('#fm-diag-log');
    box.querySelector('#fm-diag-copy').addEventListener('click', async () => {
      if (!streamDiag) return;
      const session = streamDiag;
      const report = streamDiagText();
      try {
        await P.navigator.clipboard.writeText(report);
        if (streamDiag !== session) return;
        diagLog.hidden = true;
        diagStatus.textContent = '诊断日志已复制。';
      } catch {
        if (streamDiag !== session) return;
        diagLog.value = report;
        diagLog.hidden = false;
        diagLog.focus();
        diagLog.select();
        diagStatus.textContent = '系统剪贴板不可用，可长按日志手动复制。';
      }
    });
    refreshExt();
    return true;
  };
  const tryExt = () => { if (addExtEntry() || ++extTry > 30) return; extT = later(tryExt, 1000); };
  tryExt();
  tryWand();
  let lastTheme = curTheme();
  const themeT = P.setInterval(() => { try {
    if (doc.hidden) return;
    const c = curTheme(); let rec = false;
    if (c && c !== S.lastTheme) { S.lastTheme = c; if (S.use && S.use.theme !== c) S.use = null; rec = true; save(); }
    if (c === lastTheme && !rec) return;
    lastTheme = c; apply(); theme();
    recordFeatureDiag('host-theme', { changed: true });
    if (panel.style.display === 'flex' && !pick && (rec || S.tab === 'fonts' || S.tab === 'look' || (S.tab === 'color' && S.colorFollow))) render();
  } catch (x) {} }, 1500);

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    stopStreamDiag();
    hostPaletteObserver?.disconnect();
    if (themeFrame) P.cancelAnimationFrame(themeFrame);
    themeScheme?.removeEventListener?.('change', onHostScheme);
    doc.removeEventListener('visibilitychange', onHostResume);
    P.removeEventListener('pageshow', onHostResume);
    P.removeEventListener('focus', onHostResume);
    clearTimeout(applyT); clearTimeout(saveT); clearTimeout(toastT); clearTimeout(fontUiT); clearTimeout(wandT); clearTimeout(extT); clearTimeout(extMsgT); clearInterval(themeT); clearTimeout(inT); clearTimeout(ballTapT); clearTimeout(previewReleaseTimer);
    clearSurfaces();
    for (const id of fileSources.keys()) releaseFontUrl(id);
    P.removeEventListener('resize', onResize);
    doc.removeEventListener('pointerdown', onOutDown, true); doc.removeEventListener('pointerup', onOutUp, true); doc.removeEventListener('pointercancel', onOutCancel, true);
    doc.removeEventListener('pointerup', onTap2, true);
    doc.removeEventListener('dblclick', wake, true);
    ['fm-style', 'fm-style-top', 'fm-prose-palette', 'fm-lang-style', 'fm-ui-style', 'fm-btn', 'fm-panel', 'fm-wand', 'fm-ext-settings', 'fm-ext-style'].forEach(id => { const n = doc.getElementById(id); if (n) n.remove(); });
    sbDirty = true;
    sbFix();
    doc.querySelectorAll('[data-fm-font]').forEach(n => n.remove());
    try { clearTimeout(tpT); tpClear(); } catch (x) {}
    faces.forEach(f => { try { doc.fonts.delete(f); } catch (x) {} });
    doc.documentElement.removeAttribute('data-fm');
    window.removeEventListener('pagehide', cleanup);
    delete P.__fm_cleanup;
  };
  P.__fm_cleanup = cleanup;
  window.addEventListener('pagehide', cleanup);
})();
