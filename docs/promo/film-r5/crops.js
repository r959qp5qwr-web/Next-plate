// The saved live screens, drawn tall and sharp, cut into parts for the film. The engine is not asked anything.
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(), at = {};
  for (const n of ['idli', 'poori']) { const html = fs.readFileSync(`live/${n}.html`, 'utf8');
    const c = await b.newContext({ viewport: { width: 390, height: 2900 }, deviceScaleFactor: 4, javaScriptEnabled: false });
    await c.route('**/*', r => r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: html }) : /\/api\//.test(r.request().url()) ? r.abort() : r.continue());
    const p = await c.newPage(); await p.goto('https://www.nextplate.in/'); await p.waitForTimeout(1200);
    const box = async s => { const l = p.locator(s).first(); return await l.count() ? l.boundingBox() : null; };
    at[n] = { measures: await box('#plate-card .measures'), li: await p.locator('#plate-card .measures li').evaluateAll(a => a.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, e.innerText]; })), card: await box('#plate-card'), tabs: await box('#meal-lunch'), dish: await box('#plate-card h3.dish, #plate-card .dish') };
    at[n].fine = await p.locator('#plate-card').getByText('Weights are for cooked food.').boundingBox();
    at[n].serve = await p.locator('#plate-card').getByText('What to serve').boundingBox(); at[n].energy = await p.locator('#plate-card').getByText('Energy', { exact: true }).boundingBox(); at[n].plan = await p.locator('#plate-card').getByText('Planned around').first().boundingBox();
    await p.screenshot({ path: `live/${n}-4x.png` });
    if (n === 'poori') console.log(JSON.stringify(await p.evaluate(() => { const g = (s, ks) => { const e = document.querySelector(s); if (!e) return s + ' none'; const c = getComputedStyle(e); return Object.fromEntries(ks.map(k => [k, c[k]])); };
      const k = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'color', 'backgroundColor', 'borderRadius', 'border', 'letterSpacing', 'boxShadow', 'width', 'height']; return { body: g('body', k), askin: g('#askin', k), form: g('#askform', k), go: g('#askgo', k), card: g('#plate-card', k), qty: g('.measures .qty', k), root: getComputedStyle(document.documentElement).cssText.slice(0, 10), vars: ['--paper', '--ink', '--clay', '--surface', '--olive', '--line', '--kraft'].map(v => v + getComputedStyle(document.documentElement).getPropertyValue(v)) }; }), null, 1));
    await c.close(); }
  console.log(JSON.stringify(at)); await b.close(); })();
