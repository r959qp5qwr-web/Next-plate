// Next Plate v6 (context engine; docs/ARCHITECTURE-v6.md):  ESBUILD=<path> node build6.js
// Page = v4 Raw Linen stylesheet and icons + v5/v6 extra CSS + core (v5 core, v6 params, v6 engine) + app (v5 drawing helpers, v6 screens).
const fs = require('fs');
const rd = f => fs.readFileSync(f, 'utf8');
const v4 = rd('src/v4/shell.html').split('\n');
const close = v4.indexOf('</style>'), appAt = v4.findIndex(l => l.startsWith('<div class="app"'));
if (close < 0 || appAt < 0) throw new Error('v4 shell layout changed');
const head = v4.slice(0, close).join('\n'), icons = v4.slice(close, appAt).join('\n');
// One palette: the Raw Linen paper in every scheme. The base sheet still carries the old teal dark-mode colours, which phones in dark mode
// picked up under the Raw Linen layer (illegible dark-on-dark text). They are removed here, and the page declares a light-only scheme.
const headLight = head.replace(/@media \(prefers-color-scheme:dark\)\{:root:not\(\[data-theme="light"\]\)\{[^}]*\}\}/g, '').replace(/:root\[data-theme="dark"\]\{[^}]*\}/g, '');
if (/prefers-color-scheme:dark/.test(headLight)) throw new Error('a dark-mode rule is still in the base sheet');
// The three type files are served from this site (hosted/v6/fonts, SIL Open Font License), not from Google: no phone's address goes to a font host
// (release audit; owner, 25 Dec). Same files Google serves for the Latin range, so the look does not change. Two families the final look never uses are gone.
const FONTS = [['EB Garamond', 'normal', '400 800', 'eb-garamond'], ['EB Garamond', 'italic', '400 600', 'eb-garamond-italic'], ['Caveat', 'normal', '500 700', 'caveat']];
const FACES = '<style>' + FONTS.map(f => `@font-face{font-family:"${f[0]}";font-style:${f[1]};font-weight:${f[2]};font-display:swap;src:url(fonts/${f[3]}.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`).join('') + '</style>';
const LINKS = /<link rel="preconnect" href="https:\/\/fonts[^>]*>\n?|<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>\n?/g;
if ((headLight.match(LINKS) || []).length !== 3) throw new Error('the font links moved in src/v4/shell.html');
FONTS.forEach(f => { if (!fs.existsSync('hosted/v6/fonts/' + f[3] + '.woff2')) throw new Error('missing font file ' + f[3]); });
const headOwn = FACES + '\n' + headLight.replace(LINKS, '');
if (/fonts\.g(?:oogleapis|static)/.test(headOwn)) throw new Error('a Google font link is still in the page');
const core = [rd('src/v5/core.js'), rd('src/v6/params.js'), rd('src/v6/foods.js'), rd('src/v6/home.js'), rd('src/v6/usual.js'), rd('src/v6/synonyms.js'), rd('src/v6/learn.js'), rd('src/v6/engine.js')].join('\n');
// drawing helpers are taken from the v5 app as they are: everything before its state block, and the helper block after it
const a5 = rd('src/v5/app.js'), s0 = a5.indexOf('/* ---------- state ---------- */'), s1 = a5.indexOf('/* ---------- motion helpers (from v4) ---------- */'), s2 = a5.indexOf('/* ---------- the meal after the person');
if (s0 < 0 || s1 < 0 || s2 < 0) throw new Error('v5 app markers moved');
const js = a5.slice(0, s0) + a5.slice(s1, s2) + rd('src/v6/plate.js') + '\n' + rd('src/v6/policy.js') + '\n' + rd('src/v6/app.js');
// The v6 masthead has no tagline (owner, 14 Nov, option survey): the date line keeps the date and the issue number.
const markup = rd('src/v5/markup.html'), TAG = '<em>your daily plate, journalled</em>';
if (!markup.includes(TAG)) throw new Error('masthead tagline moved in src/v5/markup.html');
// On scroll the date line and the food line go up with the page; the name, the meal tabs and the ask bar stay (owner, 14 Nov, option
// survey). The two lines move from the fixed header to the top of the scrolling area, in the same order and with the same rules.
const MAST = markup.match(/\n\s*<p class="mast"[^\n]*<\/p>/), FOOD = markup.match(/\n\s*<button type="button" class="myfood" id="myfood"[^\n]*<\/button>/);
if (!MAST || !FOOD || !markup.includes('<main class="scroll" id="scroll">')) throw new Error('masthead lines moved in src/v5/markup.html');
const body = markup.replace(MAST[0], '').replace(FOOD[0], '')
  .replace('<main class="scroll" id="scroll">', () => '<main class="scroll" id="scroll">\n    <div class="dateline" id="dateline">' + MAST[0].replace(TAG, '') + FOOD[0] + '\n    </div>')
  .replace('/*CORE*/', () => core).replace('/*APP*/', () => js);
const shell = headOwn + '\n' + rd('src/v5/extra.css') + '\n' + rd('src/v6/extra.css') + '\n' + rd('src/v6/legible.css') + '\n' + icons + '\n' + body;
const top = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#F2ECE1"><meta name="color-scheme" content="only light"><style>body{margin:0}[hidden]{display:none!important}:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}</style></head><body>';
const page = top + shell + '</body></html>';
fs.mkdirSync('hosted/v6', { recursive: true });
fs.writeFileSync('hosted/v6/index.html', page);
console.log('hosted/v6/index.html', page.length, 'bytes');
const esbPath = process.env.ESBUILD;
if (esbPath) {
  const esb = require(esbPath), o = { minify: true, charset: 'ascii', target: 'es2018' };
  const minCore = c => esb.transformSync(c, { ...o, minifyIdentifiers: false }).code.trim();
  const min = page.replace(/<script id="np-core">([\s\S]*?)<\/script>/, (m, c) => '<script id="np-core">' + minCore(c) + '</script>')
    .replace(/<script>([\s\S]*?)<\/script>/, (m, c) => '<script>' + esb.transformSync(c, o).code.trim() + '</script>')
    .replace(/<style>([\s\S]*?)<\/style>/g, (m, c) => '<style>' + esb.transformSync(c, { loader: 'css', minify: true, charset: 'ascii' }).code.trim() + '</style>')
    .replace(/>\s+</g, '><');
  fs.writeFileSync('hosted/v6/index.min.html', min);
  console.log('hosted/v6/index.min.html', min.length, 'bytes');
  // The v5 screens with the newest core. Not a release target: the v6 page is the one served (PAGE_PATH on the host), and a rollback is by PAGE_REF.
  // It keeps the core current for the server's default PAGE_PATH; it has none of the v6 screens' S10-S12 protection and nothing tests its screens.
  const m5 = rd('hosted/v5/index.min.html').replace(/<script id="np-core">([\s\S]*?)<\/script>/, () => '<script id="np-core">' + minCore(core) + '</script>');
  fs.writeFileSync('hosted/v5/index.min.html', m5);
  console.log('hosted/v5/index.min.html (v5 screens, v6 core)', m5.length, 'bytes');
}
