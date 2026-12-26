// Playwright for the checks that are not about the "I agree" step (F33): every new phone has already said yes to the words now in src/v6/params.js,
// once per tab, so "Remove my data" still takes the yes away. test/ux/wave1-screens.js (agree) and the first-step scenes of review.js check the step itself.
//   const { chromium } = require('./agreed.js');
const fs = require('fs'), path = require('path');
const v = (/^PARAM\.consent=\{v:(\d+)/m.exec(fs.readFileSync(path.join(__dirname, '../../src/v6/params.js'), 'utf8')) || [])[1];
const yes = v => { try { if (!sessionStorage.getItem('said-yes')) { sessionStorage.setItem('said-yes', '1'); localStorage.setItem('np6ok', JSON.stringify({ v, at: 1 })); } } catch (e) {} };
const wrap = b => { const nc = b.newContext.bind(b); b.newContext = async o => { const c = await nc(o); if (v) await c.addInitScript(yes, Number(v)); return c; }; b.newPage = async o => { const c = await b.newContext(o); return c.newPage(); }; return b; };
module.exports = { yes: Number(v) || null, chromium: { launch: async o => wrap(await require('playwright').chromium.launch(o)) } };
