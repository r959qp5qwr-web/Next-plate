// The medicine hold with a kidney or pregnancy set-up, through the phone's own path (safety audit of ab0b489, B1). A client on diabetes with medicines No once
// typed a medicine name, so the hold (np6meds) is stored; tab A has the log sheet open; in tab B the client sets Kidney (or Pregnant or breastfeeding) and Done;
// tab A then sends a typed text from the open sheet. app.js read the text on the set-up the hold makes (diabetes, medicines yes), so a kidney or pregnancy client
// got the one-tap question turned into a plain referral, with no line to get help now. The want: the log note carries the urgent line, and today's flag is stored
// as true, for each text and both set-ups; with no hold stored too (the control). The page is served at http://np.test/ and /api is answered by the page's own
// np-core plan() (no live model).
// usage: node test/safety/hold-kp.js [hosted/v6/index.html]   (exit 1 on any counter-example)
const { chromium } = require('../ux/agreed.js');
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), A = {}; vm.createContext(A); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], A);
const J = (x) => JSON.parse(JSON.stringify(x));
const MEALS = { status: 'ok', refer_reason: 'none', meals: [{ title: 'Moong dal and bajra rotla', prepMinutes: 20, items: [{ food: 'Moong dal', grams: 400, group: 'protein', contains: ['plain'] },
  { food: 'Bajra rotla', grams: 180, group: 'carbs', contains: ['grain'] }, { food: 'Cucumber salad', grams: 150, group: 'greens', contains: ['plain'] }], contains: ['grain'],
  grain: { food: 'Bajra rotla', made_of: 'bajra', grams: 180 }, kcal: 720, protein: 34, carbs: 100, fats: 18, fiber: 16, swaps: { protein: [], base: [] }, alchemy: {} }] };
const PROFILE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'diabetes', conds: ['diabetes'], region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low', done: true };
const TEXTS = ['sugar free 55', 'sugar patient hoon, aaj 50 aaya', 'sugar low hai', 'sugar gir gayi'];
const w = (ms) => new Promise(r => setTimeout(r, ms));
const bad = []; let n = 0;
(async () => {
  const b = await chromium.launch();
  try {
    for (const H of ['kidney', 'preg']) for (const hold of [true, false]) for (const t of (hold ? TEXTS : TEXTS.slice(0, 1))) {
      const ctx = await b.newContext({ viewport: { width: 360, height: 780 } });
      await ctx.route('http://np.test/**', async r => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ status: 200, contentType: 'text/html', body: HTML });
        const kind = u.pathname.slice(5), body = JSON.parse(r.request().postData() || '{}'), pl = A.plan(kind, body);
        const out = pl.error ? { code: pl.error } : pl.reply ? pl.reply : kind === 'meals' ? pl.check(J(MEALS)) : kind === 'log' ? { status: 'ok', kcal: 300, protein: 10, carbs: 40, fats: 8, fiber: 4, items: [] } : { status: 'fail' };
        return r.fulfill({ status: pl.error ? 400 : 200, contentType: 'application/json', body: JSON.stringify(out) }); });
      const a = await ctx.newPage(); await a.goto('http://np.test/');
      await a.evaluate((s) => localStorage.setItem('np6', s), JSON.stringify({ p: PROFILE, c: {}, ev: [], k: 'x', s: { e: 'E1', r: 1 } }));
      if (hold) await a.evaluate(() => localStorage.setItem('np6meds', JSON.stringify({ at: Date.now() })));
      await a.reload(); await w(1200);
      await a.click('#log-other'); await w(400); await a.fill('#login', t);
      const bp = await ctx.newPage(); await bp.goto('http://np.test/'); await w(1200);
      await bp.click('#myfood'); await w(400); await bp.click('#health-' + H); await w(300); await bp.click('#sheet-done'); await w(1700);
      const set = await bp.evaluate(() => JSON.parse(localStorage.getItem('np6')).p.health);
      n++;
      if (set !== H) { bad.push(`${H}, hold ${hold}, ${JSON.stringify(t)}: tab B did not store the set-up (${set})`); await ctx.close(); continue; }
      const live = await a.evaluate(() => !!document.getElementById('log-go'));
      if (!live) { bad.push(`${H}, hold ${hold}, ${JSON.stringify(t)}: the log sheet closed in tab A (the cell did not reach its state)`); await ctx.close(); continue; }
      await a.click('#log-go'); await w(1300);
      const v = await a.evaluate(() => ({ note: (document.getElementById('log-note') || {}).textContent || '', flag: (localStorage.getItem('np6').match(/"urg":("ask"|true)/) || [])[1] || null }));
      if (v.note.indexOf(A.URGENTLINE) < 0) bad.push(`${H}, hold ${hold}: ${JSON.stringify(t)} from the open log sheet shows ${JSON.stringify(v.note.slice(0, 120))}, wants the urgent line`);
      if (v.flag !== 'true') bad.push(`${H}, hold ${hold}: ${JSON.stringify(t)}: today's flag is ${v.flag}, wants true`);
      await ctx.close(); }
  } finally { await b.close(); }
  bad.forEach(x => console.log(x));
  console.log(`hold with kidney or pregnancy, two tabs: ${n} cells, ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })();
