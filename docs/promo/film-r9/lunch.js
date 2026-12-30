// One lunch for "Everything in one plate", asked on the live app as a made-up person: low on iron, losing weight, breakfast told, a week of meals behind them, nothing typed.
// node lunch.js [send]   Without "send" nothing leaves this machine. With it, one lunch request goes out, once.
const { chromium } = require('playwright'), fs = require('fs'), send = process.argv[2] === 'send', OUT = __dirname + '/live/';
const H = 36e5, D = 24 * H, now = Date.now(), TZ = 'Atlantic/South_Georgia', off = -2 * H, day0 = Math.floor((now + off) / D) * D - off, at = (d, h) => day0 - d * D + h * H;
const had = (d, h, meal, title, foods, kcal, protein) => ({ t: at(d, h), type: 'had', meal, title, foods, kcal, protein, carbs: Math.round(kcal * .5 / 4), fats: Math.round(kcal * .27 / 9), fiber: 9 });
const other = (d, h, meal, title, kcal, protein) => ({ t: at(d, h), type: 'other', meal, title, text: title, kcal, protein, carbs: Math.round(kcal * .55 / 4), fats: Math.round(kcal * .25 / 9), fiber: 7 });
const next = (d, h, title) => ({ t: at(d, h), type: 'next', meal: 'dinner', title });
const today = (b, l) => [other(0, 8.5, 'breakfast', ...b), other(0, 13, 'lunch', ...l)];
const WEEKS = { lunch: [
  had(6, 20.0, 'dinner', 'Chole with roti', ['Chole', 'Roti'], 460, 19), had(5, 13.2, 'lunch', 'Kadhi with rice', ['Kadhi', 'Rice'], 480, 14), had(4, 20.1, 'dinner', 'Paneer bhurji with roti', ['Paneer bhurji', 'Roti'], 450, 24),
  had(3, 13.1, 'lunch', 'Rajma with rice', ['Rajma', 'Rice'], 510, 19), had(2, 19.8, 'dinner', 'Palak dal with roti', ['Palak dal', 'Roti'], 430, 20), had(1, 20.0, 'dinner', 'Vegetable khichdi with curd', ['Vegetable khichdi', 'Curd'], 440, 16),
  other(0, 8.5, 'breakfast', 'poha with peanuts', 330, 9)] };
const P = { goal: 'lose', focus: 'iron', diet: 'veg', health: 'none', conds: [], meds: 'no', region: 'n', leave: [], sex: 'f', age: 48, cm: 160, kg: 68, act: 'low', done: true };
const run = async (b, name) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 4, timezoneId: TZ, locale: 'en-IN', serviceWorkers: 'block' }); let sent = 0; const log = [], strip = x => ({ ...x, key: undefined, phone: undefined });
  await c.route('**/api/**', async r => { const q = r.request(), body = JSON.parse(q.postData() || '{}'), path = new URL(q.url()).pathname, m = (body.ctx || {}).meal;
    if (!send || sent || !/meals$/.test(path) || m !== 'lunch') { log.push({ path, held: true, meal: m, body: strip(body) }); return r.abort(); }
    sent++; const res = await r.fetch({ timeout: 90000 }), tx = await res.text(); log.push({ path, status: res.status(), body: strip(body), answer: JSON.parse(tx) }); await r.fulfill({ response: res, body: tx }); });
  await c.addInitScript(s => { if (!localStorage.getItem('np6')) localStorage.setItem('np6', s); }, JSON.stringify({ p: P, c: {}, ev: WEEKS[name].sort((a, z) => a.t - z.t) }));
  const p = await c.newPage(); p.on('pageerror', e => console.log(name, 'page error', e.message)); await p.goto('https://www.nextplate.in/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
  const ok = p.getByText('I agree', { exact: true }); if (await ok.count()) { await ok.click(); await p.waitForTimeout(800); }
  await p.click('#meal-lunch').catch(() => {}); await p.waitForTimeout(1000);
  if (send) { await p.waitForSelector('#plate-card', { timeout: 95000 }); await p.waitForTimeout(3500); fs.writeFileSync(OUT + name + '.html', await p.content()); await p.evaluate(() => document.querySelector('#plate-card').scrollIntoView({ block: 'start' })); await p.waitForTimeout(600); }
  await p.screenshot({ path: OUT + name + (send ? '' : '-dry') + '.png' }); fs.writeFileSync(OUT + name + (send ? '' : '-dry') + '.json', JSON.stringify(log, null, 1)); await c.close();
  for (const x of log) { if (x.held && send) continue; const f = x.body.file || {}; console.log('\n' + name, 'sent', sent, x.meal || '', x.body.ctx && x.body.ctx.time, '| today', f.today && f.today.kcal, '| patterns', JSON.stringify(f.patterns), '| off', JSON.stringify(f.off), '| usual', JSON.stringify(f.usual)); if (x.answer) { for (const m of x.answer.meals || []) console.log('  ', m.title, m.kcal, m.protein, m.items.map(i => i.food + ' ' + i.grams).join(', ')); console.log('  ', JSON.stringify(x.answer.hooks), x.answer.read || '', x.answer.status); } } };
(async () => { const b = await chromium.launch(); await Promise.all(Object.keys(WEEKS).map(n => run(b, n).catch(e => console.log(n, 'failed', e.message.slice(0, 200))))); await b.close(); })();
