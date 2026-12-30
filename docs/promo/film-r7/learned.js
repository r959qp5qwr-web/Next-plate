// Scene 3, checked on the live app: a made-up person who had the same three dishes on two days opens lunch and types nothing.
// node learned.js [send]   Without "send" nothing leaves this machine. With it, one lunch request goes out, once.
const { chromium } = require('playwright'), fs = require('fs'), send = process.argv[2] === 'send', OUT = __dirname + '/live/learned';
const D = 864e5, noon = new Date(); noon.setUTCHours(10, 0, 0, 0); const T = noon.getTime();
const lunch = d => ({ t: T - d * D, type: 'had', meal: 'lunch', title: 'Sambar with rice', kcal: 612, protein: 25, carbs: 96, fats: 14, fiber: 17, foods: ['Sambar', 'Beans palya', 'Rice'] });
const ev = [lunch(3), lunch(1), { t: T - 3 * 36e5, type: 'other', meal: 'breakfast', title: '2 idli with sambar', text: '2 idli with sambar', kcal: 213, protein: 8, carbs: 39, fats: 3, fiber: 5 }];
const P = { goal: 'lose', focus: 'none', diet: 'veg', health: 'none', conds: [], meds: 'no', region: 's', leave: [], sex: 'f', age: 48, cm: 158, kg: 68, act: 'low', done: true };
(async () => { const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 4, timezoneId: 'Africa/Nairobi', locale: 'en-IN', serviceWorkers: 'block' });
  let sent = 0; const log = [];
  await c.route('**/api/**', async r => { const q = r.request(), body = JSON.parse(q.postData() || '{}'), path = new URL(q.url()).pathname, m = (body.ctx || {}).meal;
    if (!send || sent || !/meals$/.test(path) || m !== 'lunch') { log.push({ path, held: true, meal: m, body: { ...body, key: undefined, phone: undefined } }); return r.abort(); }
    sent++; const res = await r.fetch({ timeout: 90000 }), tx = await res.text(); log.push({ path, status: res.status(), body: { ...body, key: undefined, phone: undefined }, answer: JSON.parse(tx) }); await r.fulfill({ response: res, body: tx }); });
  await c.addInitScript(s => { if (!localStorage.getItem('np6')) localStorage.setItem('np6', s); }, JSON.stringify({ p: P, c: {}, ev }));
  const p = await c.newPage(); p.on('pageerror', e => console.log('page error', e.message)); await p.goto('https://www.nextplate.in/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  const ok = p.getByText('I agree', { exact: true }); if (await ok.count()) { await ok.click(); await p.waitForTimeout(1000); }
  await p.click('#meal-lunch').catch(() => {}); await p.waitForTimeout(1200);
  if (send) { await p.waitForSelector('#plate-card', { timeout: 95000 }); await p.waitForTimeout(3500); fs.writeFileSync(OUT + '.html', await p.content()); }
  await p.screenshot({ path: OUT + (send ? '' : '-dry') + '.png' });
  if (send) { await p.evaluate(() => document.querySelector('#plate-card').scrollIntoView({ block: 'start' })); await p.waitForTimeout(700); await p.screenshot({ path: OUT + '-card.png' }); }
  fs.writeFileSync(OUT + (send ? '' : '-dry') + '.json', JSON.stringify(log, null, 1)); console.log('sent', sent, JSON.stringify(log).slice(0, 2600)); console.log((await p.innerText('#v-plate')).replace(/\n+/g, ' | ').slice(0, 900)); await b.close(); })();
