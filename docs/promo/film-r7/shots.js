// App parts for film r7, drawn by the app's own code. The live app is asked nothing.
// node shots.js <folder with the saved live screens idli.html and poori.html>
const { chromium } = require('playwright'), fs = require('fs'), SRC = process.argv[2], OUT = __dirname + '/live/';
(async () => { const b = await chromium.launch();
  await Promise.all(['idli', 'poori'].map(async n => { const html = fs.readFileSync(`${SRC}/${n}.html`, 'utf8').replace('</head>', '<style>.measures .qty small{margin-left:.28em!important}</style></head>');
    const c = await b.newContext({ viewport: { width: 390, height: 2900 }, deviceScaleFactor: 4, javaScriptEnabled: false });
    await c.route('**/*', r => r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: html }) : /\/api\//.test(r.request().url()) ? r.abort() : r.continue());
    const p = await c.newPage(); await p.goto('https://www.nextplate.in/'); await p.waitForTimeout(1200);
    await p.locator('#plate-card .serve .measures').screenshot({ path: OUT + n + '-list.png' }); }));
  const a = JSON.parse(fs.readFileSync(`${SRC}/idli.json`)).filter(x => /meals$/.test(x.path) && x.answer).pop().answer;
  // a sample dish for the pass-over scene: only its name and the buttons are shown, never its figures
  const one = a.meals[0], potato = JSON.parse(JSON.stringify(one)); potato.title = 'Potato palya with rice'; potato.items.forEach(i => { if (i.group === 'greens') i.food = 'Potato palya'; });
  const P = { goal: 'lose', focus: 'none', diet: 'veg', health: 'none', conds: [], meds: '', region: 's', leave: [], sex: 'f', age: 48, cm: 158, kg: 68, act: 'light', done: true };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 4, timezoneId: 'Asia/Kolkata', locale: 'en-IN' }); await c.clock.install({ time: new Date('2026-12-30T13:15:00+05:30') });
  await c.route('**/*', r => { const u = r.request().url(); if (/\/api\/.*meals$/.test(u)) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...a, meals: [potato, one, one] }) }); if (/\/api\//.test(u)) return r.abort();
    return r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: fs.readFileSync(__dirname + '/../../../hosted/v6/index.html', 'utf8') }) : r.continue(); });
  await c.addInitScript(s => localStorage.setItem('np6', s), JSON.stringify({ p: P, c: {}, ev: [] }));
  const p = await c.newPage(); p.on('pageerror', e => console.log('page error', e.message)); await p.goto('https://www.nextplate.in/'); await p.clock.runFor(1500); await p.getByText('I agree', { exact: true }).click(); await p.clock.runFor(3000); await p.waitForTimeout(800);
  try { await p.waitForSelector('#plate-card', { timeout: 8000 }); } catch (e) { console.log((await p.innerText('body')).slice(0, 700)); await p.screenshot({ path: OUT + 'fail.png' }); return b.close(); }
  await p.clock.runFor(2000); console.log((await p.innerText('#plate-card')).replace(/\n+/g, ' | ').slice(0, 900));
  await p.locator('#plate-card h2').first().screenshot({ path: OUT + 'pass-title.png' }); await p.locator('#next').screenshot({ path: OUT + 'pass-next.png' });
  await b.close(); })();
