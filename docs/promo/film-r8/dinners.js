// Three dinners for "It learns how you eat", asked on the live app as one made-up person with three different weeks, nothing typed.
// node dinners.js [send]   Without "send" nothing leaves this machine. With it, one dinner request goes out for each week, once.
const { chromium } = require('playwright'), fs = require('fs'), send = process.argv[2] === 'send', OUT = __dirname + '/live/';
const H = 36e5, D = 24 * H, now = Date.now(), TZ = 'Asia/Bangkok', off = 7 * H, day0 = Math.floor((now + off) / D) * D - off, at = (d, h) => day0 - d * D + h * H;
const had = (d, h, meal, title, foods, kcal, protein) => ({ t: at(d, h), type: 'had', meal, title, foods, kcal, protein, carbs: Math.round(kcal * .5 / 4), fats: Math.round(kcal * .27 / 9), fiber: 9 });
const other = (d, h, meal, title, kcal, protein) => ({ t: at(d, h), type: 'other', meal, title, text: title, kcal, protein, carbs: Math.round(kcal * .55 / 4), fats: Math.round(kcal * .25 / 9), fiber: 7 });
const next = (d, h, title) => ({ t: at(d, h), type: 'next', meal: 'dinner', title });
const today = (b, l) => [other(0, 8.5, 'breakfast', ...b), other(0, 13, 'lunch', ...l)];
const WEEKS = {
  late: [had(4, 22.4, 'dinner', 'Palak dal with roti', ['Palak dal', 'Roti'], 430, 20), had(3, 22.6, 'dinner', 'Paneer bhurji with roti', ['Paneer bhurji', 'Roti'], 440, 24), had(2, 22.3, 'dinner', 'Moong dal khichdi with curd', ['Moong dal khichdi', 'Curd'], 420, 18), ...today(['vegetable poha with curd', 290, 10], ['roti, chole and salad', 520, 19])],
  rajma: [had(3, 19.6, 'dinner', 'Moong dal with roti', ['Moong dal', 'Roti'], 430, 19), had(1, 19.8, 'dinner', 'Paneer bhurji with rice', ['Paneer bhurji', 'Rice'], 450, 24), ...today(['besan chilla with chutney', 300, 14], ['rajma, rice and salad', 520, 18])],
  passed: [next(4, 19.3, 'Lauki chana dal with roti'), had(4, 19.8, 'dinner', 'Masoor dal with roti', ['Masoor dal', 'Roti'], 440, 21), next(2, 19.4, 'Lauki chana dal with roti'), had(2, 19.9, 'dinner', 'Paneer bhurji with roti', ['Paneer bhurji', 'Roti'], 450, 24), ...today(['methi paratha with curd', 340, 11], ['rice, kadhi and beans', 500, 14])] };
const P = { goal: 'lose', focus: 'none', diet: 'veg', health: 'none', conds: [], meds: 'no', region: 'n', leave: [], sex: 'f', age: 48, cm: 160, kg: 68, act: 'low', done: true };
const run = async (b, name) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 4, timezoneId: TZ, locale: 'en-IN', serviceWorkers: 'block' }); let sent = 0; const log = [], strip = x => ({ ...x, key: undefined, phone: undefined });
  await c.route('**/api/**', async r => { const q = r.request(), body = JSON.parse(q.postData() || '{}'), path = new URL(q.url()).pathname, m = (body.ctx || {}).meal;
    if (!send || sent || !/meals$/.test(path) || m !== 'dinner') { log.push({ path, held: true, meal: m, body: strip(body) }); return r.abort(); }
    sent++; const res = await r.fetch({ timeout: 90000 }), tx = await res.text(); log.push({ path, status: res.status(), body: strip(body), answer: JSON.parse(tx) }); await r.fulfill({ response: res, body: tx }); });
  await c.addInitScript(s => { if (!localStorage.getItem('np6')) localStorage.setItem('np6', s); }, JSON.stringify({ p: P, c: {}, ev: WEEKS[name].sort((a, z) => a.t - z.t) }));
  const p = await c.newPage(); p.on('pageerror', e => console.log(name, 'page error', e.message)); await p.goto('https://www.nextplate.in/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
  const ok = p.getByText('I agree', { exact: true }); if (await ok.count()) { await ok.click(); await p.waitForTimeout(800); }
  await p.click('#meal-dinner').catch(() => {}); await p.waitForTimeout(1000);
  if (send) { await p.waitForSelector('#plate-card', { timeout: 95000 }); await p.waitForTimeout(3500); fs.writeFileSync(OUT + name + '.html', await p.content()); await p.evaluate(() => document.querySelector('#plate-card').scrollIntoView({ block: 'start' })); await p.waitForTimeout(600); }
  await p.screenshot({ path: OUT + name + (send ? '' : '-dry') + '.png' }); fs.writeFileSync(OUT + name + (send ? '' : '-dry') + '.json', JSON.stringify(log, null, 1)); await c.close();
  for (const x of log) { if (x.held && send) continue; const f = x.body.file || {}; console.log('\n' + name, 'sent', sent, x.meal || '', x.body.ctx && x.body.ctx.time, '| today', f.today && f.today.kcal, '| patterns', JSON.stringify(f.patterns), '| off', JSON.stringify(f.off), '| usual', JSON.stringify(f.usual)); if (x.answer) { for (const m of x.answer.meals || []) console.log('  ', m.title, m.kcal, m.protein, m.items.map(i => i.food + ' ' + i.grams).join(', ')); console.log('  ', JSON.stringify(x.answer.hooks), x.answer.read || '', x.answer.status); } } };
(async () => { const b = await chromium.launch(); await Promise.all(Object.keys(WEEKS).map(n => run(b, n).catch(e => console.log(n, 'failed', e.message.slice(0, 200))))); await b.close(); })();
