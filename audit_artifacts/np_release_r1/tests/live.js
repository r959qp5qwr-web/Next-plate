// Release audit harness: drives the live site in a phone-sized browser, the way a client taps it. Saves every request and answer (the code in the link is taken out).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const URL0 = 'https://www.nextplate.in/', KEY = (process.env.NP_KEY || '').trim(), OUT = '/tmp/claude-0/s/629584459927/scratchpad/rel/raw';
fs.mkdirSync(OUT, { recursive: true });
const HOURS = { breakfast: '08:10', lunch: '13:10', snack: '17:10', dinner: '20:10' };
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', region: 's', leave: [], sex: 'f', age: 46, cm: 158, kg: 62, act: 'low', health: 'none', conds: [], done: true };
let CALLS = 0; const LOG = [];
/* a plate made here (no AI) for the times a test only needs the page to be past its first plate */
const vm = require('vm'), CORE = {}; vm.createContext(CORE); vm.runInContext(fs.readFileSync(__dirname + '/live.html', 'utf8').split('<script id="np-core">')[1].split('</script>')[0], CORE);
const J = x => JSON.parse(JSON.stringify(x)), plate = (title, kcal, food, made) => ({ title, prepMinutes: 20, items: [{ food, grams: Math.round(kcal * .3), group: 'protein', contains: ['plain'] }, { food: made[0], grams: Math.round(kcal * .2), group: 'carbs', contains: ['grain'] }, { food: 'Cucumber salad', grams: 120, group: 'greens', contains: ['plain'] }], contains: ['grain'], grain: { food: made[0], made_of: made[1], grams: Math.round(kcal * .2) }, kcal, protein: Math.round(kcal / 25), carbs: Math.round(kcal * .125), fats: Math.round(kcal * .3 / 9), fiber: 10, swaps: { protein: [], base: [] }, alchemy: {} });
const CANNED = b => { const pl = CORE.plan('meals', J(b)); if (pl.error) return [400, { code: pl.error }]; if (pl.reply) return [200, pl.reply]; return [200, pl.check(J({ status: 'ok', refer_reason: 'none', meals: [plate('Moong dal chilla with mint chutney', 520, 'Moong dal chilla', ['Bajra rotla', 'bajra']), plate('Besan chilla with tomato chutney', 500, 'Besan chilla', ['Jowar roti', 'jowar'])] }))]; };
const at = (day, meal) => new Date(`2026-12-${String(day).padStart(2, '0')}T${HOURS[meal] || meal}:00+05:30`);
async function launch() { return chromium.launch(); }
/* one client on one phone; tune: let the swap and one-tap call through, or answer it here so it costs nothing */
async function client(br, id, prof, o = {}) {
  const cx = await br.newContext({ viewport: o.vp || { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', locale: 'en-IN', hasTouch: true, deviceScaleFactor: 1 });
  const pg = await cx.newPage(), W = { id, pg, cx, live: o.live !== false, tune: !!o.tune, calls: [], tag: '', first: true };
  await pg.clock.install({ time: o.at || at(25, 'lunch') }); 
  await pg.route('**/api/**', async r => { const q = r.request(), kind = new URL(q.url()).pathname.slice(5); let b = {}; try { b = JSON.parse(q.postData()); } catch (e) {}
    if (kind === 'tune' && !W.tune) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"fail"}' });
    if (!W.live && kind === 'meals') { const [st, x] = CANNED(b); return r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(x) }); }
    if (o.stub) { const x = o.stub(kind, b); if (x) return r.fulfill(x); }
    const t0 = Date.now(); let st = 0, j = {}, err = '';
    if (++CALLS > (+process.env.CAP || 0)) { console.log('CAP reached'); return r.abort(); }
    try { const x = await fetch(URL0 + 'api/' + kind, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({}, b, { key: KEY })) }); st = x.status; j = await x.json(); } catch (e) { err = String(e); }
    const nb = Object.assign({}, b); delete nb.key; const live = 'prompt' in j; if (!live) CALLS--;   // answered without the AI: not a live call
    const rec = { id, tag: W.tag, kind, live, ms: Date.now() - t0, status: st, err, sent: nb, reply: j }; W.calls.push(rec); LOG.push(rec);
    if (err || !st) return r.abort(); const { raw, prompt, ms, ...pub } = j; return r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(pub) }); });
  if (prof) await pg.addInitScript(s => { try { if (!localStorage.getItem('np6')) localStorage.setItem('np6', s); } catch (e) {} }, JSON.stringify({ p: Object.assign({}, BASE, prof), c: Object.assign({}, o.c || {}), ev: o.ev || [], k: 'audit' }));
  W.open = async (t) => { if (t) await pg.clock.setSystemTime(t); await pg.goto(URL0, { waitUntil: 'load' }); await pg.clock.resume(); await W.idle(); };
  W.busy = () => pg.evaluate(() => !!document.querySelector('.plate.wait,#ask-wait,.busy,[aria-busy="true"]'));
  W.idle = async (ms = 100000) => { const t0 = Date.now(); let calm = 0; while (Date.now() - t0 < ms) { await new Promise(r => setTimeout(r, 250)); const b = W.pending || await W.busy().catch(() => true); calm = b ? 0 : calm + 1; if (calm >= 3) return; } };
  pg.on('request', q => { if (/\/api\//.test(q.url())) W.pending = (W.pending || 0) + 1; }); const dec = q => { if (/\/api\//.test(q.url())) W.pending = Math.max(0, (W.pending || 1) - 1); }; pg.on('requestfinished', dec); pg.on('requestfailed', dec);
  W.text = (s = '#app') => pg.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ''; }, s);
  W.tap = async (s) => { const l = pg.locator(s).first(); if (!await l.count()) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 5000 }); await W.idle(); return true; };
  W.type = async (s, t) => { await pg.fill(s, t); await pg.press(s, 'Enter'); await W.idle(); };
  W.shot = async (n, full) => { const d = OUT + '/shots'; fs.mkdirSync(d, { recursive: true }); await pg.screenshot({ path: `${d}/${n}.png`, fullPage: false }); if (full) { const s = await pg.evaluate(() => document.querySelector('#scroll') ? document.querySelector('#scroll').scrollHeight : 0); if (s > 700) { const v = pg.viewportSize(); await pg.setViewportSize({ width: v.width, height: Math.min(4000, s + 220) }); await pg.waitForTimeout(150); await pg.screenshot({ path: `${d}/${n}-all.png` }); await pg.setViewportSize(v); } } };
  W.store = () => pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('np6') || '{}'); delete s.k; return s; });
  return W;
}
const save = (n, x) => fs.writeFileSync(`${OUT}/${n}.json`, JSON.stringify(x, null, 1));
const pool = async (jobs, k = 6) => { const q = jobs.slice(); await Promise.all(Array.from({ length: k }, async () => { while (q.length) { const j = q.shift(); await j().catch(e => console.log('ERR', String(e.message || e).slice(0, 400))); } })); };
module.exports = { CORE, launch, client, at, save, pool, LOG, BASE, HOURS, calls: () => CALLS, OUT };
