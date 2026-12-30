// node stills.js 0.5 2 4 ...   single frames at the seconds given, into out/
const { bundle } = require('@remotion/bundler'), { renderStill, selectComposition, openBrowser } = require('@remotion/renderer'), path = require('path'), fs = require('fs');
(async () => { fs.mkdirSync('out', { recursive: true }); const exe = process.env.CHROME || '/opt/pw-browsers/chromium', chromeMode = 'chrome-for-testing';
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }), o = { browserExecutable: exe, chromeMode, chromiumOptions: { gl: 'angle' } };
  const puppeteerInstance = await openBrowser('chrome', o), inputProps = { clip: process.env.CLIP || null, sound: false }, composition = await selectComposition({ serveUrl, id: 'promo-r7', inputProps, puppeteerInstance, ...o });
  const q = process.argv.slice(2).map(Number); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const s = q.shift(); await renderStill({ composition, serveUrl, inputProps, puppeteerInstance, ...o, frame: Math.min(1559, Math.round(s * 30)), imageFormat: 'jpeg', jpegQuality: 90, output: `${process.env.OUT || 'out'}/s${s.toFixed(2).padStart(5, '0')}.jpg` }); } }));
  await puppeteerInstance.close({ silent: true }); })().catch((e) => { console.error(String(e.message).slice(0, 1500)); process.exit(1); });
