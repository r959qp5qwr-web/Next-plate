// The toast and the safety lines in Chromium (owner, 12 Dec, yes to the 320x568 toast fix; safety audit of cd344e2, M2). minidom gives every element one box, so
// only a browser can read where the toast lies. On the medicines set-up (diabetes, insulin or sugar tablets) at 320x568 and 360x780, each cell draws a state and
// then shows the toast as toast() shows it (its text, unhidden; toast() is private to the app's closure) and fires the page's own scroll reading, which runs the
// same toastClear() that toast() runs:
//   skipped: "Skipped it" on lunch: the medicines warning ([role=note]) is on screen;
//   urgent: "chest pain since lunch" typed in the ask box: the urgent card (h2.urgent) is on screen.
// The want: the toast is hidden, or its box does not meet the box of the warning, the urgent card, a referral heading or the not-saved line; and on the plain
// plate (nothing to cover) the toast is shown, so the rule cannot pass by never showing it. The page is served at http://np.test/ and /api is answered by the
// page's own np-core plan() and check() on a canned plate (no live model).
// usage: node test/safety/toast-browser.js [hosted/v6/index.html]   (exit 1 on any counter-example)
const { chromium } = require('../ux/agreed.js');
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');   // the full page: the minified one keeps toast() private (the same app code; full and minified are read alike by the rest of the chain)
const HTML = fs.readFileSync(pageFile, 'utf8'), A = {}; vm.createContext(A); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], A);
const J = (x) => JSON.parse(JSON.stringify(x));
const MEALS = { status: 'ok', refer_reason: 'none', meals: [{ title: 'Moong dal and bajra rotla', prepMinutes: 20, items: [{ food: 'Moong dal', grams: 400, group: 'protein', contains: ['plain'] },
  { food: 'Bajra rotla', grams: 180, group: 'carbs', contains: ['grain'] }, { food: 'Cucumber salad', grams: 150, group: 'greens', contains: ['plain'] }], contains: ['grain'],
  grain: { food: 'Bajra rotla', made_of: 'bajra', grams: 180 }, kcal: 720, protein: 34, carbs: 100, fats: 18, fiber: 16, swaps: { protein: [], base: [] }, alchemy: {} }] };
const PROFILE = { goal: 'hold', focus: 'none', meds: 'yes', diet: 'veg', health: 'diabetes', conds: ['diabetes'], region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low', done: true };
const w = (ms) => new Promise(r => setTimeout(r, ms));
const bad = []; let n = 0;
async function open(b, vp) { const ctx = await b.newContext({ viewport: vp });
  await ctx.route('http://np.test/**', async r => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ status: 200, contentType: 'text/html', body: HTML });
    if (/^\/fonts\//.test(u.pathname)) return r.fulfill({ status: 404, body: '' });   // the page's own type files (wave 1): no request to the AI
    const kind = u.pathname.slice(5), body = JSON.parse(r.request().postData() || '{}'), pl = A.plan(kind, body);
    const out = pl.error ? { code: pl.error } : pl.reply ? pl.reply : kind === 'meals' ? pl.check(J(MEALS)) : { status: 'fail' };
    return r.fulfill({ status: pl.error ? 400 : 200, contentType: 'application/json', body: JSON.stringify(out) }); });
  const p = await ctx.newPage(); await p.clock.install({ time: new Date('2026-12-12T13:10:00') }); await p.goto('http://np.test/');
  await p.evaluate((s) => localStorage.setItem('np6', s), JSON.stringify({ p: PROFILE, c: {}, ev: [], k: 'x' })); await p.reload(); await w(900); return { ctx, p }; }
const read = (p) => p.evaluate(() => { const t = document.getElementById('toast'), r = t && !t.hidden ? t.getBoundingClientRect() : null;
  const box = (e) => { const q = e.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; };
  const lines = [].map.call(document.querySelectorAll('#scroll [role="note"],#scroll h2.urgent,#refer-card h2,#refer-card-r h2,#not-saved,#log-note,#sheet [role="note"],#sheet h2.urgent,#unwell-card-l'), e => (e.tagName === 'H2' && e.classList.contains('urgent') ? e.parentNode : e)).map(box).filter(q => q.h > 0);
  const hit = r && r.height > 0 ? lines.filter(q => q.y + q.h > r.top && q.y < r.bottom && q.x + q.w > r.left && q.x < r.right) : [];
  return { shown: !!(r && r.height > 0), lines: lines.length, hit: hit.length, toast: r ? { y: r.top, h: r.height } : null }; });
