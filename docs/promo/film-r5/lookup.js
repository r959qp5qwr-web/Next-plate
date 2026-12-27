// Two lunches from the live app for one made-up person. node lookup.js <name> "<breakfast>" [dry]
const { chromium } = require('../../../test/ux/agreed.js'), fs = require('fs');
const [,, name, breakfast, dry] = process.argv, OUT = __dirname + '/live/' + name;
const P = { goal: 'lose', focus: 'none', diet: 'veg', health: 'none', conds: [], meds: '', region: 's', leave: [], sex: '', age: 0, cm: 0, kg: 0, act: '', done: true };
if (process.env.BODY) Object.assign(P, JSON.parse(process.env.BODY));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, timezoneId: 'America/Sao_Paulo', locale: 'en-IN', hasTouch: true });
  const log = []; let sent = 0;
  await c.route('**/api/**', async r => {
    const q = r.request(), body = JSON.parse(q.postData() || '{}'), path = new URL(q.url()).pathname, typed = !!(body.ctx && body.ctx.text);
    if (dry || (/meals$/.test(path) && !typed)) { log.push({ path, held: true, plan: body.plan || body.ctx }); return r.abort(); }
    sent++; const t = Date.now(), res = await r.fetch({ timeout: 90000 }), tx = await res.text(); const s = { ...body }; delete s.key; delete s.phone;
    log.push({ path, status: res.status(), ms: Date.now() - t, asked: s, answer: (() => { try { return JSON.parse(tx); } catch (e) { return tx.slice(0, 4000); } })() });
    fs.writeFileSync(OUT + '.json', JSON.stringify(log, null, 1)); await r.fulfill({ response: res, body: tx });
  });
  await c.addInitScript(s => { if (!localStorage.getItem('np6')) localStorage.setItem('np6', s); }, JSON.stringify({ p: P, c: {}, ev: [] }));
  const p = await c.newPage(); p.on('pageerror', e => console.log('page error', e.message));
  await p.goto('https://www.nextplate.in/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  await p.click('#meal-breakfast'); await p.waitForTimeout(1200); await p.click('#log-other'); await p.waitForTimeout(500); await p.fill('#login', breakfast); await p.screenshot({ path: OUT + '-1-breakfast.png' });
  if (dry) { console.log((await p.innerText('body')).slice(0, 900)); console.log(JSON.stringify(log).slice(0, 600)); return b.close(); }
  await p.click('#log-go'); await p.waitForSelector('#log-ok', { timeout: 95000 }); await p.waitForTimeout(600); await p.screenshot({ path: OUT + '-2-counted.png' });
  await p.click('#log-ok'); await p.waitForTimeout(1200); await p.click('#meal-lunch'); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + '-3-lunch-before.png' });
  await p.click('#askin'); await p.keyboard.type('rice, sambar, beans palya', { delay: 45 }); await p.screenshot({ path: OUT + '-4-typed.png' });
  await p.click('#askgo'); await p.waitForSelector('#plate-card', { timeout: 95000 }); await p.waitForTimeout(3500);
  await p.screenshot({ path: OUT + '-5-plate.png' }); await p.evaluate(() => document.querySelector('#plate-card').scrollIntoView({ block: 'start' })); await p.waitForTimeout(700); await p.screenshot({ path: OUT + '-6-card.png' });
  await p.locator('#plate-card').screenshot({ path: OUT + '-7-only.png' });
  fs.writeFileSync(OUT + '.txt', await p.innerText('#v-plate')); fs.writeFileSync(OUT + '.html', await p.content());
  console.log(name, 'asks sent', sent); console.log((await p.innerText('#v-plate')).slice(0, 1800)); await b.close();
})().catch(e => { console.log('FAILED', e.message); process.exit(1); });
