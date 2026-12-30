// The three dinner pages, drawn again from the saved live answers with the hand-written notes off. Nothing is sent to the app.
// -> assets/shots/<name>.png (the phone page) and <name>-tall.png (the whole card), 3x; assets/rects.json (CSS px)
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(), R = {}; fs.mkdirSync('assets/shots', { recursive: true });
  await Promise.all(['late', 'rajma', 'passed'].map(async n => { const html = fs.readFileSync(`live/${n}.html`, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
    for (const [h, tag] of [[844, ''], [1500, '-tall']]) { const p = await (await b.newContext({ viewport: { width: 390, height: h }, deviceScaleFactor: 3, serviceWorkers: 'block' })).newPage();
      await p.route('**/*', r => r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: html }) : /font|stylesheet|image/.test(r.request().resourceType()) ? r.continue() : r.abort());
      await p.goto('https://www.nextplate.in/'); await p.addStyleTag({ content: '.scribble,.note{display:none!important}*{animation:none!important;transition:none!important}' });
      await p.evaluate(() => document.fonts.ready); await p.evaluate(() => document.querySelector('#plate-card').scrollIntoView({ block: 'start' })); await p.waitForTimeout(500);
      await p.screenshot({ path: `assets/shots/${n}${tag}.png` });
      if (tag) R[n] = await p.evaluate(() => { const q = s => { const r = document.querySelector('#plate-card ' + s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => +v.toFixed(1)); };
        const o = { plate: q('svg.thali'), h2: q('h2'), taste: q('.taste'), planned: q('.planned') }; const s = [...document.querySelectorAll('#plate-card .planned span')].find(e => /dinners run late/.test(e.textContent)); if (s) { const r = s.getBoundingClientRect(); o.tag = [r.x, r.y, r.width, r.height]; } return o; }); } }));
  fs.writeFileSync('assets/rects.json', JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); })();