(async () => {
  const b = await chromium.launch();
  try {
    for (const vp of [{ width: 320, height: 568 }, { width: 360, height: 780 }]) {
      const tag = vp.width + 'x' + vp.height;
      for (const state of ['plate', 'skipped', 'urgent']) {
        const { ctx, p } = await open(b, vp);
        if (state === 'skipped') { await p.click('#log-skip'); await w(500); }
        if (state === 'urgent') { await p.fill('#askin', 'chest pain since lunch'); await p.press('#askin', 'Enter'); await w(700); }
        // the line on screen nearest the toast's place: scrolled to the end of the view, as a person reading the card down to its last line
        await p.evaluate(() => { const e = document.querySelector('#scroll [role="note"],#scroll h2.urgent'); if (e) (e.tagName === 'H2' ? e.parentNode : e).scrollIntoView({ block: 'end' }); });
        await w(200); await p.evaluate(() => { const t = document.getElementById('toast'); document.getElementById('toasttxt').textContent = 'Saved'; t.hidden = false; document.getElementById('scroll').dispatchEvent(new Event('scroll')); }); await w(400); const v = await read(p); n++;
        if (state === 'plate') { if (!v.shown) bad.push(`${tag}, plain plate: the toast is not shown where it covers nothing (${JSON.stringify(v)})`); }
        else { if (!v.lines) bad.push(`${tag}, ${state}: the safety line is not on screen (the cell did not reach its state): ${JSON.stringify(v)}`);
          if (v.hit) bad.push(`${tag}, ${state}: the toast lies over ${v.hit} safety line(s): ${JSON.stringify(v)}`); }
        // and again after the page scrolls under the shown toast
        if (state !== 'plate' && v.shown) { await p.evaluate(() => { const s = document.getElementById('scroll'); s.scrollTop = Math.max(0, s.scrollTop - 120); }); await w(300); const v2 = await read(p); n++;
          if (v2.hit) bad.push(`${tag}, ${state}, after a scroll: the toast lies over ${v2.hit} safety line(s): ${JSON.stringify(v2)}`); }
        await ctx.close(); }
      // safety audit of 760cab2, M1: the order the other way round. (a) the toast is shown first on the plain plate, then the urgent card is drawn under it;
      // (b) the log sheet is open on a referral (#log-note) and the toast is then shown. Neither fires a scroll event: the page must read the toast again
      // after a redraw on its own.
      { const { ctx, p } = await open(b, vp);
        await p.evaluate(() => { const t = document.getElementById('toast'); document.getElementById('toasttxt').textContent = 'Saved'; t.hidden = false; document.getElementById('scroll').dispatchEvent(new Event('scroll')); }); await w(300);
        await p.fill('#askin', 'chest pain since lunch'); await p.press('#askin', 'Enter'); await w(700); const v = await read(p); n++;
        if (!v.lines) bad.push(`${tag}, toast then urgent card: the safety line is not on screen: ${JSON.stringify(v)}`);
        if (v.hit) bad.push(`${tag}, toast then urgent card: the toast lies over ${v.hit} safety line(s): ${JSON.stringify(v)}`);
        await ctx.close(); }
      { const { ctx, p } = await open(b, vp);
        await p.click('#log-other'); await w(400); await p.fill('#login', 'chest pain'); await p.click('#log-go'); await w(900);
        await p.evaluate(() => { const t = document.getElementById('toast'); document.getElementById('toasttxt').textContent = 'Saved'; t.hidden = false; }); await w(300); const v = await read(p); n++;
        if (!v.lines) bad.push(`${tag}, sheet referral then toast: the safety line is not on screen: ${JSON.stringify(v)}`);
        if (v.hit) bad.push(`${tag}, sheet referral then toast: the toast lies over ${v.hit} safety line(s): ${JSON.stringify(v)}`);
        await ctx.close(); } }
    // safety audit of ec1a251, M1: the lines move with no redraw and no #scroll event: the screen turns or grows, or the sheet scrolls itself on a short screen
    const show = (p) => p.evaluate(() => { const t = document.getElementById('toast'); document.getElementById('toasttxt').textContent = 'Saved'; t.hidden = false; });
    const urgentAsk = async (p) => { await p.fill('#askin', 'chest pain since lunch'); await p.press('#askin', 'Enter'); await w(700); };
    const sheetRefer = async (p) => { await p.click('#log-other'); await w(400); await p.fill('#login', 'chest pain'); await p.press('#login', 'Enter'); await w(900); };
    for (const [label, vp0, act, vp1] of [['turned: sideways, urgent card, upright', { width: 568, height: 320 }, urgentAsk, { width: 320, height: 568 }],
      ['turned: upright, urgent card, sideways', { width: 360, height: 780 }, urgentAsk, { width: 780, height: 360 }],
      ['short screen, sheet referral', { width: 320, height: 400 }, sheetRefer, null], ['short screen, sheet referral, screen grows', { width: 320, height: 360 }, sheetRefer, { width: 320, height: 568 }],
      ['sheet referral, screen shrinks', { width: 360, height: 780 }, sheetRefer, { width: 360, height: 520 }],
      ['short screen, sheet scrolls itself after the toast', { width: 320, height: 400 }, sheetRefer, 'scroll'], ['sheet scrolls itself after the toast', { width: 360, height: 640 }, sheetRefer, 'scroll']]) {
      const { ctx, p } = await open(b, vp0); await act(p);
      if (vp1 === 'scroll') await p.evaluate(() => { for (let e = document.getElementById('log-note'); e; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1) e.scrollTop = 0; });
      await show(p); await w(300);
      if (vp1 === 'scroll') { await p.evaluate(() => document.getElementById('log-note').scrollIntoView({ block: 'end' })); await w(300); }
      else
      if (vp1) { await p.setViewportSize(vp1); await w(400); }
      for (const at of [0, 250, 700]) { if (at) await w(at === 250 ? 250 : 450); const v = await read(p); n++;
        if (!v.lines) bad.push(`${label}: the safety line is not on screen: ${JSON.stringify(v)}`);
        if (v.hit) bad.push(`${label} (+${at} ms): the toast lies over ${v.hit} safety line(s): ${JSON.stringify(v)}`); }
      await ctx.close(); }
  } finally { await b.close(); }
  bad.forEach(x => console.log(x));
  console.log(`toast in Chromium: ${n} cells, ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })();
