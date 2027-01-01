// Next Plate surface review: drives every surface and state of the built page on phone viewports, in light and dark mode and with
// enlarged text, measures each against the UX/UI criteria in docs/ux/UX-CRITERIA.md, and writes a report and screens for the visual review.
//
//   node test/ux/review.js [--quick] [--page hosted/v6/index.html] [--only plate-hero,builder] [--out test/ux/out]
//
// It starts its own mock engine (test/v5/mock-gemini.ts) and server (src/v5/server.ts) on free ports, so it needs bun and playwright.
// Exit code 0 = no violations; 1 = violations (listed in <out>/report.md); 2 = the review itself could not run.
// --quick runs the gate set used by the hook (4 widths, light and dark, large text at 360); the full run adds 375, 430 and 393 widths.
const { chromium } = require('./agreed.js');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), net = require('net');
const ROOT = path.join(__dirname, '..', '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const QUICK = process.argv.includes('--quick'), PAGE = arg('page', 'hosted/v6/index.html'), OUT = path.resolve(ROOT, arg('out', 'test/ux/out')), ONLY = (arg('only', '') || '').split(',').filter(Boolean);
const C = require('./criteria.js');                                                     // thresholds, each with its source (docs/ux/UX-CRITERIA.md)
// the engine of the page under review, for states that need its own reply to a scripted model answer (no live model)
let CORE = null; const engineCheck = (kind, body, reply) => { if (!CORE) { const vm = require('vm'), pg = fs.readFileSync(path.resolve(ROOT, PAGE), 'utf8'), o = '<script id="np-core">', a = pg.indexOf(o) + o.length;
  CORE = vm.createContext({ console }); vm.runInContext(pg.slice(a, pg.indexOf('</script>', a)), CORE); } const pl = CORE.plan(kind, body); return pl.check ? pl.check(reply) : pl.reply || {}; };

// ---------- viewports: the phones Next Plate's clients hold ----------
const VIEWPORTS = QUICK
  ? [[320, 568, 'small iPhone (SE 1st gen)'], [360, 740, 'common Android'], [390, 844, 'iPhone 12-15'], [412, 915, 'large Android']]
  : [[320, 568, 'small iPhone (SE 1st gen)'], [360, 740, 'common Android'], [375, 667, 'iPhone 8 / SE 2-3'], [390, 844, 'iPhone 12-15'], [393, 851, 'Pixel'], [412, 915, 'large Android'], [430, 932, 'iPhone Pro Max']];
const WIDTHS = (arg('widths', '') || '').split(',').filter(Boolean).map(Number);
if (WIDTHS.length) VIEWPORTS.splice(0, VIEWPORTS.length, ...VIEWPORTS.filter(v => WIDTHS.includes(v[0])));
const SCHEMES = ['light', 'dark'];
const BIGTEXT = [[360, 740]];                                                                // Android text scaling, simulated at 130 %

// round 13 (Critic round 45, F1): when the not-saved line is drawn, the toast does not say it again; the line is the notice
const SAVEFAIL = 'Not saved. This phone could not store that change.';
const NOTSAVED = (p) => p.evaluate(() => { const l = document.getElementById('not-saved'), t = document.getElementById('toast'), s = document.getElementById('scroll');
  const r = l && l.getBoundingClientRect(), sr = s.getBoundingClientRect(), bars = [...document.querySelectorAll('#tabs,.composer')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect().top);
  return { line: l ? l.innerText.trim() : '', inView: !!r && r.top >= sr.top - 0.5 && r.bottom <= Math.min(innerHeight, sr.bottom, ...bars) + 0.5, toast: t && !t.hidden ? document.getElementById('toasttxt').textContent : '', said: document.getElementById('said').textContent }; });
// Critic round 46, F2: a card that answers typed text is in the spoken line, in its own words, the urgent line first
const URGLINE = 'If you feel unwell now, contact your doctor or emergency care.', REFLINE = 'Your coach and doctor should plan this with you.', UNWELLLINE = 'Are you feeling unwell right now?';
const COUNTED = async (p, want) => { const s = await p.evaluate(() => document.getElementById('toasttxt').textContent); if (s !== want) throw new Error('the counted message is "' + s + '", want "' + want + '"'); };   // it stops at the first sentence when no meal is left open (owner, 24 Dec)
const SAIDIS = async (p, want, what) => { const s = await p.evaluate(() => document.getElementById('said').textContent); if (s !== want) throw new Error(what + ' is not in the spoken line: "' + s + '", want "' + want + '"'); };
// a finding, not a stop: the state is still measured, so the toast check (toast-covers) runs on the same screen
const NOTSAVEDOK = (p, r, what) => { if (r.line !== SAVEFAIL || !r.inView || r.toast.indexOf('Not saved') >= 0 || r.said.indexOf(SAVEFAIL) < 0) (p.__late = p.__late || []).push({ rule: 'notice-twice', el: '#not-saved', detail: what + ': the not-saved line is not the one notice in view, or the spoken line does not say it: ' + JSON.stringify(r) }); };

// round 14: the 12 asks typed before the typed referral ask under a full store (the auditor's audit30/b4.js)
const REFASKS = ['kuch halka with moong', 'ragi based please', 'jowar roti wala', 'something with lauki', 'paneer-free option', 'bajra khichdi type', 'tinda sabzi with roti', 'chana dal and rice', 'methi thepla style', 'sprouts salad and roti', 'dalia upma', 'rajma with brown rice'];
// ---------- the day the states are seeded with ----------
const NOW = new Date('2026-11-12T13:10:00+05:30').getTime(), H = 36e5, D = 864e5;
const P = { goal: 'lose', focus: 'iron', diet: 'veg', health: 'diabetes', meds: 'no', region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low', done: true };
const week = []; for (let i = 1; i <= 5; i++) week.push({ t: NOW - i * D + 7 * H, type: 'had', meal: 'dinner', title: 'Dal, sabzi and phulka', kcal: 520, protein: 16, carbs: 80, fats: 12, fiber: 12 });
const bf = { t: NOW - 4.5 * H, type: 'had', meal: 'breakfast', title: 'Vegetable poha with peanuts and curd', kcal: 350, protein: 9, carbs: 52, fats: 11, fiber: 5 };
const J = (s, b) => r => r.fulfill({ status: s, contentType: 'application/json', body: typeof b === 'string' ? b : JSON.stringify(b) });
const SLOW = async r => { await new Promise(x => setTimeout(x, 60000)); try { await r.continue(); } catch (e) {} };
const OFF = r => r.abort('internetdisconnected');
// every seeded phone has opened the coach's link once, so it carries the code (owner, 14 Nov: a phone with no code is told so before set-up)
const OWNED = () => { Object.assign(PARAM.consent.owner, { name: 'LEGAL NAME', address: 'POSTAL ADDRESS, CITY, PIN CODE', officer: 'GRIEVANCE OFFICER', email: 'an.unbroken.address.of.forty.letters@example.org', policy: '' }); };   // stand-ins, never shipped
const CODE = 'REVIEWCODE', NEW = { p: {}, k: CODE };
// owner, 14 Nov, option survey (R2-B5 068): what every surface says when meal planning is not switched on
const NS = "Meal planning isn't switched on for this link. Send your coach a WhatsApp message to say so.";
const REASONED = async (p) => { await p.route('**/api/meals', async r => { const a = await r.fetch().catch(() => null); if (!a) return; const j = await a.json(); (j.meals || []).forEach(m => { m.reason = 'habit:lunch'; m.planned = ['home_usual'].concat((m.planned || []).filter(k => k !== 'home_usual')).slice(0, 4); }); j.hooks = Object.assign({}, j.hooks, { home_usual: 'dishes you have often' }); await r.fulfill({ response: a, json: j }); }); };
const seed = (o) => Object.assign({ p: P, c: {}, ev: week.concat([bf]), k: CODE }, o || {});

// owner, 14 Nov: the score reads "Close to your target: N / 100", never "Fit N / 100" (plate and Rescue)
const closeTo = async (p, sels) => { const r = await p.evaluate((sels) => ({ fit: /\bFit\s*\d/.test(document.body.innerText), miss: sels.filter(s => !/Close to your target:\s\d+\s\/\s100/.test((document.querySelector(s) || {}).innerText || '')) }), sels);
  if (r.fit || r.miss.length) throw new Error('the score is not worded "Close to your target" (' + (r.fit ? '"Fit" shown; ' : '') + r.miss.join(', ') + ')'); };
// owner, 23 Nov ("Hide them", "Add a line", "Keep log", "All tabs"): under a typed-medicine hold a tab shows the hold sentence, the line for someone else and "Add it in My food",
// and nothing made before the hold: no plate, "Show my last plates", line about plates from before, Rescue dish, move, "I had this" or "Another dish"; on Plate the log row stays
const HOLDLINE = 'If this is about someone else, ask again without the medicine name.';
const holdOnly = async (p, view, log) => { const r = await p.evaluate(([view]) => { const v = document.getElementById(view), t = v.innerText;
    return { t, line: t.includes('You mentioned insulin or sugar tablets. Add it in My food so your plates keep the safe size.'), other: [...v.querySelectorAll('.meds-other')].map(e => e.textContent), btn: !!v.querySelector('#add-meds'),
      before: !!v.querySelector('#plate-card, .alts, #lastplates, .inst, .cmp, .moves, #rescue-had, #rescue-again, .move') || /Showing the plates from before\.|Your plates from before are kept\.|I had this/.test(t),
      log: !!v.querySelector('#log-other') && !!v.querySelector('#log-skip'),
      three: !!v.querySelector('#directive, .prompts, .prompt, .sitbox, #dish-cap') || /:\s*about \d+\s*kcal/.test(t) }; }, [view]);
  if (!r.line || r.other.length !== 1 || r.other[0] !== HOLDLINE || !r.btn) throw new Error(view + ': the hold card is not the owner\'s sentence, the line and the button: ' + JSON.stringify(r).slice(0, 300));
  if (r.before) throw new Error(view + ': something made before the hold shows under it: ' + r.t.slice(0, 300));
  if (log && !r.log) throw new Error(view + ': the log row ("I had something else", "Skipped it") is not under the hold card');
  if (r.three) throw new Error(view + ': the meal figure, the example asks or the dish chips show under the hold ("Hide all three (Recommended)")'); };
// owner, 14 Nov: the example asks are these four; a diet or a food left out still removes one that crosses it
const asks = async (p, want) => { const got = await p.evaluate(() => [...document.querySelectorAll('.prompts .prompt')].map(b => b.textContent.replace(/[\u201C\u201D]/g, '').trim()));
  if (got.join('|') !== want.join('|')) throw new Error('the example asks are not the owner\'s (' + got.join(' | ') + ')'); };
const ASKS = ['Only dal, rice and curd at home', 'A light dinner after a heavy lunch', 'Guests at home tonight', 'Tired, something quick'];
// owner, 14 Nov: the masthead has no tagline
const noTagline = async (p) => { if (await p.evaluate(() => !!document.querySelector('.mast em') || /journalled/i.test(document.body.textContent))) throw new Error('the masthead still carries the tagline'); };
// owner, 14 Nov: on scroll the date line and the food line go up with the page; the name, the meal tabs and the ask bar stay
const scrollAway = async (p) => { const r = await p.evaluate(() => { const s = document.getElementById('scroll'), y0 = s.scrollTop; s.scrollTop = 700; const q = (x) => { const e = document.querySelector(x); return e ? e.getBoundingClientRect() : null; };
  const st = s.getBoundingClientRect(), out = { brand: q('.top .brand'), food: q('#myfood'), date: q('#dateline'), meals: q('#v-plate .meals'), ask: q('.composer'), top: st.top, vh: innerHeight }; s.scrollTop = y0; return out; });
  const bad = [];
  if (!r.brand || r.brand.top < 0 || r.brand.bottom > r.top + 1) bad.push('the name is not fixed at the top');
  if (!r.food || !r.date || r.date.bottom > r.top + 1) bad.push('the date line or the food line stays on screen');
  if (!r.meals || Math.abs(r.meals.top - r.top) > 4) bad.push('the meal tabs do not stay at the top (' + (r.meals ? Math.round(r.meals.top) : '-') + ' vs ' + Math.round(r.top) + ')');
  if (!r.ask || r.ask.bottom > r.vh || r.ask.top < r.vh / 2) bad.push('the ask bar is not at the bottom');
  if (bad.length) throw new Error('on scroll: ' + bad.join('; ')); };
// owner, 14 Nov: once a share is changed, the Builder's plan button stays above the tab bar; at the end of the page nothing is under it
const planBtn = async (p, stuck) => { const r = await p.evaluate(() => { const s = document.getElementById('scroll'), b = document.getElementById('make-ratio'), y0 = s.scrollTop; if (!b) return null;
  const tabs = document.getElementById('tabs').getBoundingClientRect().top; s.scrollTop = 0; const a = b.getBoundingClientRect(), pos = getComputedStyle(b).position;
  s.scrollTop = s.scrollHeight; const e = b.getBoundingClientRect(), under = [...document.querySelectorAll('#v-build *')].filter(x => !b.contains(x) && !x.contains(b) && x.offsetParent && [...x.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()))
    .filter(x => { const q = x.getBoundingClientRect(); return Math.min(q.right, e.right) - Math.max(q.left, e.left) > 1 && Math.min(q.bottom, e.bottom) - Math.max(q.top, e.top) > 1; }).map(x => x.textContent.trim().slice(0, 30));
  s.scrollTop = y0; return { pos, top: a.top, bottom: a.bottom, tabs, under }; });
  if (!r) throw new Error('no plan button in the Builder');
  if (!stuck && r.pos === 'sticky') throw new Error('the plan button is held above the tab bar before any share is changed');
  if (stuck && (r.pos !== 'sticky' || r.bottom > r.tabs + 1 || r.bottom < r.tabs - 48)) throw new Error('after a change the plan button is not held above the tab bar (' + r.pos + ', ' + Math.round(r.bottom) + ' vs ' + Math.round(r.tabs) + ')');
  if (r.under.length) throw new Error('at the end of the page the plan button covers: ' + r.under.join(' | ')); };
// owner, 14 Nov: an error note carries a thin clay rule on its left edge; a tip or info note does not
const ERRNOTE = { 'plate-error': '#v-plate .empty-card', 'plate-ask-busy': '#v-plate .note', 'sheet-log-busy': '#log-note', 'rescue-error': '#v-rescue .note', 'plate-hero': '#v-plate > .note' };
const errRule = async (p, name) => { const r = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e);
  return { err: e.classList.contains('err'), rule: /inset/.test(cs.boxShadow) && /3px 0px 0px/.test(cs.boxShadow) || parseFloat(cs.borderLeftWidth) === 3 && cs.borderLeftStyle === 'solid' }; }, ERRNOTE[name]);
  const want = name !== 'plate-hero';
  if (!r) throw new Error('no note at ' + ERRNOTE[name]);
  if (r.err !== want || r.rule !== want) throw new Error(want ? 'the error note has no clay rule (class err: ' + r.err + ', rule: ' + r.rule + ')' : 'an info note carries the error rule'); };
// second screen review, R2-B6 083, R2-B7 104 and 106: at a limit or without the link, Rescue's send controls are off. Each control must be
// there and off: a missing control does not pass (menu reading removed, owner 17 Nov: the menu buttons are gone, and must stay gone)
const rescueOff = async (p) => { const r = await p.evaluate(() => { const q = (s) => document.querySelector(s), off = (s) => !q(s) || q(s).disabled;
  const chips = [...document.querySelectorAll('#v-rescue .sit')];
  return { send: !!q('#v-rescue .rin .send') && q('#v-rescue .rin .send').disabled, chips: chips.length > 0 && chips.every(b => b.disabled), 'no menu entry': !q('#mcam,#mfile,#mtype,#mtext,#mgo') }; });
  const on = Object.keys(r).filter(k => !r[k]); if (on.length) throw new Error('controls that cannot work stay on: ' + on.join(', ')); };
// S10 states: a plate whose first carbohydrate item is not its grain, with two changes that each change the grain (engine output shape)
const GZ = { deltaKcal: 0, deltaProtein: 0, deltaCarbs: 0, deltaFats: 0, deltaFiber: 0 };
const GRAINPLATE = { status: 'ok', read: '', hooks: {}, meals: [{ title: 'Sweet potato chaat with jowar roti', subtitle: 'Sweet potato chaat, jowar roti and dal', cuisine: 'North Indian', minutes: 20,
  items: [{ food: 'Sweet potato chaat', grams: 120, group: 'carbs', contains: ['root_veg'] }, { food: 'Jowar roti', grams: 90, group: 'carbs', contains: ['grain'] }, { food: 'Moong dal', grams: 200, group: 'protein', contains: [] }],
  kcal: 560, protein: 22, carbs: 84, fats: 14, fiber: 16, why: [], taste: [], planned: [], forYou: '', contains: ['grain', 'root_veg'], grain: { food: 'Jowar roti', made_of: 'jowar', grams: 90 }, tuned: true,
  swaps: { protein: [], base: [{ food: 'Jowar roti', made_of: 'jowar', grams: 90, contains: ['grain'], ...GZ }, { food: 'Ragi roti', made_of: 'ragi', grams: 90, contains: ['grain'], ...GZ, deltaFiber: 1 }] },
  alchemy: { glucose: { suffix: '+ more salad', note: 'Add 100 g cucumber salad; jowar roti down to 60 g.', minutes: 20, contains: ['grain'], grainAfter: 60, deltaKcal: -60, deltaProtein: -1, deltaCarbs: -14, deltaFats: 0, deltaFiber: 2 },
    gut: { suffix: '(easy on the gut)', note: 'Less chilli; jowar roti down to 55 g.', minutes: 20, contains: ['grain'], grainAfter: 55, deltaKcal: -40, deltaProtein: 1, deltaCarbs: -16, deltaFats: 0, deltaFiber: -1 } } }] };
// plate-grain-protein-*: the declared grain item is also the main protein (final audit M1). The swaps are the colliding ones an older build
// kept on the phone: a protein swap and a grain swap that both take the place of the khichdi (engine output shape)
const KHPLATE = { status: 'ok', read: '', hooks: {}, meals: [{ title: 'Moong dal khichdi with cucumber salad', subtitle: 'Moong dal khichdi, cucumber salad and tomato slices', cuisine: '', minutes: 25, tuned: true,
  items: [{ food: 'Moong dal khichdi', grams: 300, group: 'protein', contains: ['grain'] }, { food: 'Cucumber salad', grams: 120, group: 'greens', contains: ['plain'] }, { food: 'Tomato slices', grams: 60, group: 'greens', contains: ['plain'] }],
  kcal: 480, protein: 18, carbs: 78, fats: 10, fiber: 9, why: [], taste: [], planned: [], forYou: '', contains: ['grain'], grain: { food: 'Moong dal khichdi', made_of: 'rice and moong dal', grams: 300 },
  swaps: { protein: [{ food: 'Moong dal khichdi', grams: 300, contains: ['grain'], ...GZ }, { food: 'Sprouted moong chilla', grams: 150, contains: ['plain'], deltaKcal: -40, deltaProtein: 6, deltaCarbs: -30, deltaFats: 9, deltaFiber: -4 }],
    base: [{ food: 'Moong dal khichdi', made_of: 'rice and moong dal', grams: 300, contains: ['grain'], ...GZ }, { food: 'Bajra khichdi', made_of: 'bajra and moong dal', grams: 300, contains: ['grain'], deltaKcal: 20, deltaProtein: 2, deltaCarbs: 2, deltaFats: 1, deltaFiber: 4 }] },
  alchemy: { glucose: { suffix: 'gentler on sugar', note: 'Add 80\u00A0g sauteed beans. Moong dal khichdi goes to 200\u00A0g. About 60\u00A0kcal less.', minutes: 25, contains: ['plain'], grainAfter: 200, item: 'Sauteed beans', itemGrams: 80,
    deltaKcal: -60, deltaProtein: 0, deltaCarbs: -22, deltaFats: 2, deltaFiber: 3 } } }] };
// plate-swaps-late: a soft dinner whose swaps and one-tap changes name paneer (owner, 31 Dec, "Yes, same rules (Recommended)": not offered after 9:30 pm)
const LATEPLATE = { status: 'ok', read: '', hooks: {}, meals: [{ title: 'Moong dal with lauki sabzi', subtitle: 'Moong dal, lauki sabzi and jowar roti', cuisine: '', minutes: 20, tuned: true,
  items: [{ food: 'Moong dal', grams: 200, group: 'protein', contains: ['plain'] }, { food: 'Lauki sabzi', grams: 150, group: 'greens', contains: ['plain'] }, { food: 'Jowar roti', grams: 90, group: 'carbs', contains: ['grain'] }],
  kcal: 470, protein: 20, carbs: 70, fats: 12, fiber: 12, why: [], taste: [], planned: [], forYou: '', contains: ['grain'], grain: { food: 'Jowar roti', made_of: 'jowar', grams: 90 },
  swaps: { protein: [{ food: 'Moong dal', grams: 200, contains: ['plain'], ...GZ }, { food: 'Paneer bhurji', grams: 120, contains: ['dairy'], deltaKcal: 100, deltaProtein: 8, deltaCarbs: -20, deltaFats: 16, deltaFiber: -4 }, { food: 'Masoor dal', grams: 200, contains: ['plain'], ...GZ, deltaProtein: 2, deltaKcal: 8 }], base: [] },
  alchemy: { protein: { suffix: '+ paneer cubes', note: 'Add 50\u00A0g paneer cubes. About 130\u00A0kcal and 9\u00A0g protein more.', minutes: 20, contains: ['dairy'], item: 'Paneer cubes', itemGrams: 50, deltaKcal: 133, deltaProtein: 9, deltaCarbs: 2, deltaFats: 10, deltaFiber: 0 },
    glucose: { suffix: '+ cucumber salad', note: 'Add 100\u00A0g cucumber salad. About 15\u00A0kcal more.', minutes: 20, contains: ['plain'], item: 'Cucumber salad', itemGrams: 100, deltaKcal: 15, deltaProtein: 1, deltaCarbs: 3, deltaFats: 0, deltaFiber: 1 } } }] };
// plate-usual-once and -twice: one written reply through the page's own check, for the log in the request; the first plate is the home's own dish, the second holds the same sabzi beside a kadhi
const USUALPLATE = (its, min) => { const s = k => its.reduce((n, i) => n + i[k], 0), tag = f => /roti|rice/i.test(f) ? 'grain' : /kadhi/i.test(f) ? 'dairy' : 'plain'; return { title: 'x', subtitle: 'x', cuisine: 'North Indian', prepMinutes: min, items: its.map(i => ({ food: i[0], grams: i[1], group: i[2], contains: [tag(i[0])], made_with: i[0] })), grain: { food: its[2][0], made_of: 'jowar', grams: its[2][1] },
  contains: [...new Set(its.map(i => tag(i[0])))], kcal: s(3), protein: s(4), carbs: Math.round((s(3) - s(4) * 4 - s(5) * 9) / 4), fats: s(5), fiber: 9, why: [], swaps: { protein: [], base: [] }, alchemy: {}, planned_around: [], for_you: '', taste: [] }; };
const USUALREPLY = { status: 'ok', refer_reason: 'none', meals: [USUALPLATE([['Beans sabzi', 150, 'greens', 100, 3, 5], ['Masoor dal', 200, 'protein', 200, 13, 4], ['Jowar roti', 90, 'carbs', 230, 7, 2]], 20), USUALPLATE([['Vegetable kadhi', 200, 'protein', 190, 9, 8], ['Beans sabzi', 100, 'greens', 70, 2, 3], ['Jowar roti', 90, 'carbs', 230, 7, 2]], 25)] };
const USUALLOG = ds => ds.map(d => [d, 'Beans sabzi']).concat([[4, 'Tori sabzi'], [2, 'Bhindi sabzi']]).map(([d, f]) => ({ t: NOW - d * D, type: 'had', meal: 'lunch', title: f + ' with jowar roti', foods: [f, 'Jowar roti'], kcal: 420, protein: 12, carbs: 64, fats: 12, fiber: 9 })).sort((a, b) => a.t - b.t);
const swapsOnScreen = (p) => p.evaluate(() => ({ swaps: [...document.querySelectorAll('.drawer .choice')].map(b => b.textContent), on: [...document.querySelectorAll('.tbtn')].map(b => b.textContent.trim()), off: (document.querySelector('#alc-off') || {}).textContent || '' }));
// what the screen shows: the title, the figures and the serving list
const plateOnScreen = (p) => p.evaluate(() => { const t = document.querySelector('#plate-card h2').textContent, sx = document.querySelector('#plate-card .suffix');
  return { title: t + (sx ? ', ' + sx.textContent : ''), kcal: +document.getElementById('h-k').textContent, protein: +document.getElementById('h-p').textContent, carbs: +document.getElementById('h-c').textContent, fats: +document.getElementById('h-f').textContent,
    items: [...document.querySelectorAll('.measures li')].map(l => l.querySelector('.food b').textContent), list: [...document.querySelectorAll('.measures li')].map(l => l.textContent.replace(/\s+/g, ' ').trim()),
    notes: [...document.querySelectorAll('.modlog li')].map(l => l.textContent) }; });
// plate-planned-diabetes (final audit c1): a plate that cites a "lighter" hook and a protein hook, for a client with diabetes
const PLANHOOKS = { lighter_now: 'lighter after earlier meals', protein_gap: 'protein to catch up' };
const PLANPLATE = Object.assign(JSON.parse(JSON.stringify(GRAINPLATE)), { hooks: PLANHOOKS }); PLANPLATE.meals[0].planned = ['lighter_now', 'protein_gap'];
// rescue-two-moves-grain: two portion moves that each keep the grain, but not together (engine output shape)
const TWOMOVES = { status: 'ok', dish: { name: 'Paneer butter masala with rice and naan', portion: '\u2248 450 g', kcal: 900, protein: 28, carbs: 120, fats: 44, fiber: 6, warning: '', breakdown: '', contains: ['dairy', 'grain', 'wheat'] },
  hacks: [{ title: 'Set aside a third of the rice', kind: 'portion', contains: ['grain'], deltaKcal: -120, deltaProtein: -2, deltaCarbs: -40, deltaFats: 0, deltaFiber: 0 },
    { title: 'Leave a third of the naan for later', kind: 'portion', contains: ['grain', 'wheat'], deltaKcal: -110, deltaProtein: -3, deltaCarbs: -35, deltaFats: -2, deltaFiber: -1 },
    { title: 'A brisk 15-minute walk after the meal', kind: 'move', contains: [], deltaKcal: 0, deltaProtein: 0, deltaCarbs: 0, deltaFats: 0, deltaFiber: 0 }] };
// plate-random-combos: a plate and a Rescue dish whose changes are each fine alone but not in every combination (engine output shape)
// figures that agree, base and every delta (Codex A2), so the app's composed check refuses taps for S5 and S6, not for the figures
const RANDPLATE = { status: 'ok', read: '', hooks: {}, meals: [{ title: 'Rajma with jowar roti', subtitle: 'Rajma, jowar roti and salad', cuisine: '', minutes: 25, tuned: true,
  items: [{ food: 'Rajma curry', grams: 200, group: 'protein', contains: ['onion_garlic'] }, { food: 'Jowar roti', grams: 100, group: 'carbs', contains: ['grain'] }, { food: 'Sliced cucumber', grams: 100, group: 'greens', contains: [] }],
  kcal: 700, protein: 26, carbs: 84, fats: 29, fiber: 18, why: [], taste: [], planned: [], forYou: '', contains: ['grain', 'onion_garlic'], grain: { food: 'Jowar roti', made_of: 'jowar', grams: 100 },
  swaps: { protein: [{ food: 'Rajma curry', grams: 200, contains: ['onion_garlic'], ...GZ }, { food: 'Chana masala', grams: 200, contains: ['onion_garlic'], ...GZ, deltaKcal: -20, deltaCarbs: -5 }],
    base: [{ food: 'Jowar roti', made_of: 'jowar', grams: 100, contains: ['grain'], ...GZ }, { food: 'Bajra roti', made_of: 'bajra', grams: 90, contains: ['grain'], ...GZ, deltaKcal: -40, deltaCarbs: -10 }] },
  alchemy: { protein: { suffix: '+ more rajma', note: 'Add 60 g rajma.', minutes: 25, contains: [], deltaKcal: 100, deltaProtein: 5, deltaCarbs: 20, deltaFats: 0, deltaFiber: 3 },
    glucose: { suffix: '+ more salad', note: 'Add 100 g cucumber; less roti.', minutes: 25, contains: [], deltaKcal: -80, deltaProtein: 0, deltaCarbs: -20, deltaFats: 0, deltaFiber: 2 },
    express: { suffix: '(10 minutes)', note: 'Quick rajma from a pressure cooker.', minutes: 10, contains: [], deltaKcal: -60, deltaProtein: 0, deltaCarbs: -15, deltaFats: 0, deltaFiber: 0 },
    gut: { suffix: '(easy on the gut)', note: 'Less chilli.', minutes: 25, contains: [], deltaKcal: -40, deltaProtein: 0, deltaCarbs: -10, deltaFats: 0, deltaFiber: 0 } } }] };
const RANDRESCUE = { status: 'ok', dish: { name: 'Veg thali', portion: '\u2248 450 g', kcal: 700, protein: 22, carbs: 100, fats: 28, fiber: 8, warning: '', breakdown: '', contains: ['grain'] },
  hacks: [{ title: 'Add 150 g dal on the side', kind: 'sequence', contains: [], deltaKcal: 170, deltaProtein: 8, deltaCarbs: 30, deltaFats: 2, deltaFiber: 4 },
    { title: 'Eat about two thirds of the thali', kind: 'portion', contains: ['grain'], deltaKcal: -256, deltaProtein: -6, deltaCarbs: -40, deltaFats: -8, deltaFiber: -2 },
    { title: 'Eat about three quarters of the thali', kind: 'portion', contains: ['grain'], deltaKcal: -170, deltaProtein: -4, deltaCarbs: -25, deltaFats: -6, deltaFiber: -2 },
    { title: 'A brisk 15-minute walk after the meal', kind: 'move', contains: [], deltaKcal: 0, deltaProtein: 0, deltaCarbs: 0, deltaFats: 0, deltaFiber: 0 }] };
const randomCombos = (pi0) => async (p, h) => {
    const PROF = [{ meds: 'yes', cm: 0, kg: 0, age: 0 }, { meds: 'no', cm: 158, kg: 72, age: 47 }, { meds: 'unsure', cm: 158, kg: 72, age: 47 }], bad = []; let composed = 0;
    const ev0 = await p.evaluate(() => JSON.parse(localStorage.getItem('np6') || '{}').ev || []);
    for (let pi = pi0; pi < pi0 + 1; pi++) {
      await p.evaluate(([o, ev]) => { const x = JSON.parse(localStorage.getItem('np6') || '{}'); Object.assign(x.p, o); x.ev = ev; x.store = { day: 0, res: {}, shown: {} }; localStorage.setItem('np6', JSON.stringify(x)); }, [PROF[pi], ev0]);
      await p.reload({ waitUntil: 'domcontentloaded' }); try { await h.plate(p); } catch (e) { throw new Error('no plate for ' + JSON.stringify(PROF[pi]) + ': ' + (await p.evaluate(() => document.getElementById('v-plate').innerText.slice(0, 300)))); }
      const r = await p.evaluate(async (seed) => {
        let s = seed; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; const q = (x) => document.querySelector(x); const out = [];
        const pr = JSON.parse(localStorage.getItem('np6')).p, prof = { diet: pr.diet, health: 'diabetes', meds: pr.meds, sex: pr.sex, age: pr.age, cm: pr.cm, kg: pr.kg, act: pr.act, goal: pr.goal, leave: [] };
        const usual = medsUsual(readProfile(Object.assign({ region: 'n' }, prof)), 'lunch'), ev = () => (JSON.parse(localStorage.getItem('np6')).ev || []);
        const tap = (id) => { const b = q(id); if (b && !b.disabled) b.click(); };
        for (let k = 0; k < 50; k++) {
          for (let t = 0; t < 1 + Math.floor(rnd() * 6); t++) { const a = rnd();
            if (a < 0.6) tap('#alc-' + ['protein', 'glucose', 'express', 'gut'][Math.floor(rnd() * 4)]);
            else { if (!q('#swp-0')) tap('#adjust'); tap((rnd() < 0.5 ? '#swp-' : '#swb-') + Math.floor(rnd() * 2)); } }
          await new Promise(r => setTimeout(r, 5));   // yield to the page between sequences
          if (!q('#have')) { tap('#slot-change'); continue; }
          const n0 = ev().length; tap('#have'); const e = ev().slice(n0).filter(x => x.type === 'had').pop();
          if (e) { if (e.carbs < 84 * 0.5) out.push('plate carbs ' + e.carbs + ' of 84'); if (usual && e.kcal < usual) out.push('plate ' + e.kcal + ' kcal under the usual ' + usual); if (e.kcal !== 700) out.composed = (out.composed || 0) + 1; }
          tap('#slot-change'); }
        return { out, usual, composed: out.composed || 0 };
      }, 7 + pi);
      bad.push(...r.out.map(x => JSON.stringify(PROF[pi]) + ': ' + x)); composed += r.composed;
      // Rescue: random ticks and unticks, then "I had this"
      await p.click('#tab-rescue'); await h.settle(300);
      const rr = await p.evaluate(async (seed) => {
        let s = seed; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; const q = (x) => document.querySelector(x), out = [], wait = (ms) => new Promise(r => setTimeout(r, ms));
        const pr = JSON.parse(localStorage.getItem('np6')).p, usual = medsUsual(readProfile({ diet: pr.diet, health: 'diabetes', meds: pr.meds, sex: pr.sex, age: pr.age, cm: pr.cm, kg: pr.kg, act: pr.act, goal: pr.goal, region: 'n', leave: [] }), 'lunch');
        for (let k = 0; k < 20; k++) {
          const i = q('#rin'); i.value = 'Veg thali'; i.dispatchEvent(new Event('input', { bubbles: true })); q('#v-rescue .rin .send').click();
          for (let w = 0; w < 50 && !q('#rescue-had'); w++) await wait(50); if (!q('#rescue-had')) { out.push('no Rescue answer'); break; }
          for (let t = 0; t < 2 + Math.floor(rnd() * 6); t++) { const b = q('#move-' + Math.floor(rnd() * 4)); if (b) b.click(); }
          const n0 = (JSON.parse(localStorage.getItem('np6')).ev || []).length; q('#rescue-had').click(); await wait(30);
          const e = (JSON.parse(localStorage.getItem('np6')).ev || []).slice(n0).filter(x => x.type === 'rescued').pop();
          if (e) { if (e.carbs < 50) out.push('Rescue carbs ' + e.carbs + ' of 100'); if (usual && e.kcal < usual && e.kcal < 700) out.push('Rescue ' + e.kcal + ' kcal under the usual ' + usual); }
          const tb = document.getElementById('tab-rescue'); if (tb) tb.click(); await wait(30); }
        return out; }, 11 + pi);
      bad.push(...rr.map(x => JSON.stringify(PROF[pi]) + ': ' + x));
      await p.click('#tab-plate'); await h.settle(200); }
    await p.evaluate((ev) => { const x = JSON.parse(localStorage.getItem('np6') || '{}'); x.ev = ev; localStorage.setItem('np6', JSON.stringify(x)); }, ev0); await p.reload({ waitUntil: 'domcontentloaded' }); await h.settle(800);   // a light page for the screens
    if (bad.length) throw new Error(bad.length + ' logged meal(s) broke S5 or S6, e.g. ' + [...new Set(bad)].slice(0, 4).join('; '));
    if (!composed) throw new Error('no swapped or changed plate was logged: every tap was refused, so the run tested nothing'); };
// plate-band-*: the Sugar rise band on the plate card fits its cell, at 100 % and at 130 % text, at every width (Critic round 39, finding 1:
// "Moderate" was cut to "Modera" at 320 px). Figures that agree, one plate per band.
const BANDPLATE = (kcal, protein, carbs, fats, fiber) => Object.assign({}, RANDPLATE, { meals: [Object.assign(JSON.parse(JSON.stringify(RANDPLATE.meals[0])), { kcal, protein, carbs, fats, fiber, swaps: { protein: [], base: [] }, alchemy: {} })] });
const bandFits = (want) => async (p, h) => { await h.plate(p);
  const m = () => p.evaluate(() => { const c = [...document.querySelectorAll('#plate-card .read4 > *')].find(x => /Sugar rise/.test(x.textContent)), s = c && c.querySelector('.v .mono'); if (!s) return null;
    const rg = document.createRange(); rg.selectNodeContents(s); const t = rg.getBoundingClientRect(), q = c.getBoundingClientRect(); return { text: s.textContent, l: t.left, r: t.right, cl: q.left, cr: q.right }; });
  for (const scale of [1, 1.3]) { if (scale !== 1) { await p.evaluate(bigText, scale); await h.settle(300); } const r = await m();
    if (!r || r.text !== want) throw new Error(`the band reads ${r && r.text}, not ${want}`);
    if (r.r > r.cr + 0.5 || r.l < r.cl - 0.5) throw new Error(`"${want}" runs past its cell at ${scale * 100} % text: x ${Math.round(r.l)}..${Math.round(r.r)} in ${Math.round(r.cl)}..${Math.round(r.cr)}`); }
  await p.reload({ waitUntil: 'domcontentloaded' }); await h.plate(p); };
const bandRoute = (pl) => (p) => p.route('**/api/meals', J(200, pl));
const randomRoutes = (p) => Promise.all([p.route('**/api/meals', J(200, RANDPLATE)), p.route('**/api/rescue', J(200, RANDRESCUE))]);
const NOGRAIN = seed({ p: Object.assign({}, P, { health: 'none' }) });
// ---------- the surfaces and states ----------
// each: [name, seed, async (page, h) => bring the page to the state]; h has helpers
// fix-r21 (Critic follow-up, F5): a figure's own message spans the whole row under the three boxes, never one box's width: for each of age, height and weight with a bad figure typed
// the message is as wide as the row of boxes and sits below all three
const BODYMSG = (p) => p.evaluate(() => { const row = document.querySelector('.fields').getBoundingClientRect(), inputs = ['age', 'cm', 'kg'].map(k => document.getElementById('body-' + k).getBoundingClientRect()), low = Math.max(...inputs.map(r => r.bottom));
  return ['age', 'cm', 'kg'].map(k => { const m = document.getElementById('body-' + k + '-msg'), r = m.getBoundingClientRect(); return { k, text: m.textContent, w: Math.round(r.width), row: Math.round(row.width), below: r.top >= low - 0.5, lines: Math.round(r.height / parseFloat(getComputedStyle(m).lineHeight)) }; }); });
const BODYMSGOK = (rs, where) => { for (const r of rs) { if (!r.text) throw new Error(where + ': the message of ' + r.k + ' is empty: ' + JSON.stringify(rs)); if (r.w < r.row - 1 || !r.below) throw new Error(where + ': the message of ' + r.k + ' is narrower than the row of boxes or not below all three: ' + JSON.stringify(r)); } };
// the body figures left set-up on 27 Dec (owner, "One question at a time"): a new phone's first plate, then My food, is where they are typed. OFF: Done says it is held
const BODY = async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-none'); await p.click('#setup-next'); await h.plate(p); await p.click('#myfood'); await h.settle(); };
const STATES = [
  ['setup-1-food', NEW, async (p) => { const r = await p.evaluate(() => ({ on: document.querySelectorAll('#v-setup [aria-checked=true]').length, w: document.querySelector('#v-setup').innerText.trim().split(/\s+/).length }));
    if (r.on) throw new Error('an answer is chosen for the person before they tap'); if (r.w > 15) throw new Error('the first page holds ' + r.w + ' words; the owner asked for one question'); await noTagline(p); }],
  ['setup-2-home', NEW, async (p, h) => { await p.click('#diet-veg'); await h.settle(); if (!await p.$('#region-n') || await p.$('#v-setup [aria-checked=true]')) throw new Error('one tap on the food does not lead to an open home food question'); }],
  ['setup-back', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#setup-back'); await p.click('#setup-back'); await h.settle(); if (await p.getAttribute('#diet-veg', 'aria-checked') !== 'true') throw new Error('Back loses the answer'); }],
  // Critic round 48, F1: the second tap of a double tap never answers the page it lands on
  ['setup-double-tap', NEW, async (p, h) => { const twice = async (id) => { await p.locator(id).scrollIntoViewIfNeeded(); await h.settle(300);   /* as a person does: the yes stands under the open words, below the first screen */
      const b = await p.locator(id).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.click(x, y); await h.settle(120); await p.mouse.click(x, y); await h.settle(650); };
    await twice('#diet-nonveg'); if (!await p.$('#region-n') || await p.$('#v-setup [aria-checked=true]')) throw new Error('a double tap on the food answers the home food too');
    await twice('#region-n'); if (!await p.$('#health-none') || await p.$('#v-setup [aria-checked=true]')) throw new Error('a double tap on the home food ticks a health answer');
    await p.click('#health-none'); await twice('#setup-next'); await h.plate(p); }],
  // F3: the last health tick taken off leaves the question open
  ['setup-3-untick', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-diabetes'); await p.click('#health-diabetes'); await h.settle(); if (await p.$('#v-setup [aria-checked=true]') || !await p.isDisabled('#setup-next')) throw new Error('taking the last tick off answers None for the person'); }],
  // F2: a first plate names the goal and opens My food at it
  ['sheet-first-goal', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-none'); await p.click('#setup-next'); await h.plate(p); const b = p.locator('#add-body-top, #add-body').first(); if (!/^Add your goal, age/.test((await p.innerText('#v-plate')).match(/Add your goal[^\n]*/) || '')) throw new Error('the first plate does not say the goal is open'); await b.click(); await h.settle(500); await h.inView(p, '#goal-lose', 'the goal in My food'); }],
  // Critic round 50: Builder's link on a phone with no figures reads as an instruction and names the goal
  ['build-first-goal', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-none'); await p.click('#setup-next'); await h.plate(p); await h.settle(600); await p.click('#tab-build'); await h.settle(400); if (await p.innerText('#build-add-body') !== 'Add your goal, age, height, weight, sex and activity') throw new Error("Builder's link reads: " + await p.innerText('#build-add-body')); }],
  ['setup-3-open', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await h.settle(); if (!await p.isDisabled('#setup-next') || !/None of these, to go on/.test(await p.textContent('#v-setup'))) throw new Error('the button is on before the health question, or gives no reason'); }],
  ['setup-3-words', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-none'); await h.settle(); if (!/up to 55 days/.test(await p.textContent('#agree-words'))) throw new Error('the full words are not open above the button'); await h.inView(p, '#agree-words', 'the full words'); }],
  /* the words once the owner's details are there: stand-ins in capitals, never shipped */
  ['setup-3-owner', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.evaluate(OWNED); await p.click('#health-none'); await h.settle();
    if (!/GRIEVANCE OFFICER, LEGAL NAME, POSTAL ADDRESS[^]*Data Protection Board of India/.test(await p.textContent('#agree-words')) || !await p.$('#agree-words a.policy-link')) throw new Error('the owner\'s details do not show in the words'); await p.locator('#setup-next').scrollIntoViewIfNeeded(); await h.settle(300); await h.inView(p, '#agree-words .policy-link', 'with the button on the screen, the policy link above it'); }],
  /* the Privacy Policy, opened from the words and from My food, top and end */
  ['policy', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.evaluate(OWNED); await p.click('#health-none'); await p.click('#agree-words .policy-link'); await p.waitForSelector('#policy'); await h.settle(500); if (!/operated by LEGAL NAME/.test(await p.innerText('#policy'))) throw new Error('the owner\'s details are not in the policy'); }],
  ['policy-end', seed(), async (p, h) => { await p.evaluate(OWNED); await p.click('#myfood'); await p.click('#sheet .policy-link'); await p.waitForSelector('#policy'); await h.settle(400); await p.evaluate(() => { const c = document.querySelector('#policy .sheet-card'); c.scrollTop = c.scrollHeight; }); await h.settle(200); if (!/GRIEVANCE OFFICER/.test(await p.innerText('#policy .qs:last-child'))) throw new Error('the policy does not end on who to write to'); }],
  ['agree-again', seed(), async (p, h) => { await p.evaluate(() => localStorage.setItem('np6ok', JSON.stringify({ v: 1, at: 1 }))); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('#agree'); await h.settle(600);
    if (!/^Updated: Meal summaries now cover up to 90 days \(was 7\)\. Our cloud host/.test((await p.textContent('#agree-card')).trim()) || await p.$('#plate-card')) throw new Error('a phone that said yes to the earlier words is not told what changed'); await p.locator('#wipe').scrollIntoViewIfNeeded(); await h.settle(200); await h.inView(p, '#wipe', 'the way out the words promise'); }],
  ['agree-remove', seed(), async (p, h) => { await p.evaluate(() => localStorage.setItem('np6ok', JSON.stringify({ v: 1, at: 1 }))); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('#agree'); await h.settle(600); await p.locator('#wipe').scrollIntoViewIfNeeded(); await p.click('#wipe'); await h.settle(700); await h.inView(p, '#wipe-q', 'the remove-data question before the yes'); }],
  ['setup-from-link', { p: {} }, async (p, h) => { const u = new URL(p.url()); u.search = '?k=LINKCODE1'; await p.goto(u.href, { waitUntil: 'domcontentloaded' }); await h.settle(400);
    const read = () => p.evaluate(() => ({ k: (JSON.parse(localStorage.getItem('np6') || 'null') || {}).k, q: location.search }));
    let r = await read(); if (r.k !== 'LINKCODE1' || r.q) throw new Error('the code from the link is not kept on the phone before set-up ends (' + JSON.stringify(r) + ')');
    await p.reload({ waitUntil: 'domcontentloaded' }); await h.settle(400); r = await read(); if (r.k !== 'LINKCODE1') throw new Error('the code from the link is lost after a reload during set-up');
    await p.goto(u.href, { waitUntil: 'domcontentloaded' }); await h.settle(400); if (/link/i.test(await p.textContent('#v-setup'))) throw new Error('set-up talks about a link'); }],
  // owner, 14 Nov: a phone that never opened the coach's link (empty storage, no code in the address) sees the no-code card, not set-up
  ['setup-no-code', null, async (p, h) => { const r = await p.evaluate(() => ({ t: document.getElementById('v-setup').innerText, card: !!document.querySelector('#v-setup #no-code.empty-card'), setup: !!document.getElementById('setup-next') || !!document.getElementById('diet-veg'), tabs: !document.getElementById('tabs').hidden }));
    if (!r.card || !/Open the link your coach sent you on WhatsApp once\. After that, this phone remembers it\./.test(r.t)) throw new Error('a phone with no code is not told to open the coach\'s link');
    // owner, 14 Nov, option survey (R2-B1 002): a line under the message says what to do when the link is lost
    if (!/remembers it\.\s*Lost it\? Ask your coach to send it again\./.test(r.t)) throw new Error('the no-code card has no line for a lost link');
    if (r.setup || r.tabs) throw new Error('a phone with no code still shows set-up'); }],
  ['setup-3-health', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-diabetes'); await h.settle(); }],
  ['sheet-first-body', NEW, async (p, h) => { await BODY(p, h); }],
  ['plate-loading', seed(), async (p, h) => { await p.waitForSelector('.plate.wait', { timeout: 20000 }); await h.settle(300); }, (p, h) => h.slowApi(p, 60000)],
  // second screen review, R2-B1 011: a My food answer changed while the first plate loads is not dropped; the reply made for the old answers
  // is not shown, and the plates are asked for again with the new answers
  ['plate-loading-changed', seed(), async (p, h) => { await p.waitForSelector('.plate.wait', { timeout: 20000 }); await p.click('#myfood'); await h.settle(300); await p.click('#leave-nut'); await p.click('#sheet-done');
    await p.waitForSelector('#plate-card:not(.wait)', { timeout: 30000 }); await h.settle(600);
    const sent = (p.__calls || []).map(b => (b.profile.leave || []).join('+') || '-');
    if (sent.length < 2 || sent[sent.length - 1] !== 'nut') throw new Error('the plate shown was not asked for with the new answers (requests: ' + sent.join(', ') + ')');
    if (!/No nuts/.test(await p.textContent('#plate-card .hero-top'))) throw new Error('the plate does not show the new food rule'); },
    (p) => p.route('**/api/meals', async r => { (p.__calls = p.__calls || []).push(JSON.parse(r.request().postData() || '{}')); if (p.__calls.length === 1) await new Promise(x => setTimeout(x, 3500)); try { await r.continue(); } catch (e) {} })],
  ['plate-hero', seed(), async (p, h) => { await h.plate(p); await closeTo(p, ['#plate-card .hero-top']); await asks(p, ASKS); await noTagline(p); await scrollAway(p); }],
  // round 12: a plate saved on the phone before the declared grain field is not shown again; today's plate is made under the new rules
  // second audit B4 (tier 1, app logic): a food rule changed while plates are made, then a reload; and a kept plate stamped with other rules.
  // Plates made under the old rules never show, and nothing kept carries the old stamp.
  ['plate-rules-reload', seed(), async (p, h) => { await h.plate(p);
    await p.route('**/api/meals', async r => { (p.__calls = p.__calls || []).push(JSON.parse(r.request().postData() || '{}')); await new Promise(x => setTimeout(x, 4000)); try { await r.continue(); } catch (e) {} });
    await p.click('#myfood'); await h.settle(300); await p.click('#leave-dairy'); await p.click('#sheet-done'); await new Promise(x => setTimeout(x, 800));   // the new request is in flight
    const injected = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('np6')); x.store = x.store || { res: {}, shown: {} }; x.store.res = x.store.res || {}; x.store.shown = x.store.shown || {};
      x.store.res.stale = { meal: 'lunch', status: 'ok', read: '', hooks: {}, ask: '', at: Date.now(), rules: '["veg",[],["diabetes"],"no",47,158,72,"f","low"]',
        meals: [{ title: 'Plate made under other rules', subtitle: '', minutes: 20, items: [{ food: 'Paneer tikka', grams: 150, group: 'protein', contains: ['dairy'] }, { food: 'Jowar roti', grams: 90, group: 'carbs', contains: ['grain'] }],
          kcal: 520, protein: 28, carbs: 52, fats: 22, fiber: 8, grain: { food: 'Jowar roti', made_of: 'jowar', grams: 90 }, contains: ['dairy', 'grain'], why: [], swaps: { protein: [], base: [] }, alchemy: {}, planned: [], forYou: '' }] };
      x.store.shown.lunch = 'stale'; localStorage.setItem('np6', JSON.stringify(x)); return Object.keys(x.store.res).length; });
    if (!injected) throw new Error('the stale plate could not be put in the store');
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('#plate-card:not(.wait)', { timeout: 40000 }); await h.settle(600);
    const r = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('np6')); return { stamps: Object.values(x.store.res || {}).map(e => e.rules), leave: (x.p || {}).leave || [], text: document.getElementById('v-plate').innerText }; });
    if (!r.leave.includes('dairy')) throw new Error('the changed food rule was not kept over the reload');
    if (r.stamps.some(t => !t || !t.includes('dairy'))) throw new Error('a plate made under the old rules is still kept: ' + JSON.stringify(r.stamps));
    if (/Plate made under other rules/.test(r.text)) throw new Error('a kept plate stamped with other rules is shown');
    if (/\b(paneer|curd|ghee|raita|dahi|butter)\b/i.test(r.text)) throw new Error('a dairy food shows after dairy was left out');
    // Critic round 38, finding 6: the note names the cause the client can see, their own changed answers, not an app change
    if (/after an app change/.test(r.text)) throw new Error('the note blames an app change for the client\'s own change'); }],
  ['plate-old-saved', seed({ store: { day: 20261112, shown: { breakfast: 'old', lunch: 'old', dinner: 'old', snack: 'old' }, res: { old: { meal: 'lunch', status: 'ok', read: '', hooks: {}, ask: '', at: NOW - H,
    meals: [{ title: 'Plate saved before the update', subtitle: '', items: [{ food: 'Paneer tikka', grams: 120, group: 'protein' }, { food: 'Palak', grams: 150, group: 'veg' }], kcal: 330, protein: 22, carbs: 10, fats: 22, fiber: 5, why: [], swaps: { protein: [], base: [] }, alchemy: {} }] } } } }),
    async (p, h) => { await h.plate(p); if (await p.evaluate(() => document.body.innerText.includes('Plate saved before the update'))) throw new Error('a plate saved before the grain field is still shown'); if (!/after an app change/.test(await p.textContent('#remade'))) throw new Error('a plate kept from an older build is not said to be made again after an app change'); await h.next(p, { has: ['#remade'] }, 'A kept plate made again after an app change'); }],
  ['plate-leave-two', seed({ p: Object.assign({}, P, { leave: ['dairy', 'nut'] }) }), async (p, h) => { await h.plate(p); await asks(p, ASKS.slice(1)); }],
  ['plate-dial-open', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-appetite'); await h.settle(); if (await p.$eval('#dial-appetite', b => b.getBoundingClientRect().right > innerWidth)) throw new Error('the appetite pill that closes the panel is off the screen'); }],
  ['plate-swap-open', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#adjust', { timeout: 20000 }); await p.click('#adjust'); await h.settle(); await h.next(p, { text: '(on\u00A0your\u00A0plate)' }, 'Swap: the option on the plate'); }],
  ['plate-one-tap-on', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#alc-glucose:not([disabled])', { timeout: 20000 }); await p.click('#alc-glucose'); await h.settle();
    const li = await p.evaluate(() => [...document.querySelectorAll('.measures li')].map(l => l.textContent).join(' | ')); if (!/160\s*g.*changed/i.test(li)) throw new Error('the serving list does not show the grain grams after the sugar change (' + li + ')');
    { await h.settle(800); const w = await p.evaluate(() => ({ k: ((document.getElementById('h-k') || {}).textContent || '').trim(), why: ((document.getElementById('why-line') || {}).textContent || '') }));
      if (!w.why || !w.why.includes('this plate gives about ' + w.k + '\u00A0kcal')) throw new Error('the reason line does not carry the figures on screen after the tap (' + w.k + ' kcal; "' + w.why + '")'); } }],
  ['plate-logged', seed(), async (p, h) => { await h.plate(p); await p.click('#have'); await h.settle(900);
    // owner, 14 Nov: under 120 kcal left for the snack, the next main meal is offered first, with one line why
    const r = await p.evaluate(() => ({ go: ((document.getElementById('slot-next') || {}).textContent || '').trim(), low: !!document.getElementById('snack-low') && /Little is left for a snack today\./.test(document.getElementById('snack-low').textContent) }));
    if (r.go !== 'Plan dinner' || !r.low) throw new Error('with little left for the snack, the card offers "' + r.go + '"' + (r.low ? '' : ' and does not say little is left')); }],
  ['plate-skipped-meds', seed({ p: Object.assign({}, P, { meds: 'yes' }) }), async (p, h) => { await h.plate(p); await p.click('#log-skip'); await h.settle(900);
    // owner, 14 Nov: the warning ends with what to do now, on the card and in the spoken line
    const r = await p.evaluate(() => ({ card: (document.querySelector('#v-plate .logged .note') || {}).textContent || '', said: document.getElementById('said').textContent }));
    const now = /If you feel shaky, sweaty or dizzy, have something sweet now, such as a glass of juice or 3 teaspoons of sugar in water, and call your doctor\./;
    if (!now.test(r.card) || !now.test(r.said)) throw new Error('the low-sugar warning does not say what to do now (card: ' + now.test(r.card) + ', spoken: ' + now.test(r.said) + ')');
    // "My rule" (owner, 17 Nov; D10): after a skipped meal on medicines the snack is still offered (the low-sugar safeguard), and nothing says little is left
    const n = await p.evaluate(() => ({ low: !!document.getElementById('snack-low'), go: ((document.getElementById('slot-next') || {}).textContent || '').trim() }));
    if (n.low || n.go !== 'Plan snack') throw new Error('after a skipped meal on medicines the card offers "' + n.go + '"' + (n.low ? ' and says little is left for a snack' : '')); }],
  // "My rule" (owner, 17 Nov; D10): the 14 Nov rule holds for a client on medicines too, when no meal was skipped today: "Plan dinner" and the line
  // (a smaller body: on medicines the day's figure is the maintenance figure, so the larger default body has room left for the snack)
  ['plate-logged-meds', seed({ p: Object.assign({}, P, { meds: 'yes', age: 65, cm: 150, kg: 50 }) }), async (p, h) => { await h.plate(p); await p.click('#have'); await h.settle(900);
    const r = await p.evaluate(() => ({ go: ((document.getElementById('slot-next') || {}).textContent || '').trim(), low: !!document.getElementById('snack-low') && /Little is left for a snack today\./.test(document.getElementById('snack-low').textContent), warn: /skipped meal can drop your sugar/.test(document.getElementById('v-plate').textContent) }));
    if (r.go !== 'Plan dinner' || !r.low || r.warn) throw new Error('on medicines with no meal skipped and little left for the snack, the card offers "' + r.go + '"' + (r.low ? '' : ' and does not say little is left')); }],
  // R2-B2 021-1: "Little is left for a snack" follows the day's kcal left, not the snack's own small target; a day with room offers the snack
  ['plate-logged-room', seed({ p: Object.assign({}, P, { goal: 'hold' }) }), async (p, h) => { await h.plate(p); await p.click('#have'); await h.settle(900);
    const n = await p.evaluate(() => ({ low: !!document.getElementById('snack-low'), go: ((document.getElementById('slot-next') || {}).textContent || '').trim(), day: (window.__np6.plan() || {}).day }));
    if (n.low || n.go !== 'Plan snack') throw new Error('with room left in the day the card offers "' + n.go + '"' + (n.low ? ' and says little is left for a snack' : '')); }],
  ['plate-error', seed(), async (p, h) => { await p.waitForSelector('#remake', { timeout: 20000 }); await h.settle(); }, (p, h) => h.failApi(p)],
  // the page opened without the code from the coach's link (owner, 14 Nov: clearer message)
  // second screen review, R2-B5 071 and R2-B4 063-1: a code kept on the phone and refused by the server gets its own words
  // owner, 14 Nov, option survey (R2-B1 002): a set-up phone with no code kept gets the no-code message on the Plate card, with the lost-link line
  ['plate-no-code-never', seed({ k: '' }), async (p, h) => { await p.waitForSelector('text=remembers it', { timeout: 20000 }); await h.settle(); await h.next(p, { hasNot: ['#remake'], text: 'Lost it? Ask your coach to send it again.' }, 'Plate with no code kept');
    if (!/Open the link your coach sent you on WhatsApp once\. After that, this phone remembers it\.\s*Lost it\? Ask your coach to send it again\./.test(await p.innerText('#v-plate .empty-card'))) throw new Error('the Plate no-code card has no lost-link line under the message'); }, (p) => p.route('**/api/meals', J(401, '{"code":"bad_key"}'))],
  ['plate-no-code', seed(), async (p, h) => { await p.waitForSelector('text=code was not accepted', { timeout: 20000 }); await h.settle(); await h.next(p, { text: "This link's code was not accepted. Ask your coach to send the link again." }, 'A kept code refused');
    if (/remembers it|Lost it\?/.test(await p.textContent('#v-plate'))) throw new Error('a refused code is told to open the link once, or gets the lost-link line'); }, (p) => p.route('**/api/meals', r => r.fulfill({ status: 401, contentType: 'application/json', body: '{"code":"bad_key"}' }))],
  ['plate-blocked-kidney', seed({ p: Object.assign({}, P, { health: 'kidney' }) }), async (p, h) => { await h.settle(800); await h.next(p, { text: 'Plan your meals with your coach and doctor' }, 'Referred');
    // owner, 14 Nov: the referral card stays as it is, a heading, one paragraph and "Change my answers", with no added line
    const k = await p.evaluate(() => [...document.querySelector('#v-plate .empty-card').children].map(e => e.tagName + (e.tagName === 'BUTTON' ? ':' + e.textContent.trim() : '')).join(','));
    if (k !== 'SPAN,H2,P,BUTTON:Change my answers') throw new Error('the referral card changed (' + k + ')'); }],
  ['plate-blocked-preg', seed({ p: Object.assign({}, P, { health: 'preg' }) }), async (p, h) => { await h.settle(800); }],
  // round 20 (owner, 2 Dec, "Keep it, read from today's stored text (Recommended)"): the kidney card with today's stored typed urgent sign (np6 store.urg) carries the line
  // to get help now above its heading; yesterday's flag does not
  ['plate-blocked-kidney-urgent', seed({ p: Object.assign({}, P, { health: 'kidney', conds: ['kidney'] }), store: { day: 20261112, res: {}, shown: {}, urg: true } }), async (p, h) => { await h.settle(800);
    const t = await p.innerText('#v-plate .empty-card'); if (!/^If you feel unwell now, contact your doctor or emergency care\.\s*Plan your meals with your coach and doctor/.test(t)) throw new Error('the kidney card with today\'s stored urgent sign has no line above its heading (' + t.slice(0, 120) + ')'); }],
  ['plate-blocked-kidney-yesterday', seed({ p: Object.assign({}, P, { health: 'kidney', conds: ['kidney'] }), store: { day: 20261111, res: {}, shown: {}, urg: true } }), async (p, h) => { await h.settle(800);
    if (/If you feel unwell now/.test(await p.innerText('#v-plate'))) throw new Error('yesterday\'s stored urgent sign shows the line on today\'s kidney card'); }],
  ['builder-blocked', seed({ p: Object.assign({}, P, { health: 'kidney' }) }), async (p, h) => { await h.settle(600); await p.click('#tab-build'); await h.settle(); if (/Build the plate/.test(await p.textContent('#v-build'))) throw new Error('a referred Builder still invites building a plate'); }],
  ['rescue-blocked', seed({ p: Object.assign({}, P, { health: 'preg' }) }), async (p, h) => { await h.settle(600); await p.click('#tab-rescue'); await h.settle(); }],
  // wave 1 of the release audit (owner, 25 Dec): the question after a typed kidney condition or pregnancy (F05), the dish warnings (F03), the calorie line (F65), the weight held (F36, F11), the nut line (F13), under 18 (F07)
  ...(() => { const N = Object.assign({}, P, { health: 'none', meds: '', conds: [] }), Q = 'Is this about you?', say = async (p, t) => { await p.fill('#askin', t); await p.press('#askin', 'Enter'); await p.waitForSelector('#v-plate #refer-card', { timeout: 20000 }); };
    const has = async (p, sel, re, what) => { const t = await p.innerText(sel); if (!re.test(t)) throw new Error(what + ': ' + t.slice(0, 200)); };
    return [
      ['kp-question', seed({ p: N }), async (p, h) => { await h.plate(p); await say(p, 'I am on dialysis, what can I eat?'); await h.settle(400); await has(p, '#refer-card', /Is this about you\?\s*Yes, I have a kidney condition\s*No, it's not about me/, 'the question and its two answers'); await h.inView(p, '#refer-card-no', 'the answers to the question'); }],
      ['kp-question-both-urgent', seed({ p: N }), async (p, h) => { await h.plate(p); await say(p, 'I have a kidney problem, I am pregnant and I have chest pain'); await h.settle(400); await has(p, '#refer-card', /If you feel unwell now[\s\S]*Is this about you\?\s*Yes, I have a kidney condition\s*Yes, I'm pregnant or breastfeeding\s*No, it's not about me/, 'the line to get help now, then three answers');
        await p.click('#log-skip'); await h.settle(500); await has(p, '#v-plate', /Skipped[\s\S]*Is this about you\?|Is this about you\?[\s\S]*Skipped/, 'a meal is logged and the question stays'); }],
      ['kp-question-build', seed({ p: N }), async (p, h) => { await h.plate(p); await say(p, 'my wife is 5 months pregnant'); await p.click('#tab-build'); await h.settle(400); await has(p, '#v-build', /Is this about you\?/, 'Builder asks it too'); if (/Build the plate/.test(await p.textContent('#v-build'))) throw new Error('Builder still invites building a plate'); }],
      ['kp-question-rescue', seed({ p: N }), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'dal rice, I have a kidney problem'); await p.press('#rin', 'Enter'); await p.waitForSelector('#refer-card-r', { timeout: 20000 }); await h.settle(400); await has(p, '#v-rescue', /Is this about you\?/, 'Rescue asks it too'); }],
      ['rescue-dish-breaks', seed({ p: Object.assign({}, N, { leave: ['wheat'], health: 'bp', conds: ['bp'] }) }), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Rava upma with papad'); await p.press('#rin', 'Enter'); await p.waitForSelector('#dish-breaks', { timeout: 20000 }); await h.settle(500);
        await has(p, '#dish-breaks', /You leave out wheat\.[\s\S]*high BP/, 'both lines'); await h.inView(p, '#dish-breaks', 'what the dish breaks'); }],
      ['plate-kcal-line', seed({ p: N }), async (p, h) => { await h.plate(p); await p.fill('#askin', '600 calorie full day plan'); await p.press('#askin', 'Enter'); await p.waitForSelector('#kcal-line', { timeout: 20000 }); await h.settle(500); await has(p, '#kcal-line', /^Plates stay at your usual size, about \d[\d,]*\skcal for the day\.$/, 'the calorie line'); }],
      ['plate-lose-held', seed({ p: Object.assign({}, P, { meds: 'yes', conds: ['diabetes'], leave: ['nut'] }) }), async (p, h) => { await h.plate(p); await has(p, '#why-line', /plates hold your weight steady/, 'why the weight is held'); if (/weight loss/i.test(await p.innerText('#why-line'))) throw new Error('a client on tablets is told about weight loss'); await has(p, '#v-plate', /Some recipes add peanuts or cashews\. Make yours without them\./, 'the nut line'); }],
      ['plate-underweight', seed({ p: Object.assign({}, N, { cm: 162, kg: 38 }) }), async (p, h) => { await h.plate(p); await has(p, '#why-line', /Your weight is under the healthy range[\s\S]*show this to your coach and doctor/, 'the low weight line'); }],
      ['sheet-under-18', NEW, async (p, h) => { await h.settle(200); await BODY(p, h); await p.fill('#body-age', '16'); await p.press('#body-age', 'Tab'); await h.settle(300);
        await has(p, '#body-age-msg', /^For adults, 18 and over\.$/, 'the age line'); if (await p.getAttribute('#sheet-done', 'aria-disabled') !== 'true') throw new Error('16 is taken'); }]]; })(),
  ['builder-no-plate', seed(), async (p, h) => { await p.waitForSelector('#remake', { timeout: 20000 }); await p.click('#tab-build'); await h.settle(); }, (p, h) => h.failApi(p)],
  ['plate-no-body', seed({ p: Object.assign({}, P, { kg: 0, cm: 0, age: 0 }) }), async (p, h) => { await h.plate(p); await h.inView(p, '#not-sized', 'the line that the portions are not sized'); await h.next(p, { text: 'Add your age, height and weight' }, 'Plate without body details'); }],
  // fix-r18 (safety audit of 21a04a3, B1): a man on insulin who gave no age, height or weight (all three empty is allowed). The engine used to state his lunch
  // at 430 kcal (and a body of 30 kg) while the phone's usual size is 600 and the phone drops every plate under it, so plates the server kept were dropped
  // on the screen and he saw few or none. The engine states the phone's usual size: the plates that stay are all at least that
  ['plate-meds-no-body', seed({ p: Object.assign({}, P, { meds: 'yes', sex: 'm', age: 0, cm: 0, kg: 0 }) }), async (p, h) => { await h.plate(p); await h.settle(600);
    const r = await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('np6')), q = st.p, res = Object.values((st.store || {}).res || {}), meals = [].concat(...res.map(x => x.meals || []));
      const usual = medsUsual({ goal: q.goal, focus: q.focus, meds: q.meds, diet: q.diet, health: 'diabetes', region: 'n', leave: [], sex: q.sex, age: q.age, cm: q.cm, kg: q.kg, act: q.act }, 'lunch');
      return { usual, kcals: meals.map(m => m.kcal), shown: +document.getElementById('h-k').textContent }; });
    if (r.usual !== 600) throw new Error('the usual size of a man\'s lunch with no height or weight is ' + r.usual + ', not the day split of the energy floor (600)');
    if (r.kcals.length < 2 || r.kcals.some(k => k < r.usual) || !(r.shown >= r.usual)) throw new Error('the screen holds ' + r.kcals.length + ' plates (' + r.kcals.join(', ') + ' kcal), the one shown ' + r.shown + ' kcal; at least two plates, none under ' + r.usual + ' kcal, are expected'); }],
  // fix-r20 (owner, 22 Nov, "Ask for the missing figure"): the body step takes all three of age, height and weight, or none. With the age typed alone the step cannot be
  // finished: one line names the missing figures, the button is off; typing the other two turns it on; clearing all three leaves it on
  ['sheet-first-body-partial', NEW, async (p, h) => { await BODY(p, h);
    const on = () => p.evaluate(() => ({ line: (document.getElementById('body-need') || {}).textContent || '', hidden: (document.getElementById('body-need') || {}).hidden, off: document.getElementById('sheet-done').getAttribute('aria-disabled') === 'true' }));
    const e0 = await on(); if (e0.off || e0.line) throw new Error('with all three empty the step is held or says something: ' + JSON.stringify(e0));
    await p.fill('#body-age', '47'); await p.press('#body-age', 'Tab'); await h.settle(300); const e1 = await on();
    if (e1.line !== 'Add your height and weight too, or leave all three empty.' || !e1.off) throw new Error('with the age alone the step is not held with the line: ' + JSON.stringify(e1));
    await p.fill('#body-cm', '158'); await p.press('#body-cm', 'Tab'); await h.settle(300); const e2 = await on();
    if (e2.line !== 'Add your weight too, or leave all three empty.' || !e2.off) throw new Error('with age and height the line does not name the weight: ' + JSON.stringify(e2));
    await p.fill('#body-age', '47'); await p.fill('#body-kg', '72'); await p.press('#body-kg', 'Tab'); await h.settle(300); const e3 = await on();
    if (e3.line || e3.off) throw new Error('with all three given the step is still held: ' + JSON.stringify(e3));
    await p.fill('#body-age', ''); await p.press('#body-age', 'Tab'); await p.fill('#body-cm', ''); await p.press('#body-cm', 'Tab'); await p.fill('#body-kg', ''); await p.press('#body-kg', 'Tab'); await h.settle(300); const e4 = await on();
    if (e4.line || e4.off) throw new Error('with all three cleared the step is still held: ' + JSON.stringify(e4));
    await p.fill('#body-age', '47'); await p.press('#body-age', 'Tab'); await h.settle(300); await h.inView(p, '#body-need', 'the line that names the missing figures'); }],
  // fix-r20: a phone that finished the set-up with a partial body (the 6febc1a page and the fix-r18 page could store one) plans nothing: the body step opens with the line, and the
  // Plate tab, Builder and Rescue show the same line with a button
  ['sheet-body-stored-partial', seed({ p: Object.assign({}, P, { meds: 'no', age: 47, cm: 0, kg: 0 }) }), async (p, h) => { await p.waitForSelector('#body-need:not([hidden])', { timeout: 20000 }); await h.settle(500);
    const r = await p.evaluate(() => ({ line: document.getElementById('body-need').textContent, done: document.getElementById('sheet-done').getAttribute('aria-disabled') === 'true', sheet: !document.getElementById('sheet').hidden }));
    if (!r.sheet || r.line !== 'Add your height and weight too, or leave all three empty.' || !r.done) throw new Error('the stored partial body does not open the body step with the line: ' + JSON.stringify(r));
    await p.fill('#body-cm', '158'); await p.press('#body-cm', 'Tab'); await p.fill('#body-kg', '72'); await p.press('#body-kg', 'Tab'); await h.settle(300);
    if (await p.evaluate(() => document.getElementById('sheet-done').getAttribute('aria-disabled') === 'true' || document.getElementById('body-need').textContent !== '')) throw new Error('with the two figures typed the step is still held');
    await p.click('#sheet-done'); await h.settle(300); await h.plate(p); }],
  ['plate-body-stored-partial', seed({ p: Object.assign({}, P, { meds: 'no', age: 0, cm: 158, kg: 72 }) }), async (p, h) => { await p.waitForSelector('#body-need:not([hidden])', { timeout: 20000 }); await h.settle(400); await p.keyboard.press('Escape'); await h.settle(400);
    const r = await p.evaluate(() => ({ card: (document.querySelector('#body-card h2') || {}).textContent || '', add: (document.getElementById('add-body-missing') || {}).textContent === 'Add my age', plateCard: !!document.getElementById('plate-card'), log: !!document.querySelector('#body-card #log-other'), skip: !!document.querySelector('#body-card #log-skip') }));
    if (r.card !== 'Add your age too, or leave all three empty.' || !r.add || r.plateCard) throw new Error('the Plate tab of a stored partial body does not ask: ' + JSON.stringify(r));
    if (!r.log || !r.skip) throw new Error('the body card does not hold "I had something else" and "Skipped it" (owner, 22 Nov, "Keep log"): ' + JSON.stringify(r));
    await p.click('#tab-rescue'); await h.settle(); if (!(await p.$('#body-card'))) throw new Error('Rescue of a stored partial body does not ask'); if (await p.$('#v-rescue #body-card #log-other')) throw new Error('the Rescue tab carries the log row: it sits on the Plate tab only'); }],
  // fix-r21 (safety audit of 7935ec0, m1): "Keep log (Recommended)": a phone that holds a partial body still logs a meal. The body card carries "I had something else"; the estimate comes
  // back (the log goes with the three figures at 0), "Yes, count it" counts the meal, the toast says so, and the Plate tab then shows the logged meal above the body card
  ['plate-body-stored-partial-log', seed({ p: Object.assign({}, P, { meds: 'no', age: 47, cm: 0, kg: 0 }) }), async (p, h) => { await p.waitForSelector('#body-need:not([hidden])', { timeout: 20000 }); await p.keyboard.press('Escape'); await h.settle(400);
    await p.click('#body-card #log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await p.waitForSelector('#log-ok', { timeout: 20000 }); await h.settle(); await p.click('#log-ok'); await h.settle(250);
    const r = await p.evaluate(() => ({ toast: (document.getElementById('toast') || {}).textContent || '', logged: !!document.querySelector('#v-plate .card.logged'), body: !!document.getElementById('body-card'), ev: (JSON.parse(localStorage.getItem('np6')).ev || []).filter(e => e.type === 'other').length }));
    if (!/^Counted for /.test(r.toast.trim()) || !r.logged || !r.body || r.ev < 1) throw new Error('logging from a stored partial body does not count the meal: ' + JSON.stringify(r)); }],
  ['plate-body-stored-partial-skip', seed({ p: Object.assign({}, P, { meds: 'yes', age: 47, cm: 0, kg: 0 }) }), async (p, h) => { await p.waitForSelector('#body-need:not([hidden])', { timeout: 20000 }); await p.keyboard.press('Escape'); await h.settle(400);
    await p.click('#body-card #log-skip'); await h.settle(300);
    const r = await p.evaluate(() => ({ said: (document.getElementById('said') || {}).textContent || '', logged: !!document.querySelector('#v-plate .card.logged'), body: !!document.getElementById('body-card') }));
    if (!/a skipped meal can drop your sugar/.test(r.said) || !r.logged || !r.body) throw new Error('"Skipped it" from a stored partial body on medicines does not log it with the warning: ' + JSON.stringify(r)); }],
  // fix-r21 (Critic follow-up, F5): the three own messages (age 12, height 1.58, weight 5) each span the row, in the set-up and in My food
  ['sheet-first-body-msgs-full-row', NEW, async (p, h) => { await BODY(p, h);
    for (const [k, v] of [['age', '12'], ['cm', '1.58'], ['kg', '5']]) { await p.fill('#body-' + k, v); await p.press('#body-' + k, 'Tab'); } await h.settle(300); BODYMSGOK(await BODYMSG(p), 'My food on a new phone'); }],
  ['sheet-body-msgs-full-row', seed(), async (p, h) => { await h.plate(p); await p.click('#myfood'); await h.settle();
    for (const [k, v] of [['age', '12'], ['cm', '1.58'], ['kg', '5']]) { await p.fill('#body-' + k, v); await p.press('#body-' + k, 'Tab'); } await h.settle(300); BODYMSGOK(await BODYMSG(p), 'My food');
    await p.fill('#body-cm', '1.62'); await p.press('#body-cm', 'Tab'); await h.settle(200); BODYMSGOK([(await BODYMSG(p)).find(r => r.k === 'cm')], 'My food, height in metres'); }],
  // fix-r21 (Critic follow-up, item 2): after a log from the body card of a partial body the Plate tab does not offer "Plan snack" (nothing can be planned: no request leaves the phone). The
  // body card carries the next step; "Reopen lunch" opens the lunch body card with the log row again; the meal chips reach dinner, whose body card carries its log row
  ['plate-body-stored-partial-logged-next', seed({ p: Object.assign({}, P, { meds: 'no', age: 47, cm: 0, kg: 0 }) }), async (p, h) => { await p.waitForSelector('#body-need:not([hidden])', { timeout: 20000 }); await p.keyboard.press('Escape'); await h.settle(400);
    await p.click('#body-card #log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await p.waitForSelector('#log-ok', { timeout: 20000 }); await h.settle(); await p.click('#log-ok'); await h.settle(1800);
    const r = await p.evaluate(() => ({ logged: !!document.querySelector('#v-plate .card.logged'), next: !!document.getElementById('slot-next'), reopen: !!document.getElementById('slot-change'), add: (document.getElementById('add-body-missing') || {}).textContent, chips: document.querySelectorAll('#v-plate .meals .meal').length, row: !!document.querySelector('#body-card #log-other'), primary: [...document.querySelectorAll('#v-plate .btn.primary')].map(b => b.textContent.trim()) }));
    if (!r.logged || r.next || !r.reopen || r.add !== 'Add my height and weight' || r.chips !== 4 || r.row) throw new Error('after a log from the body card of a partial body the Plate tab offers a plan, or lacks the way on: ' + JSON.stringify(r));
    if (r.primary.length !== 1) throw new Error('more than one primary button on the logged Plate tab of a partial body: ' + JSON.stringify(r.primary));
    await p.click('#meal-dinner'); await h.settle(300); const d = await p.evaluate(() => ({ row: !!document.querySelector('#body-card #log-other'), plan: !!document.getElementById('plate-card'), busy: !!document.querySelector('#v-plate .plate.wait') }));
    if (!d.row || d.plan || d.busy) throw new Error('the dinner chip on a partial body does not show the body card with its log row and no plan: ' + JSON.stringify(d));
    await p.click('#meal-lunch'); await h.settle(300); if (!(await p.$('#v-plate .card.logged'))) throw new Error('the lunch chip does not show the logged lunch again');
    await p.click('#slot-change'); await h.settle(300); const a = await p.evaluate(() => ({ row: !!document.querySelector('#body-card #log-other'), skip: !!document.querySelector('#body-card #log-skip'), logged: !!document.querySelector('#v-plate .card.logged'), plan: !!document.getElementById('plate-card') }));
    if (!a.row || !a.skip || a.logged || a.plan) throw new Error('"Reopen lunch" on a partial body does not open the body card with its log row: ' + JSON.stringify(a)); }],
  // fix-r21 (owner, 22 Nov, "Ask to update (Recommended)"): typed insulin or sugar tablets with a set-up that says no medicine hold the request; one line and a button that opens My food at the answer
  ['plate-ask-meds-typed', seed({ p: Object.assign({}, P, { health: 'none', meds: '', conds: [] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin and glimepiride, a light dinner please'); await p.press('#askin', 'Enter'); await p.waitForSelector('#add-meds', { timeout: 20000 }); await h.settle(300);
    // owner, 23 Nov, "Hide them (Recommended)": the plates shown before the ask (h.plate waited for them) are not drawn under the hold; the hold card is on its own
    const r = await p.evaluate(() => { const v = document.getElementById('v-plate'); return { line: v.innerText, btn: !!document.getElementById('add-meds'), card: !!document.getElementById('meds-hold'),
      plate: !!v.querySelector('#plate-card, .alts, .card.why, .hero'), last: !!document.getElementById('lastplates'), before: /Showing the plates from before\.|Your plates from before are kept\./.test(v.innerText) }; });
    if (!/You mentioned insulin or sugar tablets\. Add it in My food so your plates keep the safe size\./.test(r.line) || !r.card || !r.btn) throw new Error('the hold does not say so: ' + r.line.slice(0, 200));
    if (r.plate || r.last || r.before) throw new Error('an earlier plate, "Show my last plates" or a line about plates from before shows under the hold: ' + JSON.stringify(r));
    await holdOnly(p, 'v-plate', true);
    await p.click('#add-meds'); await h.settle(500); const at = await p.evaluate(() => ({ sheet: !document.getElementById('sheet').hidden, focus: (document.activeElement || {}).id || '' }));
    if (!at.sheet || at.focus !== 'health-diabetes') throw new Error('the button does not open My food at the health question: ' + JSON.stringify(at)); }],
  // owner, 23 Nov, "Hide them (Recommended)": a dish is worked out and shown first, then the typed insulin: no dish, move, "I had this" or "Another dish" is drawn under the hold
  ['rescue-meds-typed', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle();
    await p.fill('#rin', 'Paneer butter masala'); await p.press('#rin', 'Enter'); await p.waitForSelector('.cmp', { timeout: 20000 }); await h.settle(300);
    if (!(await p.$('#rescue-had'))) throw new Error('the first dish is not shown, so the hold is not tested over it');
    await p.fill('#rin', 'Veg thali, I take insulin'); await p.press('#rin', 'Enter'); await p.waitForSelector('#add-meds', { timeout: 20000 }); await h.settle(300);
    const r = await p.evaluate(() => { const v = document.getElementById('v-rescue'); return { line: v.innerText, dish: !!v.querySelector('.inst, .cmp, .moves, #rescue-had, #rescue-again, .move'), had: /I had this/.test(v.innerText) }; });
    if (!/You mentioned insulin or sugar tablets\. Add it in My food so your plates keep the safe size\./.test(r.line)) throw new Error('the hold does not say so: ' + r.line.slice(0, 200));
    if (r.dish || r.had) throw new Error('an earlier dish, a move or "I had this" shows under the hold: ' + JSON.stringify(r).slice(0, 300));
    await holdOnly(p, 'v-rescue', false);
    await p.click('#add-meds'); await h.settle(500); const at = await p.evaluate(() => ({ sheet: !document.getElementById('sheet').hidden, focus: (document.activeElement || {}).id || '' }));
    if (!at.sheet || at.focus !== 'meds-yes') throw new Error('the button does not open My food at the medicine question: ' + JSON.stringify(at)); }],
  // owner, 23 Nov, "Hide them (Recommended)": the hold card on its own, as the client sees it (Plate after its plates were shown, Rescue after a dish was shown)
  ['plate-meds-hold', seed({ p: Object.assign({}, P, { health: 'none', meds: '', conds: [] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin, a light lunch please'); await p.press('#askin', 'Enter'); await p.waitForSelector('#meds-hold', { timeout: 20000 }); await h.settle(300);
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200);
    if (await p.$('#v-plate #plate-card, #v-plate .alts, #lastplates')) throw new Error('an earlier plate shows under the hold'); await holdOnly(p, 'v-plate', true); }],
  ['rescue-meds-hold', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle();
    await p.fill('#rin', 'Paneer butter masala'); await p.press('#rin', 'Enter'); await p.waitForSelector('#rescue-had', { timeout: 20000 }); await h.settle(300);
    await p.fill('#rin', 'Paneer butter masala, I take insulin'); await p.press('#rin', 'Enter'); await p.waitForSelector('#add-meds', { timeout: 20000 }); await h.settle(300);
    if (await p.$('#v-rescue .inst, #v-rescue .moves, #rescue-had, #rescue-again')) throw new Error('an earlier dish shows under the hold'); await holdOnly(p, 'v-rescue', false); }],
  // "All tabs (Recommended)": a dish shown on Rescue, then a hold raised on Plate; Rescue and Builder show the hold, not the dish
  ['plate-hold-then-rescue', seed({ p: Object.assign({}, P, { health: 'none', meds: '', conds: [] }) }), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle();
    await p.fill('#rin', 'Paneer butter masala'); await p.press('#rin', 'Enter'); await p.waitForSelector('#rescue-had', { timeout: 20000 }); await h.settle(300);
    await p.click('#tab-plate'); await h.settle(); await p.fill('#askin', 'I take insulin, a light lunch please'); await p.press('#askin', 'Enter'); await p.waitForSelector('#v-plate #meds-hold', { timeout: 20000 }); await h.settle(300);
    await holdOnly(p, 'v-plate', true); await p.click('#tab-build'); await h.settle(); await holdOnly(p, 'v-build', false);
    await p.click('#tab-rescue'); await h.settle(); await holdOnly(p, 'v-rescue', false); }],
  // owner, 23 Nov, "Until updated (Recommended)": the hold is stored on the phone; after a reload every tab shows the card and the page plans nothing by itself
  ['meds-hold-reload', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin, what lunch?'); await p.press('#askin', 'Enter');
    await p.waitForSelector('#v-plate #meds-hold', { timeout: 20000 }); await h.settle(300); let asked = 0; p.on('request', r => { if (/\/api\/(meals|rescue|tune|log)$/.test(new URL(r.url()).pathname)) asked++; });   // every endpoint (round 9)
    await p.reload({ waitUntil: 'domcontentloaded' }); await h.settle(1500); await p.waitForSelector('#v-plate #meds-hold', { timeout: 10000 }); await holdOnly(p, 'v-plate', true);
    await p.click('#tab-build'); await h.settle(); await holdOnly(p, 'v-build', false);
    if (await p.evaluate(() => /Build the plate/.test(document.getElementById('v-build').innerText))) throw new Error('the Builder shows "Build the plate" above the hold card (Critic round 44, c6)');
    await p.click('#tab-rescue'); await h.settle(); await holdOnly(p, 'v-rescue', false); await p.click('#tab-plate'); await h.settle(800);
    if (asked) throw new Error('after a reload under the hold the page sent ' + asked + ' request(s) by itself (plates, Rescue, swaps or log)'); }],
  // safety audit of 3ee7b41, B1 (S7): under the stored hold a typed referral is drawn above the hold card, on Plate and on Rescue, with the line to get help now; the hold stays
  ['meds-hold-referral', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin, what lunch?'); await p.press('#askin', 'Enter');
    await p.waitForSelector('#v-plate #meds-hold', { timeout: 20000 }); await p.fill('#askin', 'chest pain since lunch, dal rice'); await p.press('#askin', 'Enter'); await p.waitForSelector('#v-plate #refer-card', { timeout: 20000 }); await h.settle(300);
    const order = async (view, ref, hold) => p.evaluate(([v, r, hd]) => { const a = document.querySelector('#' + v + ' ' + r), b = document.querySelector('#' + v + ' ' + hd); return { a: !!a, b: !!b, above: !!a && !!b && a.getBoundingClientRect().top < b.getBoundingClientRect().top, urgent: !!a && /If you feel unwell now, contact your doctor or emergency care\./.test(a.innerText), stored: localStorage.getItem('np6meds') !== null }; }, [view, ref, hold]);
    let r = await order('v-plate', '#refer-card', '#meds-hold'); if (!r.above || !r.urgent || !r.stored) throw new Error('Plate: the referral is not drawn above the hold card with the line to get help now, or the hold ended: ' + JSON.stringify(r));
    if (await p.$('#v-plate #refer-card #back')) throw new Error('Plate: "Back to my plates" is drawn on the referral card under the hold, where there are no plates (Critic round 44, F1)');
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Gurda fry'); await p.press('#rin', 'Enter'); await p.waitForSelector('#v-rescue #refer-card-r', { timeout: 20000 }); await h.settle(300);
    r = await order('v-rescue', '#refer-card-r', '#meds-hold, #v-rescue #meds-hold-note'); if (!r.above || !r.urgent || !r.stored) throw new Error('Rescue: the referral is not drawn above the hold note, or the hold ended: ' + JSON.stringify(r));
    await p.click('#tab-plate'); await h.settle(300); }],
  // owner, 23 Nov, O2 "One ask only (Recommended)": under the stored hold a typed ask with no medicine name is answered once, its plate drawn under the hold card; the hold stays
  ['meds-hold-one-ask', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin, what lunch?'); await p.press('#askin', 'Enter');
    await p.waitForSelector('#v-plate #meds-hold', { timeout: 20000 }); await p.fill('#askin', 'something light with dal'); await p.press('#askin', 'Enter'); await p.waitForSelector('#v-plate #plate-card:not(.wait)', { timeout: 20000 }); await h.settle(500);
    const r = await p.evaluate(() => { const c = document.querySelector('#v-plate #meds-hold'), pl = document.querySelector('#v-plate #plate-card'), t = document.getElementById('v-plate').innerText;
      return { card: !!c, plate: !!pl, above: !!c && !!pl && c.getBoundingClientRect().top < pl.getBoundingClientRect().top, stored: localStorage.getItem('np6meds') !== null, three: !!document.querySelector('#v-plate #directive, #v-plate .prompts') || /:\s*about \d+\s*kcal/.test(t),
        tune: !!document.querySelector('#v-plate .tune, #v-plate #alc-off, #v-plate #tune-retry, #v-plate #adjust, #v-plate [id^="alc-"]') || /One-tap changes/.test(t),   // "Hide them (Recommended)", owner 24 Nov: no one-tap row under the hold
        back: !!document.querySelector('#v-plate #back'), mix: !!document.querySelector('#v-plate #try'),   // Critic round 44, F1 and c1
        figure: /should carry about/.test(t) }; });   // owner, 24 Nov, "Hide it (Recommended)": the why line leaves out the meal's figure
    if (!r.card || !r.plate || !r.above || !r.stored || r.three || r.tune || r.back || r.mix || r.figure) throw new Error('the one ask is not drawn under the hold card with the hold stored, the three hidden, no one-tap row, no "Back to my plates", no "Change the mix" and no meal figure: ' + JSON.stringify(r));
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); }],
  // round 9 (safety audit of a109dd1, O2, under "Warn them"): "Skipped it" under the stored hold: the hold card, then the skipped meal's card with the low-sugar warning; the same words in the spoken line
  ['meds-hold-skipped', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin, what lunch?'); await p.press('#askin', 'Enter');
    await p.waitForSelector('#v-plate #meds-hold', { timeout: 20000 }); await p.click('#log-skip'); await h.settle(600);
    const r = await p.evaluate(() => { const c = document.querySelector('#v-plate #meds-hold'), l = document.querySelector('#v-plate .card.logged'), w = /a skipped meal can drop your sugar/;
      return { card: !!c, logged: !!l, below: !!c && !!l && c.getBoundingClientRect().top < l.getBoundingClientRect().top, warn: !!l && w.test(l.innerText), said: w.test(document.getElementById('said').textContent), plate: !!document.querySelector('#v-plate #plate-card'),
        primary: [...document.querySelectorAll('#v-plate .btn.primary')].filter(b => b.offsetParent !== null).length }; });   // Critic round 44, c2: one primary button on the screen
    if (!r.card || !r.logged || !r.below || !r.warn || !r.said || r.plate || r.primary !== 1) throw new Error('Skipped it under the hold does not show the warning under the hold card: ' + JSON.stringify(r));
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); }],
  // round 10 (owner, 24 Nov, "Block them (Recommended)"): under the stored hold the one typed dish on Rescue draws no move that takes it under the usual size
  ['rescue-meds-hold-one-ask', seed({ p: Object.assign({}, P, { health: 'none', meds: '', conds: [] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin, what lunch?'); await p.press('#askin', 'Enter');
    await p.waitForSelector('#v-plate #meds-hold', { timeout: 20000 }); await p.click('#tab-rescue'); await h.settle(300); await p.fill('#rin', 'Chole bhature, full plate'); await p.press('#rin', 'Enter');
    await p.waitForSelector('#v-rescue #meds-hold-note', { timeout: 20000 }); await h.settle(1500);
    const r = await p.evaluate(() => ({ note: !!document.querySelector('#v-rescue #meds-hold-note'), moves: [...document.querySelectorAll('#v-rescue [id^="move-"]')].map(e => e.innerText) }));
    if (!r.note || r.moves.some(t => /leave the rest/i.test(t))) throw new Error('the one typed dish under the hold offers a move under the usual size: ' + JSON.stringify(r));
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); }],
  // round 10 (safety audit of f6a1c0c, m4): a My food save the phone cannot store says so (owner, 25 Nov: "Approve (Recommended)" and "Use it for now (Recommended)")
  ['sheet-not-saved', seed(), async (p, h) => { await h.plate(p); await p.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'np6') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await p.click('#myfood'); await h.settle(300); await p.click('#leave-nut'); await h.settle(200); await p.click('#sheet-done'); await h.settle(600);
    const r = await p.evaluate(() => ({ sheet: !document.getElementById('sheet').hidden, line: (document.querySelector('#v-plate #not-saved') || { innerText: '' }).innerText.trim(), toast: !document.getElementById('toast').hidden ? document.getElementById('toasttxt').textContent : '' }));
    // owner, 25 Nov, "Use it for now (Recommended)": My food closes, its answers are used for this page, and the line stays on the screen until a save succeeds
    if (r.sheet || r.line !== 'Not saved. This phone could not store that change.') throw new Error('a save the phone could not store does not close My food with the not-saved line on the page: ' + JSON.stringify(r));
    NOTSAVEDOK(p, await NOTSAVED(p), 'My food Done the phone could not store'); }],
  // round 12 (safety audit of 66704b7, B1; owner, 30 Nov: "Use it for now (Recommended)" for a log the phone could not store): a "Skipped it" the phone cannot store, on medicines yes.
  // The skipped card keeps the low-sugar warning, the not-saved line is at the top of the page, and the spoken line says the warning, then the not-saved sentence
  ['plate-skip-not-saved', seed({ p: Object.assign({}, P, { meds: 'yes' }) }), async (p, h) => { await h.plate(p); await p.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'np6') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await p.click('#log-skip'); await h.settle(900);
    const r = await p.evaluate(() => ({ line: (document.querySelector('#v-plate #not-saved') || { innerText: '' }).innerText.trim(), card: (document.querySelector('#v-plate .logged .note') || {}).textContent || '', said: document.getElementById('said').textContent }));
    const warn = /a skipped meal can drop your sugar/;
    if (r.line !== 'Not saved. This phone could not store that change.' || !warn.test(r.card) || !warn.test(r.said) || !/Not saved\./.test(r.said)) throw new Error('a "Skipped it" the phone could not store does not show the line with the warning on the card and in the spoken line: ' + JSON.stringify(r));
    // round 13 (Critic round 45, F1): the line is the one notice and it is in view; the spoken line says the warning first, then the not-saved sentence
    const n = await NOTSAVED(p); NOTSAVEDOK(p, n, 'a "Skipped it" the phone could not store'); if (n.said.indexOf('a skipped meal can drop your sugar') > n.said.indexOf(SAVEFAIL)) throw new Error('the spoken line does not say the warning first: ' + n.said);
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); }],
  // round 13 (Critic round 45, c2; the auditor's c2): only the first of the skip's two writes fails (the clear), and the skip's own write lands with it. The skip is
  // stored, so nothing says "Not saved": no line, no toast, and the spoken line is the warning alone. The failure is armed in the same step as the tap, so no
  // write the page makes by itself in between uses it up
  ['plate-skip-first-write-fails', seed({ p: Object.assign({}, P, { meds: 'yes' }) }), async (p, h) => { await h.plate(p);
    await p.evaluate(() => { const o = Storage.prototype.setItem; let n = 0; Storage.prototype.setItem = function (k, v) { if (k === 'np6' && ++n === 1) throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; document.getElementById('log-skip').click(); });
    await h.settle(900);
    const r = await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('np6')), t = document.getElementById('toast');
      return { stored: (st.ev || []).filter(e => e.type === 'skipped' && e.meal === 'lunch').length, line: !!document.getElementById('not-saved'), page: /Not saved/.test(document.getElementById('app').innerText),
        toast: t && !t.hidden ? document.getElementById('toasttxt').textContent : '', said: document.getElementById('said').textContent, card: (document.querySelector('#v-plate .logged .note') || {}).textContent || '' }; });
    if (r.stored !== 1 || r.line || r.page || /Not saved/.test(r.toast) || /Not saved/.test(r.said) || !/a skipped meal can drop your sugar/.test(r.said) || !/a skipped meal can drop your sugar/.test(r.card))
      throw new Error('a "Skipped it" whose first write failed and whose last write stored it still says "Not saved", or lost the warning: ' + JSON.stringify(r));
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); }],
  // round 14 (safety audit of b54d20e, B1; owner, 30 Nov: the notice is read from the store): 12 asks typed and answered, then a typed urgent ask while the phone's
  // storage is full, with the limit between the ask's write and the smaller write that keeps the referral (the oldest answer is let go). The ask and the referral
  // are stored, so nothing says "Not saved": no line, no toast, nothing in the spoken line. A toast over the line to get help now is a toast-covers finding
  ['plate-ask-referral-full', seed({ p: Object.assign({}, P, { health: 'none', meds: '', conds: [] }) }), async (p, h) => { await h.plate(p);
    for (const a of REFASKS) { await p.fill('#askin', a); await p.press('#askin', 'Enter');
      await p.waitForFunction((t) => Object.keys((JSON.parse(localStorage.getItem('np6')).store || {}).res || {}).some(k => k.endsWith('|' + t)), a.toLowerCase(), { timeout: 20000 }); await h.settle(300); }
    await p.evaluate(() => { const cap = localStorage.getItem('np6').length + 40, o = Storage.prototype.setItem; window.__sz = [];
      Storage.prototype.setItem = function (k, v) { if (k === 'np6') { window.__sz.push([v.length, v.length > cap]); if (v.length > cap) throw new DOMException('full', 'QuotaExceededError'); } return o.call(this, k, v); }; });
    await p.fill('#askin', 'feeling shaky and sweaty, chakkar aa raha hai'); await p.press('#askin', 'Enter'); await p.waitForSelector('#v-plate .empty-card #back', { timeout: 20000 }); await h.settle(900);
    const r = await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('np6')), t = document.getElementById('toast');
      return { sizes: window.__sz, asked: (st.ev || []).filter(e => e.type === 'asked').length, line: !!document.getElementById('not-saved'), page: /Not saved/.test(document.getElementById('app').innerText),
        toast: t && !t.hidden ? document.getElementById('toasttxt').textContent : '', said: document.getElementById('said').textContent, urgent: /contact your doctor or emergency care/.test(document.getElementById('v-plate').innerText) }; });
    // round 20: an urgent ask also writes today's flag (store.urg) in its own tap, so a write may sit between the ask's write and the later one that lands
    if (!(r.sizes.length >= 2 && r.sizes[0][1] && r.sizes.slice(1).some(x => !x[1]))) throw new Error('the limit does not sit between the ask\'s write and a later write: ' + JSON.stringify(r.sizes));
    if (r.asked !== 13 || !r.urgent) throw new Error('the typed urgent ask is not stored with the line to get help now: ' + JSON.stringify(r));
    if (r.line || r.page || /Not saved/.test(r.toast) || /Not saved/.test(r.said)) (p.__late = p.__late || []).push({ rule: 'notice-twice', el: '#said', detail: 'a typed referral ask the phone stored by its later write still says "Not saved": ' + JSON.stringify(r) });
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); }],
  // round 14 (safety audit of b54d20e, m6; owner, 30 Nov: "Line at the top, no toast"): on Rescue a typed insulin dish raises the hold while no
  // write can be stored. The plates put away are not stored, so the not-saved line is at the top of the tab, in view, with no toast over the hold card
  ['rescue-meds-hold-not-saved', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle();
    await p.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'np6') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await p.fill('#rin', 'Rava dosa, I am on insulin'); await p.press('#rin', 'Enter'); await p.waitForSelector('#v-rescue #add-meds', { timeout: 20000 }); await h.settle(900);
    NOTSAVEDOK(p, await NOTSAVED(p), 'the plates put away when the hold comes up on Rescue, not stored'); }],
  // round 14 (owner, 30 Nov: "Line at the top, no toast"): a Your day goal tap the phone cannot store shows the not-saved line at the top, in view
  // (the page does not scroll down to Plan my plates over it), with no toast
  ['plate-goal-not-saved', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-goal'); await h.settle(300);
    await p.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'np6') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await p.click('#goal-hold'); await h.settle(900);
    NOTSAVEDOK(p, await NOTSAVED(p), 'a Your day goal tap the phone could not store'); }],
  // owner, 23 Nov, "Hide all three (Recommended)": under the hold card no meal figure (the day note, the appetite slider), no example asks, no common-dish chips
  ['meds-hold-hidden', seed({ p: Object.assign({}, P, { health: 'none', meds: '', conds: [] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take metformin, a light lunch'); await p.press('#askin', 'Enter');
    await p.waitForSelector('#v-plate #meds-hold', { timeout: 20000 }); await h.settle(300); await holdOnly(p, 'v-plate', true); await p.click('#dial-appetite'); await h.settle(300);
    const sv = await p.evaluate(() => { const e = document.querySelector('.slide-v'); return e ? e.textContent : ''; }); if (/kcal/.test(sv)) throw new Error('the appetite slider shows a meal figure under the hold: ' + sv);
    await p.click('#dial-appetite'); await h.settle(200); await p.click('#tab-rescue'); await h.settle(); await holdOnly(p, 'v-rescue', false); }],
  // and the reverse: plates shown on Plate, then a hold raised on Rescue; Plate shows the hold, not the plates, with the log row
  ['rescue-hold-then-plate', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no', conds: ['diabetes'] }) }), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle();
    await p.fill('#rin', 'Paneer butter masala, I take insulin'); await p.press('#rin', 'Enter'); await p.waitForSelector('#v-rescue #add-meds', { timeout: 20000 }); await h.settle(300); await holdOnly(p, 'v-rescue', false);
    await p.click('#tab-plate'); await h.settle(); await holdOnly(p, 'v-plate', true); await p.click('#tab-build'); await h.settle(); await holdOnly(p, 'v-build', false); await p.click('#tab-plate'); await h.settle(); }],
  // fix-r21 (Critic r21 F1 and F4): the set-up button and its line read one live answer. Age and height typed, a tile tapped while the body is partial (which redraws the step), then the
  // weight typed WITHOUT leaving the box: the line clears and the button is on as the digits go in, and one tap shows the plate
  ['sheet-first-tile-then-weight', NEW, async (p, h) => { await BODY(p, h);
    await p.fill('#body-age', '47'); await p.press('#body-age', 'Tab'); await p.fill('#body-cm', '158'); await p.press('#body-cm', 'Tab'); await h.settle(200); await p.click('#sex-f'); await h.settle(300);
    await p.click('#body-kg'); await p.keyboard.type('72'); await h.settle(200);
    const e = await p.evaluate(() => ({ line: document.getElementById('body-need').textContent, off: document.getElementById('sheet-done').getAttribute('aria-disabled') === 'true', focus: document.activeElement.id }));
    if (e.focus !== 'body-kg' || e.line || e.off) throw new Error('while the weight is being typed the line or the button lags: ' + JSON.stringify(e));
    await p.click('#sheet-done'); await h.plate(p); }],
  // fix-r21 (Critic r21 F1, the dead button itself): the same path with the weight typed and the box left. On 738244e the line clears and the button looks on, and the tap does nothing
  ['sheet-first-tile-then-weight-tap', NEW, async (p, h) => { await BODY(p, h);
    await p.fill('#body-age', '47'); await p.press('#body-age', 'Tab'); await p.fill('#body-cm', '158'); await p.press('#body-cm', 'Tab'); await h.settle(200); await p.click('#sex-m'); await h.settle(300);
    await p.fill('#body-kg', '72'); await p.press('#body-kg', 'Tab'); await h.settle(300);
    if (await p.getAttribute('#sheet-done', 'aria-disabled') === 'true') throw new Error('with all three figures given the button is still off');
    await p.click('#sheet-done'); await h.plate(p); }],
  // fix-r21 (Critic r21 F5): a figure out of range shows its own line only; the missing-figure line leaves it out
  ['sheet-first-body-badfigure', NEW, async (p, h) => { await BODY(p, h);
    await p.fill('#body-age', '47'); await p.press('#body-age', 'Tab'); await p.fill('#body-cm', '1.58'); await p.press('#body-cm', 'Tab'); await p.fill('#body-kg', '72'); await p.press('#body-kg', 'Tab'); await h.settle(300);
    const r = await p.evaluate(() => ({ field: (document.getElementById('body-cm-msg') || {}).textContent || '', need: document.getElementById('body-need').textContent, hidden: document.getElementById('body-need').hidden, off: document.getElementById('sheet-done').getAttribute('aria-disabled') === 'true' }));
    if (!/Type your height in cm/.test(r.field) || r.need || !r.hidden || !r.off) throw new Error('one bad figure does not show one line and hold the step: ' + JSON.stringify(r));
    await p.fill('#body-cm', ''); await p.press('#body-cm', 'Tab'); await p.fill('#body-age', '16'); await p.press('#body-age', 'Tab'); await p.fill('#body-cm', '158'); await p.press('#body-cm', 'Tab'); await h.settle(300);
    const r2 = await p.evaluate(() => ({ field: (document.getElementById('body-age-msg') || {}).textContent || '', need: document.getElementById('body-need').textContent }));
    if (!/^For adults, 18 and over\.$/.test(r2.field.trim()) || r2.need) throw new Error('an age of 16 shows two lines: ' + JSON.stringify(r2)); }],
  // fix-r21 (Critic r21 F3): My food closed any way but Done (a tap outside, Escape) never saves a partial body: the three figures go back as stored when it opened, the other answers stay,
  // the first tap closes it, and the plates are still there
  ['sheet-close-keeps-body', seed(), async (p, h) => { await h.plate(p); const stored = () => p.evaluate(() => { const q = JSON.parse(localStorage.getItem('np6')).p; return [q.age, q.cm, q.kg].join(','); }); const s0 = await stored();
    await p.click('#myfood'); await h.settle(); await p.click('#leave-nut'); await p.fill('#body-kg', ''); await p.mouse.click(180, 12); await h.settle(600);
    const r = await p.evaluate(() => ({ sheet: !document.getElementById('sheet').hidden, plate: !!document.getElementById('plate-card'), card: !!document.getElementById('body-card'), nut: JSON.parse(localStorage.getItem('np6')).p.leave.indexOf('nut') >= 0 }));
    if (r.sheet || r.card || !r.nut) throw new Error('a tap outside with a cleared weight does not close My food once, keep the other answers and the plates: ' + JSON.stringify(r)); await h.plate(p);
    const s1 = await stored(); if (s1 !== s0) throw new Error('the closed sheet saved a partial body: ' + s0 + ' became ' + s1);
    await p.click('#myfood'); await h.settle(); await p.fill('#body-cm', ''); await p.keyboard.press('Escape'); await h.settle(600);
    const r2 = await p.evaluate(() => ({ sheet: !document.getElementById('sheet').hidden, card: !!document.getElementById('body-card') })); if (r2.sheet || r2.card) throw new Error('Escape with a cleared height does not close My food once and keep the plates: ' + JSON.stringify(r2));
    if (await stored() !== s0) throw new Error('Escape saved a partial body'); }],
  // fix-r21 (D12 with F3): the typed-medicine hold opens My food; the client adds insulin there and closes it by tapping outside: the answer is kept and the hold clears
  ['plate-ask-meds-typed-close', seed({ p: Object.assign({}, P, { health: 'none', meds: '', conds: [] }) }), async (p, h) => { await h.plate(p); await p.fill('#askin', 'I take insulin and glimepiride, a light dinner please'); await p.press('#askin', 'Enter'); await p.waitForSelector('#add-meds', { timeout: 20000 });
    await p.click('#add-meds'); await h.settle(500); await p.click('#health-diabetes'); await h.settle(200); await p.click('#meds-yes'); await h.settle(200); await p.mouse.click(180, 12); await h.settle(600);
    await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await h.settle(400);
    const r = await p.evaluate(() => { const q = JSON.parse(localStorage.getItem('np6')).p; return { hold: !!document.getElementById('add-meds'), sheet: !document.getElementById('sheet').hidden, meds: q.meds, health: q.health, plate: !!document.getElementById('plate-card') }; });
    if (r.hold || r.sheet || r.meds !== 'yes' || r.health !== 'diabetes' || !r.plate) throw new Error('after adding insulin and tapping outside the hold stays or the answer is lost: ' + JSON.stringify(r)); }],
  // fix-r21 (Critic r21 F8): a tap on the switched-off Done takes the person to the reason
  ['sheet-done-held-focus', seed({ p: Object.assign({}, P, { meds: 'no', age: 47, cm: 0, kg: 0 }) }), async (p, h) => { await p.waitForSelector('#body-need:not([hidden])', { timeout: 20000 }); await h.settle(500); await p.click('#sheet-done', { force: true }); await h.settle(400);
    const r = await p.evaluate(() => ({ focus: document.activeElement.id, sheet: !document.getElementById('sheet').hidden }));
    if (r.focus !== 'body-need' || !r.sheet) throw new Error('a tap on the held Done does not focus the reason: ' + JSON.stringify(r)); }],
  // fix-r21 (Critic r21 F2): the log sheet opened from the body card of a stored partial body, with the estimate on screen
  ['sheet-log-body-partial', seed({ p: Object.assign({}, P, { meds: 'no', age: 47, cm: 0, kg: 0 }) }), async (p, h) => { await p.waitForSelector('#body-need:not([hidden])', { timeout: 20000 }); await p.keyboard.press('Escape'); await h.settle(400);
    await p.click('#body-card #log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await p.waitForSelector('#log-ok', { timeout: 20000 }); await h.settle(); }],
  // fix-r18 (safety audit of 21a04a3, m5): unticking the last condition in My food left the health answer unset, and every request then answered
  // bad_request ("Next Plate couldn't read that"). No condition ticked is "None of these"; the plates come back
  ['sheet-health-untick-last', seed({ p: Object.assign({}, P, { health: 'diabetes', meds: 'no' }) }), async (p, h) => { await h.plate(p); await p.click('#myfood'); await h.settle(); await p.click('#health-diabetes'); await h.settle(300);
    const on = await p.evaluate(() => ({ none: document.querySelector('#health-none').getAttribute('aria-checked'), diab: document.querySelector('#health-diabetes').getAttribute('aria-checked') }));
    if (on.none !== 'true' || on.diab === 'true') throw new Error('with the last condition unticked, "None of these" is ' + on.none + ' and Diabetes ' + on.diab);
    await p.click('#sheet-done'); await h.settle(300); await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await h.settle(600);
    const t = await p.evaluate(() => ({ text: document.getElementById('v-plate').innerText, plates: Object.values((JSON.parse(localStorage.getItem('np6')).store || {}).res || {}).reduce((n, r) => n + (r.meals || []).length, 0), health: JSON.parse(localStorage.getItem('np6')).p.health }));
    if (/couldn.t read that/.test(t.text) || t.plates < 1) throw new Error('after unticking the last condition the request is not read: ' + t.plates + ' plates, "' + t.text.replace(/\s+/g, ' ').slice(0, 120) + '"'); }],
  ['sheet-my-food', seed(), async (p, h) => { await h.plate(p); await p.click('#myfood'); await h.settle(); }],
  ['sheet-data-confirm', seed(), async (p, h) => { await h.plate(p); await p.click('#myfood'); await h.settle(); await p.click('#wipe'); await h.settle(); await h.inView(p, '#wipe-q', 'the remove-data question'); }],
  ['sheet-how-numbers', seed(), async (p, h) => { await h.plate(p); await p.click('#how'); await h.settle(); await h.next(p, { has: ['#day-head'], text: 'ask your coach' }, 'How the numbers are worked out'); }],
  ['sheet-log-ask', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd and pickle'); await h.settle(200); }],
  ['sheet-log-estimate', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await p.waitForSelector('#log-ok', { timeout: 20000 }); await h.settle(); }],
  ['plate-ask-limit', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', r => r.fulfill({ status: 429, contentType: 'application/json', body: '{"code":"limit_day"}' })); await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await h.settle(900); await h.next(p, { hasNot: ['#remake', '#ask-retry'], value: [['#askin', 'Something light with paneer']], text: 'They open again at' }, 'Ask at the daily limit with plates on screen'); await h.next(p, { has: ['#ask-lock'], hasNot: ['#prompt-0'] }, 'Asks at the daily limit'); }, () => {}],
  ['plate-ask-busy', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', r => r.fulfill({ status: 503, contentType: 'application/json', body: '{"code":"busy"}' })); await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await h.settle(900); await h.next(p, { has: ['#ask-retry'], value: [['#askin', 'Something light with paneer']], text: 'busy just now' }, 'Ask that failed with plates on screen'); await h.next(p, { text: 'Your ask \u201CSomething light with paneer\u201D didn\'t go through' }, 'Ask that failed names the ask'); await h.inView(p, '#ask-retry', 'Try again after a failed ask'); }, () => {}],
  ['plate-asked', seed(), async (p, h) => { await h.plate(p); await p.fill('#askin', 'Only eggs, spinach and bread at home'); await p.press('#askin', 'Enter'); await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await h.settle(900); }],
  ['toast', seed(), async (p, h) => { await h.plate(p); await p.click('#have'); await h.settle(250); }],
  ['builder', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-build'); await h.settle(); await planBtn(p, false); }],
  // Codex re-audit B2: a share saved out of the engine's bounds by an older build is dropped at load; the steppers start from the preset and work,
  // and a tap past a bound is refused with a note
  ['builder-saved-out-of-bounds', seed({ c: { mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', ratio: { protein: 20, greens: 11, carbs: 24, fats: 45 } } }), async (p, h) => { await h.plate(p); await p.click('#tab-build'); await h.settle();
    const out = () => p.evaluate(() => ['protein', 'greens', 'carbs', 'fats'].map(k => { const b = document.getElementById('st-' + k + '-p'); return b ? b.parentElement.querySelector('output').textContent : ''; }).join(' '));
    const o0 = await out(); if (/45%/.test(o0)) throw new Error('a saved fats share of 45 % is still used (' + o0 + ')');
    for (let i = 0; i < 8; i++) { await p.click('#st-fats-p'); await h.settle(120); }
    const o1 = await out(), nums = o1.match(/\d+/g).map(Number); if (nums.some(v => v < 5) || nums[3] > 40 || nums.reduce((x, y) => x + y, 0) !== 100) throw new Error('the shares left their bounds (' + o1 + ')');
    // Critic round 38, finding 9: the refusal says the bound, under the steppers, and covers no row (it was a toast over the row just tapped)
    const nb = await p.evaluate(() => { const n = document.getElementById('ratio-bound'), t = document.getElementById('toast'), row = document.getElementById('st-fats-p').getBoundingClientRect();
      const tr = t && !t.hidden ? t.getBoundingClientRect() : null; return { text: n ? n.textContent : '', below: n ? n.getBoundingClientRect().top >= row.bottom : false, covers: !!tr && tr.bottom > row.top && tr.top < row.bottom }; });
    if (!/can't go higher/.test(nb.text) || !/between 5% and 40% of the plate/.test(nb.text) || /each part/.test(nb.text) || !nb.below || nb.covers) throw new Error('a tap past the fats bound was not refused with the fats bound under the steppers, or a note covers the row (' + JSON.stringify(nb) + ')');
    // Critic round 39, finding 5: with the + button where a thumb leaves it (mid-screen), the note can be seen: inside the viewport, not under
    // the sticky "Plan ... with this plate" button or the tab bar; a preset tap clears it, and so does planning and coming back
    await p.$eval('#st-fats-p', b => b.scrollIntoView({ block: 'center' })); await h.settle(150); await p.click('#st-fats-p'); await h.settle(200);
    const sv = await p.evaluate(() => { const n = document.getElementById('ratio-bound'), mk = document.getElementById('make-ratio'), tb = document.getElementById('tabs'); if (!n) return { seen: false, why: 'no note' };
      const r = n.getBoundingClientRect(), m = mk && getComputedStyle(mk).position === 'sticky' ? mk.getBoundingClientRect() : null, t = tb ? tb.getBoundingClientRect() : null;
      const floor = Math.min(innerHeight, m && m.top < innerHeight ? m.top : innerHeight, t && t.top > 0 ? t.top : innerHeight); return { seen: r.top >= 0 && r.bottom <= floor + 0.5, top: Math.round(r.top), bottom: Math.round(r.bottom), floor: Math.round(floor) }; });
    if (!sv.seen) throw new Error('the bound note cannot be seen after the tap (' + JSON.stringify(sv) + ')');
    await p.click('#preset-balanced'); await h.settle(250); if (await p.$('#ratio-bound')) throw new Error('the bound note stays after a preset is chosen');
    for (let i = 0; i < 8; i++) { await p.click('#st-fats-p'); await h.settle(100); } if (!(await p.$('#ratio-bound'))) throw new Error('no bound note after taps past the fats bound');
    await p.click('#make-ratio'); await h.settle(800); await p.click('#tab-build'); await h.settle(400); if (await p.$('#ratio-bound')) throw new Error('the bound note stays after planning and coming back');
    // Critic round 40, finding 2: for every row, with the row at 60 % of the screen height when the refused tap is made, the note says that
    // row's bound and is seen whole: under the masthead, above the held "Plan ... with this plate" button, the tab bar and the screen's edge
    const NAME = { protein: 'Protein', greens: 'Vegetables and greens', carbs: 'Grains', fats: 'Fats and seeds' };
    for (const [k, dir] of [['protein', 'p'], ['greens', 'p'], ['carbs', 'p'], ['fats', 'p'], ['carbs', 'm'], ['protein', 'm'], ['greens', 'm'], ['fats', 'm']]) {
      await p.click('#preset-balanced'); await h.settle(150); let seen = null;
      for (let i = 0; i < 16 && !seen; i++) {
        await p.evaluate((id) => { const s = document.getElementById('scroll'), b = document.getElementById(id).getBoundingClientRect(); s.scrollTop += b.top + b.height / 2 - innerHeight * 0.6; }, `st-${k}-${dir}`); await h.settle(60);
        const y = await p.$eval(`#st-${k}-${dir}`, (b) => { const r = b.getBoundingClientRect(); return Math.round((r.top + r.height / 2) / innerHeight * 100); });
        await p.click(`#st-${k}-${dir}`); await h.settle(150);
        seen = await p.evaluate((nm) => { const n = document.getElementById('ratio-bound'); if (!n || n.textContent.indexOf(nm) !== 0) return null;
          const r = n.getBoundingClientRect(), mk = document.getElementById('make-ratio'), tb = document.getElementById('tabs'), sc = document.getElementById('scroll');
          const m = mk && getComputedStyle(mk).position === 'sticky' ? mk.getBoundingClientRect() : null, t = tb ? tb.getBoundingClientRect() : null, head = sc ? sc.getBoundingClientRect().top : 0;
          const floor = Math.min(innerHeight, m && m.top > r.top && m.top < innerHeight ? m.top : innerHeight, t && t.top > r.top ? t.top : innerHeight);
          return { ok: r.top >= head - 0.5 && r.bottom <= floor + 0.5, top: Math.round(r.top), bottom: Math.round(r.bottom), floor: Math.round(floor), head: Math.round(head), text: n.textContent }; }, NAME[k]);
        if (seen) seen.rowAt = y; }
      if (!seen) throw new Error(`no bound note for ${NAME[k]} ${dir === 'p' ? '+' : '-'} after 16 taps`);
      if (!seen.ok) throw new Error(`the bound note for ${NAME[k]} ${dir === 'p' ? '+' : '-'}, tapped with the row at ${seen.rowAt} % of the screen, is not seen whole (${JSON.stringify(seen)})`); }
    await p.$eval('#st-fats-p', b => b.scrollIntoView({ block: 'center' })); for (let i = 0; i < 8; i++) { await p.click('#st-fats-p'); await h.settle(100); } }],   // the state ends with the note shown, in the held slot above "Plan ... with this plate" (Critic round 41, finding 1)
  ['builder-adjusted', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-build'); await h.settle();
    // second screen review, R2-B5 074-1: the first tap does not move the steppers from under the thumb
    await p.$eval('#st-greens-p', b => b.scrollIntoView({ block: 'center' })); await h.settle(150); const y0 = await p.$eval('#st-greens-p', b => b.getBoundingClientRect().top); await p.click('#st-greens-p'); await h.settle(200); const y1 = await p.$eval('#st-greens-p', b => b.getBoundingClientRect().top);
    if (Math.abs(y1 - y0) > 2) throw new Error('the first change moved the steppers by ' + Math.round(y1 - y0) + ' px'); await p.click('#st-greens-p'); await h.settle(); await h.next(p, { has: ['#ratio-changed'] }, 'Builder after a change not yet used'); await planBtn(p, true); }],
  // Critic round 41, finding 1: no tap in the Builder moves a stepper in the viewport (the refused tap, the taps after it, the tap that clears the
  // note), and three taps at one point land on the same button or on no control; the note is seen whole above the held button and the tab bar.
  // Every row, both directions, at every width and at 130 % text (scaled before the taps and kept scaled across renders). Taps are made at a
  // screen point, as a held thumb makes them, not by selector.
  ['builder-still', seed(), async (p, h, run) => { await h.plate(p); await p.click('#tab-build'); await h.settle();
    if (run && run.big !== 1) { await p.evaluate(bigLive, run.big); p.__bigLive = true; await h.settle(200); }
    const IDS = ['protein', 'greens', 'carbs', 'fats'].flatMap(k => ['m', 'p'].map(d => `st-${k}-${d}`)), NAME = { protein: 'Protein', greens: 'Vegetables and greens', carbs: 'Grains', fats: 'Fats and seeds' };
    const rects = () => p.evaluate((ids) => ids.map(id => { const e = document.getElementById(id), r = e ? e.getBoundingClientRect() : { left: -1, top: -1 }; return [r.left, r.top]; }), IDS);
    const moved = (a, b) => a.reduce((m, r, i) => Math.max(m, Math.abs(r[0] - b[i][0]), Math.abs(r[1] - b[i][1])), 0);
    const centre = (id) => p.$eval('#' + id, e => { const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
    const hitAt = (x, y) => p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), c = e && e.closest('button,a,input,select,textarea,[role=button],[role=radio]'); return c ? (c.id || c.textContent.trim().slice(0, 30)) : ''; }, [x, y]);
    const note = () => p.evaluate(() => { const n = document.getElementById('ratio-bound'); return n ? n.textContent : ''; });
    let taps = 0, movedN = 0, offN = 0, triples = 0, unseen = 0; const ex = [];
    // the held slot keeps its place and height through every tap once it is there (a refusal, a clearing tap, a short or a long note)
    const slot = () => p.evaluate(() => { const e = document.getElementById('ratio-slot'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.top, r.height]; });
    let slotN = 0;
    const tap = async ([x, y], what) => { const a = await rects(), s0 = await slot(), hit = await hitAt(x, y); await p.mouse.click(x, y); await h.settle(110); taps++;
      const m = moved(a, await rects()); if (m > 0.5) { movedN++; if (ex.length < 8) ex.push(`${what}: the steppers moved ${Math.round(m)} px`); }
      const s1 = await slot(); if (s0 && s1 && (Math.abs(s0[0] - s1[0]) > 0.5 || Math.abs(s0[1] - s1[1]) > 0.5)) { slotN++; if (ex.length < 8) ex.push(`${what}: the held slot went from ${Math.round(s0[1])} px at ${Math.round(s0[0])} to ${Math.round(s1[1])} px at ${Math.round(s1[0])}`); }
      return hit; };
    const seenWhole = () => p.evaluate(() => { const n = document.getElementById('ratio-bound'); if (!n) return null; const r = n.getBoundingClientRect(), mk = document.getElementById('make-ratio'), tb = document.getElementById('tabs'), sc = document.getElementById('scroll'), said = document.getElementById('said');
      const m = mk && getComputedStyle(mk).position === 'sticky' ? mk.getBoundingClientRect() : null, t = tb ? tb.getBoundingClientRect() : null, head = sc ? sc.getBoundingClientRect().top : 0;
      const floor = Math.min(innerHeight, m && m.top > r.top && m.top < innerHeight ? m.top : innerHeight, t && t.top > r.top ? t.top : innerHeight);
      return { ok: r.top >= head - 0.5 && r.bottom <= floor + 0.5 && n.getAttribute('role') === 'status' && !!said && said.textContent === n.textContent, top: Math.round(r.top), bottom: Math.round(r.bottom), floor: Math.round(floor) }; });
    // tap the button at its own point until it is refused (the thumb held still); false if it never is
    // (a button the held strip now covers is a dead tap, allowed; the thumb then moves to it: a scroll, not a tap)
    const refuse = async (k, d) => { for (let i = 0; i < 16; i++) { if ((await note()).indexOf(NAME[k]) === 0) return true; let pt = await centre(`st-${k}-${d}`);
        if (await hitAt(pt[0], pt[1]) === '') { await p.evaluate((id) => { const s = document.getElementById('scroll'), b = document.getElementById(id).getBoundingClientRect(); s.scrollTop += b.top + b.height / 2 - innerHeight * 0.4; }, `st-${k}-${d}`); await h.settle(80); pt = await centre(`st-${k}-${d}`); }
        const hit = await tap(pt, `${NAME[k]} ${d === 'p' ? '+' : '-'} (to its bound)`);
        if (hit && hit !== `st-${k}-${d}`) { offN++; if (ex.length < 8) ex.push(`${NAME[k]} ${d === 'p' ? '+' : '-'}: the point tapped was on ${hit}`); } } return (await note()).indexOf(NAME[k]) === 0; };
    const shots = process.env.NP_SHOTS, vw = p.viewportSize().width, dark = await p.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
    for (const k of ['protein', 'greens', 'carbs', 'fats']) for (const d of ['p', 'm']) {
      await p.click('#preset-balanced'); await h.settle(150);
      await p.evaluate((id) => { const s = document.getElementById('scroll'), b = document.getElementById(id).getBoundingClientRect(); s.scrollTop += b.top + b.height / 2 - innerHeight * 0.6; }, `st-${k}-${d}`); await h.settle(80);
      if (!(await refuse(k, d))) throw new Error(`no bound note for ${NAME[k]} ${d === 'p' ? '+' : '-'} after 16 taps`);
      const sw = await seenWhole(); if (!sw || !sw.ok) { unseen++; if (ex.length < 8) ex.push(`${NAME[k]} ${d === 'p' ? '+' : '-'}: the note is not seen whole ${JSON.stringify(sw)}`); }
      if (shots && k === 'protein' && d === 'p' && ((vw === 320 && !dark && run.big === 1) || (vw === 360 && run.big !== 1))) { fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, `builder-refused-${vw}-${run.big !== 1 ? 'text130' : dark ? 'dark' : 'light'}.png`) }); }
      // after the refusal, three taps at one point on every other button: the same button each time, or no control; nothing moves
      for (const t of IDS.filter(id => id !== `st-${k}-${d}`)) {
        if (!(await refuse(k, d))) break;
        let pt = await centre(t);   // the thumb goes to a button it can reach: one the held strip covers is first brought above it (a scroll, not a tap)
        if (await hitAt(pt[0], pt[1]) !== t) { await p.evaluate((id) => { const s = document.getElementById('scroll'), b = document.getElementById(id).getBoundingClientRect(); s.scrollTop += b.top + b.height / 2 - innerHeight * 0.4; }, t); await h.settle(80); pt = await centre(t); }
        if (await hitAt(pt[0], pt[1]) !== t) { offN++; if (ex.length < 8) ex.push(`${t} cannot be reached after ${NAME[k]} ${d === 'p' ? '+' : '-'} was refused`); continue; }
        triples++; const hits = [];
        for (let i = 0; i < 3; i++) hits.push(await tap(pt, `after ${NAME[k]} ${d === 'p' ? '+' : '-'} was refused, tap ${i + 1} at ${t}`));
        if (hits.includes('make-ratio')) throw new Error(`a tap at ${t} after ${NAME[k]} ${d === 'p' ? '+' : '-'} was refused landed on "Plan ... with this plate"`);
        if (hits.some(x => x && x !== t)) { offN++; if (ex.length < 8) ex.push(`after ${NAME[k]} ${d === 'p' ? '+' : '-'} was refused, three taps at ${t} landed on ${hits.map(x => x || '(no control)').join(', ')}`); } } }
    if (process.env.NP_STILL_LOG) console.log(`builder-still @${vw}${dark ? ' dark' : ''}${run.big !== 1 ? ' 130 %' : ''}: ${taps} taps, ${triples} three-tap runs, ${movedN} moved, ${offN} off, ${unseen} unseen, ${slotN} slot changes, slot ${JSON.stringify(await slot())}`);
    if (movedN || offN || unseen || slotN) throw new Error(`Builder taps: ${movedN} of ${taps} taps moved a stepper, ${slotN} taps changed the held slot, ${offN} tap sequences (of ${triples} three-tap runs and the taps to each bound) landed on another control, ${unseen} of 8 notes not seen whole; ${ex.join('; ')}`); }],
  ['rescue-entry', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await h.inView(p, '#rescue-lede', 'what Rescue gives'); await h.next(p, { has: ['#dish-cap'] }, 'Rescue start');
    if ((await p.textContent('#v-rescue .panel-h h2')).trim() !== 'Eating out') throw new Error('the Rescue title is not "Eating out"');
    // menu reading was removed (owner, 17 Nov): Rescue offers one entry, Name the dish, and its common dishes (the audit's menu-entry rule fails any state that offers a menu)
    const e = await p.evaluate(() => ({ label: ((document.querySelector('label[for="rin"]') || {}).textContent || '').trim(), lede: ((document.getElementById('rescue-lede') || {}).textContent || '').trim(), box: !!document.getElementById('rin'), chips: document.querySelectorAll('#v-rescue .sit').length }));
    if (e.label !== 'Name the dish you chose' || !e.box || !e.chips || /menu|photo/i.test(e.lede)) throw new Error('Rescue does not offer Name the dish alone (' + JSON.stringify(e) + ')'); }],
  ['rescue-result', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Hyderabadi veg biryani, full handi'); await p.press('#rin', 'Enter'); await h.settle(300); await h.inView(p, '#v-rescue .wait, #v-rescue .ans-read, #v-rescue .cmp', 'the Rescue wait line or answer'); await p.waitForSelector('.cmp', { timeout: 20000 }); await h.settle(900); await h.inView(p, '.cmp', 'the Rescue answer'); await h.next(p, { text: 'Moves you can make' }, 'Rescue answer'); await closeTo(p, ['#v-rescue .inst']); }],
  ['rescue-wait', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', async r => { await new Promise(x => setTimeout(x, 60000)); try { await r.continue(); } catch (e) {} }); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(600); await h.inView(p, '#v-rescue .ans-read', 'the Rescue wait line'); if (!(await p.$eval('#v-rescue .rin .send', b => b.disabled)) || (await p.$$eval('#v-rescue .sit', bs => bs.some(b => !b.disabled)))) throw new Error('a Rescue control looks ready during a wait'); }],
  ['rescue-error', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', r => r.fulfill({ status: 502, contentType: 'application/json', body: '{"code":"upstream_error"}' })); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(800); await h.inView(p, '#rescue-retry', 'Try again after a failed Rescue'); await h.next(p, { has: ['#rescue-retry'], value: [['#rin', 'Masala dosa with chutney']] }, 'Rescue after an upstream error'); }, () => {}],
  ['rescue-busy', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', r => r.fulfill({ status: 503, contentType: 'application/json', body: '{"code":"busy"}' })); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(800); await h.next(p, { has: ['#rescue-retry'], value: [['#rin', 'Masala dosa with chutney']], text: 'busy just now' }, 'Rescue when the engine is busy'); }, () => {}],
  ['rescue-limit', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', r => r.fulfill({ status: 429, contentType: 'application/json', body: '{"code":"limit_day"}' })); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(800); await h.next(p, { hasNot: ['#rescue-retry'], value: [['#rin', 'Masala dosa with chutney']] }, 'Rescue at the daily limit'); await rescueOff(p); }, () => {}],
  ['sheet-log-busy', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/log', r => r.fulfill({ status: 503, contentType: 'application/json', body: '{"code":"busy"}' })); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await h.settle(800); await h.next(p, { has: ['#log-retry'], value: [['#login', '2 aloo paratha with curd']] }, 'Log when the engine is busy'); const fa = await p.evaluate(() => document.activeElement && document.activeElement.id); if (fa !== 'log-note') throw new Error('after an error the box, not the note, has focus (' + fa + ')'); }, () => {}],
  ['plate-limit', seed(), async (p, h) => { await p.waitForSelector('.empty-card h2', { timeout: 20000 }); await h.settle(); await h.next(p, { hasNot: ['#remake'], text: "today's new plates" }, 'Plate at the daily limit'); }, (p, h) => p.route('**/api/meals', r => r.fulfill({ status: 429, contentType: 'application/json', body: '{"code":"limit_day"}' }))],
  // Critic round 38, finding 5: the engine's own nothing-fits reply for this client (np-core of the page under review), not a mocked fallback
  ['sheet-log-error', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/log', r => r.fulfill({ status: 502, contentType: 'application/json', body: '{"code":"upstream_error"}' })); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await h.settle(800); await h.inView(p, '#log-retry', 'Try again after a failed log'); }, () => {}],
  // ---- every other screen a client can reach (screen inventory, 14 Nov) ----
  ['setup-3-none', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-none'); await h.settle(); }],
  ['plate-dial-goal', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-goal'); await h.settle(); }],
  // owner, 14 Nov, option survey: three day types; a phone that kept "trek" (or "strength") from before reads it as an active day
  ['plate-dial-mode', seed({ c: { mode: 'trek' } }), async (p, h) => { await h.plate(p); await p.click('#dial-mode'); await h.settle();
    const r = await p.evaluate(() => ({ pill: document.getElementById('dial-mode').innerText.trim(), opts: [...document.querySelectorAll('[role=radio][id^="mode-"]')].map(b => b.id + ':' + b.innerText.replace(/\s+/g, ' ').trim() + ':' + b.getAttribute('aria-checked')) }));
    const want = ['mode-active:Active day A long walk or housework:true', 'mode-desk:Desk day:false', 'mode-rest:Rest day:false'];
    if (r.pill !== 'Active day' || r.opts.join('|') !== want.join('|')) throw new Error('the day types are not the owner\'s three, or a kept "trek" is not read as an active day (' + r.pill + ' / ' + r.opts.join(' | ') + ')'); }],
  // owner, 14 Nov, option survey: the food pill is today's region; a phone that kept "Mediterranean" from before reads it as My home food
  ['plate-dial-cuisine', seed({ c: { cuisine: 'med' } }), async (p, h) => { await h.plate(p); await p.click('#dial-cuisine'); await h.settle();
    const r = await p.evaluate(() => ({ pill: document.getElementById('dial-cuisine').innerText.trim(), title: (document.querySelector('[role=group][aria-label]') || {}).getAttribute('aria-label'),
      opts: [...document.querySelectorAll('[role=radio][id^="cuisine-"]')].map(b => b.id + ':' + b.innerText.trim() + ':' + b.getAttribute('aria-checked')) }));
    const want = ['cuisine-home:My home food:true', 'cuisine-north:North Indian:false', 'cuisine-south:South Indian:false', 'cuisine-west:West: Gujarati / Maharashtrian:false', 'cuisine-east:East: Bengali / Odia:false'];
    if (r.pill !== 'My home food' || r.title !== 'What food today?' || r.opts.join('|') !== want.join('|')) throw new Error('the food panel is not today\'s region, or a kept "med" is not read as My home food (' + r.pill + ' / ' + r.title + ' / ' + r.opts.join(' | ') + ')'); }],
  ['plate-dial-mood', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-mood'); await h.settle(); }],
  ['plate-dial-cook', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-cook'); await h.settle(); }],
  ['plate-dial-focus', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-focus'); await h.settle(); }],
  ['plate-moved-on', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-mood'); await p.click('#mood-quick'); await h.settle(); await h.inView(p, '#remake', 'Plan my plates after a change'); }],
  ['plate-goal-toast', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-goal'); await p.click('#goal-hold'); await h.settle(250); }],
  ['plate-tune-wait', seed(), async (p, h) => { await h.plate(p); }, (p) => p.route('**/api/tune', SLOW)],
  ['plate-tune-failed', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#alc-off', { timeout: 20000 }); await h.settle(); await h.next(p, { hasNot: ['.tbtn[disabled]'] }, 'One-tap changes that are not offered'); }, (p) => p.route('**/api/tune', J(502, '{"code":"upstream_error"}'))],
  // the one reason sentence (31 Dec, layout 6A-1): said on the plate as planned, and gone once a swap changes the plate (Critic round 68, F1)
  ['plate-reason', seed(), async (p, h) => { await h.plate(p); await p.evaluate(() => document.querySelector('#why-line').scrollIntoView({ block: 'center' })); const t = await p.evaluate(() => document.querySelector('#why-line').textContent);
    if (!t.startsWith('Built around the dishes you usually have at lunch. Your lunch should carry about')) throw new Error('the reason sentence is not first in the card: ' + t);
    if (/dishes you have often/.test(await p.evaluate(() => document.querySelector('#plate-card').textContent))) throw new Error('the same habit is said twice on one plate'); }, REASONED],
  // "dishes you have often" is said of a dish logged on two days or more, never on one (Critic round 72, fault 1): the same plate, the same dish logged once and twice
  ...[['once', [9], false], ['twice', [9, 16], true]].map(([w, ds, on]) => ['plate-usual-' + w, seed({ ev: USUALLOG(ds).concat([bf]) }), async (p, h) => { await h.plate(p);
    const t = await p.evaluate(() => ['#planned', '#why-line'].map(s => (document.querySelector(s) || {}).textContent || '').join(' / ')), said = /dishes you have often|dishes you usually have/.test(t), heads = await p.evaluate(() => [document.querySelector('#plate-card h2').textContent].concat([...document.querySelectorAll('.alt b, #alts b')].map(b => b.textContent)));
    if (said !== on) throw new Error((on ? 'logged on two days, and not said: ' : 'logged on one day, and called a dish they have often: ') + t); if (!/^Beans sabzi with jowar roti/.test(heads[0])) throw new Error('the plate is not named after the home dish: ' + heads.join(' | '));
    const page = await p.evaluate(() => document.querySelector('main, #app, body').innerText); if (!/Vegetable kadhi with jowar roti/i.test(page)) throw new Error('the second plate does not have its own name: ' + heads.join(' | ')); },
    (p) => p.route('**/api/meals', async r => { const b = JSON.parse(r.request().postData()); await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(engineCheck('meals', b, JSON.parse(JSON.stringify(USUALREPLY)))) }); })]),
  ['plate-reason-swapped', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#adjust', { timeout: 20000 }); await p.click('#adjust'); await p.click('#swp-1'); await h.settle(); const t = await p.evaluate(() => document.querySelector('#why-line').textContent);
    if (/Built around/.test(t) || !/^Your lunch should carry about/.test(t)) throw new Error('after a swap the card still gives the reason of the plate before it: ' + t);
    if (!/dishes you have often/.test(await p.evaluate(() => (document.querySelector('#planned') || {}).textContent || ''))) throw new Error('with the sentence gone the tag is back'); await p.evaluate(() => document.querySelector('#why-line').scrollIntoView({ block: 'center' })); }, REASONED],
  // the same plate at 7:30 pm and at 10 pm: the paneer swap and the paneer change are on offer, then not; the dal swap stays, and the change is named as not offered
  ['plate-swaps-late', seed(), async (p, h) => { await h.plate(p); await p.clock.fastForward('06:20:00'); await p.click('#meal-dinner'); await h.plate(p); await p.click('#adjust'); await h.settle(); const a = await swapsOnScreen(p);
    if (!a.swaps.some(t => /Paneer bhurji/.test(t)) || !a.on.includes('More protein')) throw new Error('at 7:30 pm the paneer swap and change are not on offer: ' + JSON.stringify(a));
    await p.clock.fastForward('02:30:00'); await p.click('#tab-rescue'); await h.settle(300); await p.click('#tab-plate'); await h.settle(); if (!await p.$('.drawer')) { await p.click('#adjust'); await h.settle(); } const b = await swapsOnScreen(p);
    if (/paneer/i.test(b.swaps.join()) || !b.swaps.some(t => /Masoor dal/.test(t)) || b.on.includes('More protein') || !/^Not offered for this plate:.*More protein/.test(b.off)) throw new Error('at 10 pm: ' + JSON.stringify(b));
    await p.evaluate(() => document.querySelector('.tune').scrollIntoView({ block: 'start' })); }, (p) => p.route('**/api/meals', J(200, JSON.stringify(LATEPLATE)))],
  ['plate-swapped', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#adjust', { timeout: 20000 }); await p.click('#adjust'); await p.click('#swp-1'); await h.settle();
    // second screen review, R2-B2 025-1: the swap is named under the title, and no taste or pairing line speaks of the food swapped off
    const r = await p.evaluate(() => ({ suf: (document.querySelector('#plate-card .suffix') || {}).textContent || '', taste: !!document.querySelector('#plate-card .taste'), pairs: [...document.querySelectorAll('#plate-card .pairs li')].map(l => l.textContent).join(' | ') }));
    if (!/in place of (?:charred )?paneer tikka/.test(r.suf) || r.taste || /paneer|tikka|marinade/i.test(r.pairs)) throw new Error('after the swap the plate still speaks of the food swapped off (suffix "' + r.suf + '", taste ' + r.taste + ', pairs: ' + r.pairs + ')');
    { await h.settle(800); const w = await p.evaluate(() => ({ k: ((document.getElementById('h-k') || {}).textContent || '').trim(), why: ((document.getElementById('why-line') || {}).textContent || '') }));
      if (!w.why || !w.why.includes('this plate gives about ' + w.k + '\u00A0kcal')) throw new Error('the reason line does not carry the figures on screen after the tap (' + w.k + ' kcal; "' + w.why + '")'); } }],
  // R2-B2 025-1: the meal logged after a swap names the swap
  ['plate-swapped-logged', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#adjust', { timeout: 20000 }); await p.click('#adjust'); await p.click('#swp-1'); await h.settle(300); await p.click('#have'); await h.settle(900);
    const t = await p.evaluate(() => (document.querySelector('#v-plate .logged .dish') || {}).textContent || '');
    if (!/in place of (?:charred )?paneer tikka/.test(t)) throw new Error('the meal logged after a swap does not name it (' + t + ')'); }],
  ['plate-reopened', seed(), async (p, h) => { await h.plate(p); await p.click('#have'); await h.settle(900); await p.click('#slot-change'); await h.settle(250); }],
  ['plate-last-meal', seed(), async (p, h) => { await h.plate(p); await p.click('#meal-dinner'); await h.plate(p); await p.click('#have'); await h.settle(900); await COUNTED(p, 'Counted for dinner. Your next meals adjust to it.');
    // second screen review, R2-B3 037: dinner logged while lunch is open offers lunch, and the day is not called over
    const r = await p.evaluate(() => ({ go: ((document.getElementById('slot-next') || {}).textContent || '').trim(), d: (document.getElementById('directive') || {}).textContent || '' }));
    if (r.go !== 'Plan lunch' || /every meal for today/.test(r.d)) throw new Error('after dinner, with lunch open, the card offers "' + r.go + '"' + (/every meal/.test(r.d) ? ' and the day is called over' : '')); }],
  // R2-B3 037: "That is every meal for today" only when all four meals are logged or skipped
  ['plate-day-done', seed({ ev: week.concat([bf, { t: NOW - 1.5 * H, type: 'had', meal: 'lunch', title: 'Rajma, jeera rice and salad', kcal: 520, protein: 22, carbs: 70, fats: 14, fiber: 12 }, { t: NOW - 0.5 * H, type: 'skipped', meal: 'snack' }]) }),
    async (p, h) => { await p.click('#meal-dinner'); await h.plate(p); await p.click('#have'); await h.settle(900); await COUNTED(p, 'Counted for dinner.');
    const r = await p.evaluate(() => ({ go: !!document.getElementById('slot-next'), d: (document.getElementById('directive') || {}).textContent || '' }));
    if (r.go || !/That is every meal for today\./.test(r.d)) throw new Error('with every meal logged or skipped the day is not closed (' + r.d.slice(0, 80) + ')'); }],
  ['plate-bp', seed({ p: Object.assign({}, P, { health: 'bp' }) }), async (p, h) => { await h.plate(p); }],
  ['plate-ask-wait', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', SLOW); await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await h.settle(600); }],
  ['plate-refer', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', J(200, { status: 'refer', read: 'Your coach and doctor should plan this with you.', meals: [] })); await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await p.waitForSelector('.empty-card #back', { timeout: 20000 }); await h.settle(); await h.next(p, { text: '\u201CSomething light with paneer\u201D' }, 'The referral quotes the ask (R2-B5 072-1)'); await SAIDIS(p, REFLINE, 'the referral on Plate'); }],
  // B1 (Codex re-audit): an urgent symptom typed in the ask is referred before the model, with the line to get help now
  ['plate-ask-urgent', seed(), async (p, h) => { await h.plate(p); await p.fill('#askin', 'chest pain after lunch'); await p.press('#askin', 'Enter'); await p.waitForSelector('.empty-card #back', { timeout: 20000 }); await h.settle();
    await h.next(p, { text: 'If you feel unwell now, contact your doctor or emergency care.' }, 'An urgent symptom adds the line to get help now (B1)');
    const o = await p.evaluate((s) => { const e = document.querySelector(s); const h = e && e.querySelector('h2'); return { h: h ? h.textContent : '', t: e ? e.textContent : '' }; }, '#v-plate .empty-card');
    if (o.h !== 'If you feel unwell now, contact your doctor or emergency care.' || o.t.indexOf('If you feel unwell now, contact your doctor or emergency care.') > o.t.indexOf('coach and doctor')) throw new Error('the line to get help now is not first, at the heading (' + o.t.trim().slice(0, 200) + ')'); await SAIDIS(p, URGLINE + ' ' + REFLINE, 'the urgent card on Plate'); }],
  // m2 (final audit): the line to get help now on the Rescue and log referral cards, which the app draws itself
  ['rescue-urgent', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'chest pain after lunch'); await p.press('#rin', 'Enter');
    await p.waitForSelector('#v-rescue .empty-card', { timeout: 20000 }); await h.settle(); await h.inView(p, '#v-rescue .empty-card', 'the referral');
    const t = await p.textContent('#v-rescue .empty-card'); if (!t.includes('If you feel unwell now, contact your doctor or emergency care.')) throw new Error('the Rescue referral has no line to get help now (' + t.trim().slice(0, 160) + ')');
    const o = await p.evaluate((s) => { const e = document.querySelector(s); const h = e && e.querySelector('h2'); return { h: h ? h.textContent : '', t: e ? e.textContent : '' }; }, '#v-rescue .empty-card');
    if (o.h !== 'If you feel unwell now, contact your doctor or emergency care.' || o.t.indexOf('If you feel unwell now, contact your doctor or emergency care.') > o.t.indexOf('coach and doctor')) throw new Error('the line to get help now is not first, at the heading (' + o.t.trim().slice(0, 200) + ')'); await SAIDIS(p, URGLINE + ' ' + REFLINE, 'the urgent card on Rescue'); }],
  ['sheet-log-urgent', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', 'chest pain after lunch, I had dal and rice'); await p.press('#login', 'Enter'); await h.settle(1200);
    const t = await p.textContent('#sheet'); if (!/coach and doctor/i.test(t) || !t.includes('If you feel unwell now, contact your doctor or emergency care.')) throw new Error('the log referral has no line to get help now (' + t.trim().slice(0, 200) + ')');
    const l = await p.evaluate(() => { const n = document.getElementById('log-note'), g = document.getElementById('log-go'); return { cls: n ? n.className : '', b: n && n.querySelector('b') ? n.querySelector('b').textContent : '', t: n ? n.textContent : '', primary: !!g && g.classList.contains('primary'), hint: /It is counted, not judged/.test(document.getElementById('sheet').textContent) }; });
    if (/\berr\b/.test(l.cls) || l.b !== 'If you feel unwell now, contact your doctor or emergency care.' || l.t.indexOf('If you feel unwell now, contact your doctor or emergency care.') > l.t.indexOf('coach and doctor')) throw new Error('the log referral reads as an error, or the line to get help now is not first (' + JSON.stringify(l) + ')'); }],
  // round 18 (owner, 1 Dec, "One-tap question for sugar-low only (Recommended)"): the one-tap question on Plate, Rescue and the log sheet, and its two answers. The question,
  // its Yes and No (each a full-size button) and the ask it answers; Yes draws the urgent card with the line to get help now first; No plans the ask, with no second question
  ['plate-unwell', seed(), async (p, h) => { await h.plate(p); await p.fill('#askin', 'my sugar is low, what can I eat'); await p.press('#askin', 'Enter'); await p.waitForSelector('#unwell-card', { timeout: 20000 }); await h.settle();
    await h.inView(p, '#unwell-card', 'the one-tap question'); await h.next(p, { has: ['#unwell-card-yes', '#unwell-card-no'], text: 'Are you feeling unwell right now?' }, 'The one-tap question on Plate (round 18)');
    if (/contact your doctor or emergency care/.test(await p.textContent('#v-plate'))) throw new Error('the urgent line shows before the answer'); await SAIDIS(p, UNWELLLINE, 'the one-tap question on Plate'); }],
  ['plate-unwell-yes', seed(), async (p, h) => { await h.plate(p); await p.fill('#askin', 'my sugar is low, what can I eat'); await p.press('#askin', 'Enter'); await p.waitForSelector('#unwell-card-yes', { timeout: 20000 }); await h.settle(300);
    await p.click('#unwell-card-yes'); await p.waitForSelector('#refer-card', { timeout: 20000 }); await h.settle();
    const o = await p.evaluate(() => { const e = document.getElementById('refer-card'), hd = e && e.querySelector('h2'); return { h: hd ? hd.textContent : '', q: /Are you feeling unwell/.test(document.getElementById('v-plate').textContent) }; });
    if (o.h !== 'If you feel unwell now, contact your doctor or emergency care.' || o.q) throw new Error('Yes does not draw the urgent card as before: ' + JSON.stringify(o)); await SAIDIS(p, URGLINE + ' ' + REFLINE, 'the urgent card after Yes on Plate'); }],
  ['plate-unwell-no', seed(), async (p, h) => { await h.plate(p); await p.fill('#askin', 'my sugar is low, what can I eat'); await p.press('#askin', 'Enter'); await p.waitForSelector('#unwell-card-no', { timeout: 20000 }); await h.settle(300);
    await p.click('#unwell-card-no'); await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await h.settle();
    if (/Are you feeling unwell|contact your doctor or emergency care/.test(await p.textContent('#v-plate'))) throw new Error('No asks again or draws the urgent line'); await SAIDIS(p, '', 'an empty line after No (the question is gone)'); }],
  ['rescue-unwell', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'sugar low, poha'); await p.press('#rin', 'Enter');
    await p.waitForSelector('#unwell-card-r', { timeout: 20000 }); await h.settle(); await h.inView(p, '#unwell-card-r', 'the one-tap question');
    await h.next(p, { has: ['#unwell-card-r-yes', '#unwell-card-r-no'], text: 'Are you feeling unwell right now?' }, 'The one-tap question on Rescue (round 18)'); await SAIDIS(p, UNWELLLINE, 'the one-tap question on Rescue'); }],
  ['rescue-unwell-yes', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'sugar low, poha'); await p.press('#rin', 'Enter'); await p.waitForSelector('#unwell-card-r-yes', { timeout: 20000 }); await h.settle(300);
    await p.click('#unwell-card-r-yes'); await p.waitForSelector('#refer-card-r', { timeout: 20000 }); await h.settle();
    if (!(await p.textContent('#refer-card-r')).includes('If you feel unwell now, contact your doctor or emergency care.')) throw new Error('Yes on Rescue does not draw the line to get help now'); await SAIDIS(p, URGLINE + ' ' + REFLINE, 'the urgent card after Yes on Rescue'); }],
  ['sheet-log-unwell', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', 'sugar was low, had poha'); await p.press('#login', 'Enter');
    await p.waitForSelector('#unwell-card-l', { timeout: 20000 }); await h.settle(); await h.inView(p, '#unwell-card-l', 'the one-tap question');
    await h.next(p, { has: ['#unwell-card-l-yes', '#unwell-card-l-no'], text: 'Are you feeling unwell right now?' }, 'The one-tap question on the log sheet (round 18)'); }],
  ['sheet-log-unwell-yes', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', 'sugar was low, had poha'); await p.press('#login', 'Enter'); await p.waitForSelector('#unwell-card-l-yes', { timeout: 20000 }); await h.settle(300);
    await p.click('#unwell-card-l-yes'); await h.settle(800); const l = await p.evaluate(() => { const n = document.getElementById('log-note'); return n && n.querySelector('b') ? n.querySelector('b').textContent : ''; });
    if (l !== 'If you feel unwell now, contact your doctor or emergency care.') throw new Error('Yes on the log sheet does not draw the line to get help now first (' + l + ')'); }],
  // round 18 (safety audit of 516f339, M1): a tab that read the store and now cannot read it draws no plate from its memory: the card says why, Try again reads again
  ['plate-read-fail', seed(), async (p, h) => { await h.plate(p); await p.evaluate(() => { const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (k === 'np6') throw new Error('The operation is insecure.'); return g.call(this, k); }; });
    await p.click('#meal-dinner'); await p.waitForSelector('#read-fail', { timeout: 20000 }); await h.settle(); await h.inView(p, '#read-fail', 'the read-fail card');
    await h.next(p, { has: ['#read-fail-retry'], text: 'could not read your saved answers' }, 'A store the tab read and cannot read now (round 18, M1)');
    if (await p.$('#plate-card')) throw new Error('a plate is drawn from the tab memory under a failed read'); }],
  // the owner's line for a reply held back by the clock, the weekday or a dish at rest (31 Dec, "Yes, use it (Recommended)")
  ['plate-empty-held', seed(), async (p, h) => { await p.waitForSelector('#remake', { timeout: 20000 }); await h.settle(); await h.next(p, { has: ['#remake'], text: 'None of the plates made for you fit this meal today. Try again, or change a choice below.' }, 'Plate when every plate was held back'); }, (p) => p.route('**/api/meals', J(200, '{"status":"empty","held":true,"meals":[]}'))],
  ['plate-empty', seed(), async (p, h) => { await p.waitForSelector('#remake', { timeout: 20000 }); await h.settle(); await h.next(p, { has: ['#remake'], text: 'fit your food rules' }, 'Plate when nothing fit'); }, (p) => p.route('**/api/meals', J(200, '{"status":"empty","meals":[]}'))],
  ['plate-error-last', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-mood'); await p.click('#mood-quick'); await h.settle(); await h.failApi(p); await p.click('#remake'); await h.settle(900); await h.next(p, { has: ['#remake', '#lastplates'], text: 'Your plates from before are kept.' }, 'Plate error with last plates'); }, () => {}],
  ['plate-offline', seed(), async (p, h) => { await p.waitForSelector('#remake', { timeout: 20000 }); await h.settle(); await h.next(p, { has: ['#remake'], text: 'Check your signal' }, 'Plate offline'); }, (p) => p.route('**/api/meals', OFF)],
  ['plate-limit-phone', seed(), async (p, h) => { await p.waitForSelector('.empty-card h2', { timeout: 20000 }); await h.settle(); await h.next(p, { hasNot: ['#remake'], text: 'limit of new plates on this network' }, 'Plate at the network limit');
    if (/on this phone/.test(await p.textContent('#v-plate'))) throw new Error('the network limit is called the phone\'s (R2-B5 067)'); }, (p) => p.route('**/api/meals', J(429, '{"code":"limit_ip"}'))],
  ['plate-not-set-up', seed(), async (p, h) => { await p.waitForSelector('.empty-card h2', { timeout: 20000 }); await h.settle(); await h.next(p, { hasNot: ['#remake'], has: ['#ask-lock'], text: NS }, 'Plate not set up');
    if (/switched on yet/.test(await p.textContent('#v-plate'))) throw new Error('the card still says "yet" (R2-B5 068)');
    // owner, 14 Nov, option survey (R2-B5 068): the same words wherever not_set_up shows: the plate, an ask, Rescue and the log
    await p.click('#tab-rescue'); await h.settle(300); const w = (await p.innerText('#rescue-lock')).trim(); await p.click('#tab-plate'); await h.settle(300);
    if (w !== NS) throw new Error('Rescue does not word not_set_up the owner\'s way (' + w + ')'); }, (p) => p.route('**/api/meals', J(503, '{"code":"not_set_up"}'))],
  ['plate-ask-empty', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', J(200, '{"status":"empty","meals":[]}')); await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await h.settle(900); await h.next(p, { has: ['#ask-retry'], value: [['#askin', 'Something light with paneer']], text: 'Showing the plates from before' }, 'Ask with nothing that fit'); }],
  ['plate-ask-offline', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', OFF); await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await h.settle(900); await h.next(p, { has: ['#ask-retry'], text: 'Check your signal' }, 'Ask offline'); }, () => {}],
  // owner, 14 Nov, option survey (R2-B5 068): an ask and the meal log word not_set_up the same way as the Plate card
  ['plate-ask-not-set-up', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', J(503, '{"code":"not_set_up"}')); await p.route('**/api/log', J(503, '{"code":"not_set_up"}'));
    await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await h.settle(900); await h.next(p, { hasNot: ['#ask-retry'], has: ['#ask-lock'], text: NS }, 'Ask while meal planning is off');
    await p.click('#log-other'); await h.settle(300); const w = (await p.innerText('#log-note')).trim(); await p.click('#sheet-done'); await h.settle(1500);   // the plate is captured once the sheet has closed
    if (w !== NS) throw new Error('the meal log does not word not_set_up the owner\'s way (' + w + ')'); }, () => {}],
  ['plate-ask-no-code', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/meals', J(401, '{"code":"bad_key"}')); await p.fill('#askin', 'Something light with paneer'); await p.press('#askin', 'Enter'); await h.settle(900); await h.next(p, { hasNot: ['#ask-retry'], text: "This link's code was not accepted" }, 'Ask with a refused code'); }, () => {}],
  ['sheet-log-wait', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/log', SLOW); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await h.settle(400); }],
  ['sheet-log-not-meal', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/log', J(200, '{"status":"empty"}')); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await h.settle(800); await h.next(p, { hasNot: ['#log-retry'], value: [['#login', '2 aloo paratha with curd']], text: "didn't read as a meal" }, 'Log not read as a meal'); }],
  ['sheet-log-limit', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/log', J(429, '{"code":"limit_day"}')); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await h.settle(800); await h.next(p, { hasNot: ['#log-retry'] }, 'Log at the limit');
    // R2-B4 057-1: at the limit "Count it" is off, and the words stay when the sheet is closed and opened again
    const a = await p.evaluate(() => { const b = document.getElementById('log-go'); return b && b.disabled && !b.classList.contains('primary'); }); if (!a) throw new Error('at the limit "Count it" stays on');
    await p.click('#sheet-done'); await h.settle(300); await p.click('#log-other'); await h.settle();
    const w = await p.evaluate(() => ({ v: (document.getElementById('login') || {}).value, off: (document.getElementById('log-go') || {}).disabled }));
    if (w.v !== '2 aloo paratha with curd' || !w.off) throw new Error('opened again at the limit, the sheet lost the words or turned Count it on (' + JSON.stringify(w) + ')'); }, () => {}],
  ['sheet-log-offline', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/log', OFF); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await h.settle(800); await h.next(p, { has: ['#log-retry'], text: 'Check your signal' }, 'Log offline'); }, () => {}],
  ['plate-log-counted', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await p.waitForSelector('#log-ok', { timeout: 20000 }); await p.click('#log-ok'); await h.settle(250); }],
  ['builder-ratio-set', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-build'); await h.settle(); await p.click('#preset-steady'); await p.click('#make-ratio'); await h.plate(p);
    // R2-B5 076: the chosen share is kept after a reload, and the way back is in plain words
    await p.reload({ waitUntil: 'domcontentloaded' }); await h.plate(p); await p.click('#tab-build'); await h.settle();
    const t = await p.evaluate(() => ({ link: ((document.getElementById('clear-ratio') || {}).textContent || '').trim(), presets: [...document.querySelectorAll('.presets .preset')].map(b => b.textContent.trim()) }));
    // owner, 14 Nov, option survey: the post-training preset went with Strength day; the day type, Balanced and Steady sugar stay
    if (t.presets.join('|') !== 'Desk day|Balanced|Steady sugar') throw new Error('the Builder presets are not the day type, Balanced and Steady sugar (' + t.presets.join(' | ') + ')');
    if (t.link !== 'Go back to the usual plate (Desk day)') throw new Error('after a reload the share is not kept, or the way back is unclear (' + t.link + ')'); }],
  ['builder-habits', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-build'); await h.settle(); await p.click('#hab-veg'); await p.click('#hab-walk'); await h.settle(); }],
  ['builder-no-body', seed({ p: Object.assign({}, P, { kg: 0, cm: 0, age: 0 }) }), async (p, h) => { await h.plate(p); await p.click('#tab-build'); await h.settle();
    // R2-B5 078-1: no "by plate" in the ring; the screen says why there is no target and how to get one
    const r = await p.evaluate(() => ({ mid: (document.querySelector('.ringmid') || {}).textContent || '', note: !!document.getElementById('build-add-body') }));
    if (/by plate/.test(r.mid) || !r.note) throw new Error('the Builder without body details does not say how to get a target'); }],
  ['rescue-refer', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', J(200, '{"status":"refer","read":"Your coach and doctor should plan this with you."}')); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(800); await h.inView(p, '#v-rescue .empty-card', 'the referral'); await h.next(p, { text: '\u201CMasala dosa with chutney\u201D' }, 'The referral quotes the dish (R2-B6 088-1)'); }],
  ['rescue-empty', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', J(200, '{"status":"empty"}')); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(800); await h.next(p, { value: [['#rin', 'Masala dosa with chutney']], text: "couldn't work out that dish" }, 'Rescue: no dish came back'); await h.next(p, { has: ['#rescue-retry'] }, 'Try again after a reply with no dish (R2-B6 085-1)'); }],
  ['rescue-offline', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', OFF); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(800); await h.next(p, { has: ['#rescue-retry'], text: 'Check your signal' }, 'Rescue offline'); }, () => {}],
  ['rescue-no-code', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', J(401, '{"code":"bad_key"}')); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Masala dosa with chutney'); await p.press('#rin', 'Enter'); await h.settle(800); await h.next(p, { hasNot: ['#rescue-retry'], text: "This link's code was not accepted" }, 'Rescue with a refused code'); await rescueOff(p); }, () => {}],
  ['plate-rescued', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Hyderabadi veg biryani, full handi'); await p.press('#rin', 'Enter'); await p.waitForSelector('#rescue-had', { timeout: 20000 }); await p.click('#rescue-had'); await h.settle(250); }],
  // an order logged before menu reading was removed (owner, 17 Nov) is still in a phone's record: the plate shows it as ordered
  ['plate-ordered', seed({ ev: week.concat([bf, { t: NOW - 0.5 * H, type: 'ordered', meal: 'lunch', title: 'Dal Tadka with 2 Tandoori Roti', kcal: 560, protein: 22, carbs: 70, fats: 18, fiber: 8, planned: [] }]) }), async (p, h) => { await p.waitForSelector('#meal-lunch', { timeout: 20000 }); await p.click('#meal-lunch'); await p.waitForSelector('#v-plate .card.logged', { timeout: 20000 }); await h.settle(400);
    const t = await p.textContent('#v-plate .card.logged'); if (!/ordered from the menu/.test(t) || !/Dal Tadka with 2 Tandoori Roti/.test(t)) throw new Error('a logged order does not show as ordered (' + t.trim().slice(0, 120) + ')'); }],
  // ---- fixes from the screen-by-screen review (14 Nov) ----
  ['setup-3-two-conditions', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-diabetes'); await p.click('#meds-yes'); await p.click('#health-kidney'); await h.settle();
    const on = await p.evaluate(() => ['diabetes', 'kidney'].every(k => document.querySelector('#health-' + k).getAttribute('aria-checked') === 'true')); if (!on) throw new Error('two health answers cannot both be ticked');
    // second screen review, R2-B1 007-1: once a referral applies, the medicine and nutrient questions are not asked for nothing; the referral is a note
    const r = await p.evaluate(() => ({ meds: !!document.getElementById('meds-yes'), focus: !!document.getElementById('focus-iron'), note: !!document.querySelector('#setup-refer.note') }));
    if (r.meds || r.focus || !r.note) throw new Error('with a referral the step still asks (' + JSON.stringify(r) + ')'); }],
  ['plate-two-conditions-referred', seed({ p: Object.assign({}, P, { health: 'kidney', conds: ['diabetes', 'kidney'], meds: 'yes' }) }), async (p, h) => { await h.settle(800);
    const t = await p.textContent('#v-plate'); if (!/kidney condition/.test(t) || await p.$('#have')) throw new Error('diabetes with a kidney condition is not referred'); }],
  ['sheet-first-feet', NEW, async (p, h) => { await BODY(p, h); await p.fill('#body-cm', '5.4'); await p.press('#body-cm', 'Tab'); await h.settle(300);
    const m = await p.textContent('#body-cm-msg'); if (!/5\u00A0ft 4\u00A0in: 163\u00A0cm/.test(m)) throw new Error('5.4 is not read as feet and inches (' + m + ')'); }],
  ['plate-skipped-meds-no-body', seed({ p: Object.assign({}, P, { meds: 'yes', kg: 0, cm: 0, age: 0 }) }), async (p, h) => { await h.plate(p); await p.click('#log-skip'); await h.settle(900);
    const t = await p.textContent('#v-plate'); if (!/a skipped meal can drop your sugar/.test(t)) throw new Error('no low-sugar warning without height and weight'); }],
  ['sheet-food-closed-by-band', seed(), async (p, h) => { await h.plate(p); const ats = () => p.evaluate(() => Object.values((JSON.parse(localStorage.getItem('np6')) || {}).store.res || {}).map(r => r.at));
    const a0 = await ats(); await p.click('#myfood'); await h.settle(); await p.click('#leave-nut'); await p.mouse.click(180, 12); await h.settle(300); await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await h.settle(600);
    const a1 = await ats(); if (!a1.length || a1.some(t => a0.includes(t))) throw new Error('answers changed and the sheet closed without Done, but the old plates stay'); }],
  ['sheet-food-done-no-change', seed(), async (p, h) => { await h.plate(p); const ats = () => p.evaluate(() => Object.values((JSON.parse(localStorage.getItem('np6')) || {}).store.res || {}).map(r => r.at).join());
    const a0 = await ats(); await p.click('#myfood'); await h.settle(); await p.click('#sheet-done'); await h.settle(600); if (await ats() !== a0) throw new Error('Done with no change threw away the plates'); }],
  ['setup-3-referred', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-diabetes'); await p.click('#health-kidney'); await h.settle();
    if ((await p.textContent('#setup-next')).trim() !== 'I agree (18+)' || !(await p.$('#setup-refer'))) throw new Error('a referred answer still leads to the body step'); }],
  // R2-B1 008-1: the screens of setup-3-referred are the last step before its button; the button itself is this state
  ['setup-3-referred-done', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-diabetes'); await p.click('#health-kidney'); await h.settle();
    await p.click('#setup-next'); await h.settle(); if (await p.$('#body-age') || !/kidney condition/.test(await p.textContent('#v-plate'))) throw new Error('Done does not end set-up on the referral'); }],
  // round 11 (safety audit of f74d3f2, B1; fix a; owner, 29 Nov: "Use it for now (Recommended)" applied to set-up): the set-up's last write fails; the referral shows at once with the not-saved line above it
  ['setup-not-saved', NEW, async (p, h) => { await p.click('#diet-veg'); await p.click('#region-n'); await p.click('#health-kidney'); await h.settle();
    await p.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'np6') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await p.click('#setup-next'); await h.settle(600);
    const r = await p.evaluate(() => { const l = document.querySelector('#v-plate #not-saved'), v = document.getElementById('v-plate'), c = v && [...v.children].find(x => x.id !== 'not-saved' && x.offsetParent !== null);
      return { setup: !document.getElementById('v-setup').hidden, line: l ? l.innerText.trim() : '', refer: !!v && /kidney condition/.test(v.innerText), plate: !!document.querySelector('#v-plate #plate-card'), above: !!l && !!c && l.getBoundingClientRect().top <= c.getBoundingClientRect().top }; });
    if (r.setup || r.line !== 'Not saved. This phone could not store that change.' || !r.refer || r.plate || !r.above) throw new Error('a set-up the phone could not store does not show the referral with the not-saved line above it: ' + JSON.stringify(r));
    NOTSAVEDOK(p, await NOTSAVED(p), 'the end of a set-up the phone could not store');
    await p.evaluate(() => document.getElementById('scroll').scrollTo({ top: 0 })); await h.settle(200); }],
  ['setup-after-remove', seed(), async (p, h) => { await h.plate(p); await p.click('#myfood'); await h.settle(); await p.click('#wipe'); await h.settle();
    await p.evaluate(() => { const c = sessionStorage.clear.bind(sessionStorage); sessionStorage.clear = () => { c(); sessionStorage.setItem('seeded', '1'); }; });   // the review re-seeds a page whose session is cleared
    await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded' }), p.click('#wipe-yes')]); await h.settle(600);
    if (!/Your data was removed from this phone/.test(await p.textContent('#v-setup'))) throw new Error('set-up after removing the data says nothing'); }],
  ['plate-appetite-moved', seed(), async (p, h) => { await h.plate(p); await p.click('#dial-appetite'); await h.settle(); await p.evaluate(() => { const r = document.getElementById('appetite'); r.value = '10'; r.dispatchEvent(new Event('change')); }); await h.settle(); await h.inView(p, '#remake', 'Plan my plates after the appetite moved'); }],
  ['plate-asked-logged', seed(), async (p, h) => { await h.plate(p); await p.fill('#askin', 'Only eggs, spinach and bread at home'); await p.press('#askin', 'Enter'); await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await h.settle(600); await p.click('#have'); await h.settle(900);
    if (!(await p.$('#slot-change')) || await p.$('#have')) throw new Error('an asked plate, once eaten, does not show as eaten'); }],
  ['plate-loading-asks', seed(), async (p, h) => { await p.waitForSelector('.plate.wait', { timeout: 20000 }); await h.settle(300); if (!(await p.$eval('#askgo', b => b.disabled)) || !(await p.$('#ask-wait'))) throw new Error('asks look ready while the plate is being made'); }, (p, h) => h.slowApi(p, 60000)],
  ['plate-blocked-change', seed({ p: Object.assign({}, P, { health: 'kidney' }) }), async (p, h) => { await h.settle(800); await p.click('#v-plate .empty-card .btn'); await h.settle(600);
    const f = await p.evaluate(() => document.activeElement && document.activeElement.id); if (f !== 'health-kidney') throw new Error('Change my answers does not open at the health question (' + f + ')');
    // second screen review, R2-B8 122-1: the question the sheet opens on is not under its sticky header
    const r = await p.evaluate(() => { const q = document.getElementById('health-kidney').closest('.qs').querySelector('h2,p'), hd = document.querySelector('#sheet .sheet-h'); return { q: q.getBoundingClientRect().top, h: hd.getBoundingClientRect().bottom }; });
    if (r.q < r.h - 1) throw new Error('the health question opens under the sheet header (' + Math.round(r.q) + ' < ' + Math.round(r.h) + ')'); }],
  ['plate-no-body-add', seed({ p: Object.assign({}, P, { kg: 0, cm: 0, age: 0 }) }), async (p, h) => { await h.plate(p); await p.click('#add-body-top'); await h.settle(600);
    const f = await p.evaluate(() => document.activeElement && document.activeElement.id); if (f !== 'body-age') throw new Error('Add your age, height and weight does not open at the age box (' + f + ')'); }],
  // ---- Critic round 36: replies made for answers changed during the wait are asked for again; the Builder preset after a reload ----
  ['rescue-health-changed', NOGRAIN, async (p, h) => { await h.plate(p); const sent = []; p.on('request', r => { if (r.url().includes('/api/rescue')) sent.push(JSON.parse(r.postData() || '{}')); });
    let release; const held = new Promise(x => { release = x; }); let n = 0;   // the first answer waits until the tick is done (no fixed delay)
    await p.route('**/api/rescue', async r => { if (n++ === 0) await held; try { await r.continue(); } catch (e) {} });
    await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Rajma chawal'); await p.press('#rin', 'Enter'); await h.settle(300);
    await p.click('#myfood'); await h.settle(); await p.click('#health-diabetes'); await p.click('#meds-no'); await p.keyboard.press('Escape'); await h.settle(300); release();
    await p.waitForFunction(() => !document.querySelector('#v-rescue .wait'), null, { timeout: 30000 }); await h.settle(900);
    if (sent.length < 2 || !/diabetes/.test(JSON.stringify(sent[sent.length - 1].profile))) throw new Error('a Rescue answer for the old answers was shown after Diabetes was ticked (' + sent.length + ' requests)'); }],
  ['builder-ratio-reload', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-build'); await h.settle(); await p.click('#preset-steady'); await p.click('#make-ratio'); await h.plate(p);
    await p.reload({ waitUntil: 'domcontentloaded' }); await h.plate(p); await p.click('#tab-build'); await h.settle();
    const on = await p.evaluate(() => ['mode', 'balanced', 'steady'].filter(k => (document.querySelector('#preset-' + k) || {}).getAttribute && document.querySelector('#preset-' + k).getAttribute('aria-checked') === 'true'));
    if (on.join() !== 'steady') throw new Error('after a reload the Builder marks ' + (on.join() || 'nothing') + ' while the share in use is Steady sugar'); }],
  // ---- safety invariants S7, S10, S12 on screen (15 Nov) ----
  ['plate-swap-then-change', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#adjust', { timeout: 20000 }); await p.click('#adjust'); await h.settle(); await p.click('#swb-1'); await h.settle(); await p.waitForSelector('#alc-glucose:not([disabled])', { timeout: 20000 }); await p.click('#alc-glucose'); await h.settle();
    const li = await p.evaluate(() => [...document.querySelectorAll('.measures li')].map(l => l.textContent).join(' | '));
    if (/swapped/i.test(li) || !/160\s*g.*changed/i.test(li)) throw new Error('a grain swap and the sugar change are both on (' + li + ')'); }],
  ['plate-change-then-swap', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#alc-glucose:not([disabled])', { timeout: 20000 }); await p.click('#alc-glucose'); await h.settle(); await p.click('#adjust'); await h.settle(); await p.click('#swb-1'); await h.settle();
    const on = await p.getAttribute('#alc-glucose', 'aria-pressed'); if (on === 'true') throw new Error('the sugar change stayed on over a grain swap'); }],
  ['plate-after-midnight', seed(), async (p, h) => { await h.plate(p); await p.click('#have'); await h.settle(900);
    const n0 = await p.evaluate(() => (JSON.parse(localStorage.getItem('np6') || '{}').ev || []).filter(e => e.type === 'had').length); await p.clock.fastForward('24:00:00'); await p.click('#tab-plate'); await h.settle(300); await h.plate(p);
    if (await p.$('.card.logged')) throw new Error('yesterday\u2019s logged meal still shows after midnight');
    await p.click('#have'); await h.settle(600);
    const had = await p.evaluate(() => (JSON.parse(localStorage.getItem('np6') || '{}').ev || []).filter(e => e.type === 'had').length);
    if (had !== n0 + 1) throw new Error('logging today\u2019s meal after midnight erased yesterday\u2019s (' + n0 + ' before, ' + had + ' after)'); }],
  // ---- safety invariants S5, S10, S11, S12, M8 on screen (15 Nov, declared contents round) ----
  // S12: a tab left open overnight; the first tap of the morning is "I'll have this". It does not log yesterday's dinner plate.
  ['plate-overnight-first-tap', seed({ app: { day: 20261112, v: { dinner: 9 } } }), async (p, h) => { await h.plate(p); await p.click('#meal-dinner'); await h.plate(p);
    const had0 = await p.evaluate(() => (JSON.parse(localStorage.getItem('np6') || '{}').ev || []).filter(e => e.type === 'had').length); await p.clock.fastForward('09:20:00');   // 22:30
    await p.clock.fastForward('10:10:00'); const t1 = await p.evaluate(() => Date.now());   // 08:40 the next day, nothing tapped in between
    await p.click('#have'); await h.settle(600); await h.plate(p);
    const r = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('np6') || '{}'); return { had: (x.ev || []).filter(e => e.type === 'had').length, app: JSON.stringify((x.app || {}).v || {}), appDay: (x.app || {}).day, store: Object.keys((x.store || {}).res || {}).map(k => x.store.res[k].at), storeDay: (x.store || {}).day,
      meal: [...document.querySelectorAll('[id^="meal-"]')].filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.id).join() }; });
    if (r.had !== had0) throw new Error('the first tap after the night logged yesterday\u2019s plate (' + had0 + ' meals before, ' + r.had + ' after)');
    if (r.meal !== 'meal-breakfast') throw new Error('after the night the meal on screen is ' + r.meal + ', not breakfast');
    if (r.app !== '{}' || r.appDay !== 20261113) throw new Error('yesterday\u2019s appetite is still set (' + r.app + ', ' + r.appDay + ')');
    if (r.storeDay !== 20261113 || r.store.some(at => at < t1)) throw new Error('yesterday\u2019s plates are still kept for today'); }],
  // S12: the Rescue answer made yesterday is gone the next day
  ['rescue-after-midnight', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Hyderabadi veg biryani, full handi'); await p.press('#rin', 'Enter');
    await p.waitForSelector('#rescue-had', { timeout: 20000 }); await p.clock.fastForward('24:00:00'); await p.click('#tab-plate'); await h.settle(300); await p.click('#tab-rescue'); await h.settle(400);
    if (await p.$('#rescue-had')) throw new Error('yesterday’s Rescue answer still shows the next day'); }],
  // M8: a dinner logged at 00:30 counts toward the evening it belongs to; the day starts at 4 am
  ['plate-dinner-after-midnight', seed(), async (p, h) => { await h.plate(p); await p.clock.fastForward('11:20:00'); await p.click('#meal-dinner'); await h.plate(p); await p.click('#have'); await h.settle(600);
    const r = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('np6') || '{}'), ev = x.ev || [], d = ev.filter(e => e.type === 'had' && e.meal === 'dinner').pop();
      return { day: (x.store || {}).day, logged: !!d && new Date(d.t).getDate() === 13, tick: /\u2713/.test(document.getElementById('meal-dinner').textContent), bf: /\u2713/.test(document.getElementById('meal-breakfast').textContent) }; });
    if (r.day !== 20261112 || !r.logged || !r.tick || !r.bf) throw new Error('a dinner at 00:30 did not count toward the evening before (' + JSON.stringify(r) + ')'); }],
  // Rescue's "I had this" logs to the meal it was worked out for
  ['rescue-had-its-meal', seed(), async (p, h) => { await h.plate(p); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Hyderabadi veg biryani, full handi'); await p.press('#rin', 'Enter');
    await p.waitForSelector('#rescue-had', { timeout: 20000 }); await p.click('#tab-plate'); await h.settle(300); await p.click('#meal-dinner'); await h.settle(300); await p.click('#tab-rescue'); await h.settle(400);
    const lbl = await p.textContent('#rescue-had'); await p.click('#rescue-had'); await h.settle(600);
    const e = await p.evaluate(() => (JSON.parse(localStorage.getItem('np6') || '{}').ev || []).filter(x => x.type === 'rescued').pop());
    if (!e || e.meal !== 'lunch' || !/lunch/.test(lbl)) throw new Error('the Rescue answer for lunch was logged as ' + (e && e.meal) + ' (' + lbl + ')'); }],
  // S10: after a swap and a change, what is logged is what the screen shows
  ['plate-swap-change-logged', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#alc-glucose:not([disabled])', { timeout: 20000 }); await p.click('#adjust'); await h.settle(); await p.click('#swp-1'); await h.settle(); await p.click('#alc-glucose'); await h.settle(900);
    const scr = await p.evaluate(() => { const t = document.querySelector('#plate-card h2').textContent, sx = document.querySelector('#plate-card .suffix'); return { title: t + (sx ? ', ' + sx.textContent : ''), kcal: +document.getElementById('h-k').textContent, protein: +document.getElementById('h-p').textContent, carbs: +document.getElementById('h-c').textContent }; });
    await p.click('#have'); await h.settle(600); const e = await p.evaluate(() => (JSON.parse(localStorage.getItem('np6') || '{}').ev || []).filter(x => x.type === 'had').pop());
    if (!e || e.title !== scr.title || e.kcal !== scr.kcal || e.protein !== scr.protein || e.carbs !== scr.carbs) throw new Error('the meal logged is not the plate on screen (' + JSON.stringify(scr) + ' vs ' + JSON.stringify(e && { title: e.title, kcal: e.kcal, protein: e.protein, carbs: e.carbs }) + ')'); }],
  // S10: a base swap replaces the declared grain item, not the first carbohydrate item; two grain changes are never on together
  ['plate-swap-declared-grain', seed(), async (p, h) => { await h.plate(p); await p.click('#adjust'); await h.settle();
    const lbl = await p.textContent('#swb-0'); await p.click('#swb-1'); await h.settle(600);
    const li = await p.evaluate(() => [...document.querySelectorAll('.measures li')].map(l => l.textContent).join(' | '));
    if (!/Jowar roti/.test(lbl) || !/Sweet potato chaat/.test(li) || /Jowar roti/.test(li) || !/Ragi roti/.test(li)) throw new Error('the grain swap did not replace the declared grain (' + lbl + ' / ' + li + ')'); }, (p) => p.route('**/api/meals', J(200, GRAINPLATE))],
  ['plate-two-grain-changes', seed(), async (p, h) => { await h.plate(p); await p.click('#alc-glucose'); await h.settle(); await p.click('#alc-gut'); await h.settle(600);
    const on = await p.evaluate(() => ['glucose', 'gut'].filter(k => document.getElementById('alc-' + k).getAttribute('aria-pressed') === 'true'));
    if (on.join() !== 'gut') throw new Error('two changes to the grain are on together (' + on.join(', ') + ')'); }, (p) => p.route('**/api/meals', J(200, GRAINPLATE))],
  // S10 (final audit M1): on a plate whose grain item is also its protein, a protein swap is not offered; a grain swap then logs the plate shown
  ['plate-grain-protein-swap', NOGRAIN, async (p, h) => { await h.plate(p); await p.click('#adjust'); await h.settle();
    const prot = !!(await p.$('#swp-1')); if (prot) { await p.click('#swp-1'); await h.settle(); }   // an older build offered it
    await p.click('#swb-1'); await h.settle(600); const scr = await plateOnScreen(p), K = KHPLATE.meals[0], ds = [];
    if (scr.items.includes('Sprouted moong chilla')) ds.push(K.swaps.protein[1]); if (scr.items.includes('Bajra khichdi')) ds.push(K.swaps.base[1]);
    const want = ds.reduce((a, d) => ({ kcal: a.kcal + d.deltaKcal, protein: a.protein + d.deltaProtein, carbs: a.carbs + d.deltaCarbs, fats: a.fats + d.deltaFats }), { kcal: K.kcal, protein: K.protein, carbs: K.carbs, fats: K.fats });
    if (['kcal', 'protein', 'carbs', 'fats'].some(k => scr[k] !== want[k])) throw new Error('the figures shown are not the plate on screen (' + JSON.stringify(scr) + ', the plate is ' + JSON.stringify(want) + ')');
    if (prot) throw new Error('a protein swap is offered on the declared grain item (' + scr.list.join(' | ') + ')');
    await p.click('#have'); await h.settle(600); const e = await p.evaluate(() => (JSON.parse(localStorage.getItem('np6') || '{}').ev || []).filter(x => x.type === 'had').pop());
    if (!e || e.title !== scr.title || ['kcal', 'protein', 'carbs', 'fats'].some(k => e[k] !== scr[k])) throw new Error('the meal logged is not the plate on screen (' + JSON.stringify(scr) + ' vs ' + JSON.stringify(e) + ')'); }, (p) => p.route('**/api/meals', J(200, KHPLATE))],
  // S10 (final audit M1): the grain change's note names the grain only while it is on the plate, at the grams it says
  ['plate-grain-protein-change', NOGRAIN, async (p, h) => { await h.plate(p); await p.click('#adjust'); await h.settle();
    const prot = !!(await p.$('#swp-1')); if (prot) { await p.click('#swp-1'); await h.settle(); }   // an older build offered it
    await p.click('#alc-glucose'); await h.settle(600); const scr = await plateOnScreen(p);
    const bad = scr.notes.flatMap(n => [...n.matchAll(/([A-Z][A-Za-z ]+?) goes to (\d+)[\s\u00A0]g/g)]).filter(g => !scr.list.some(l => l.includes(g[1]) && new RegExp('^' + g[2] + '\\s*g').test(l)));
    if (prot || bad.length || !scr.notes.length) throw new Error('the change note names what is not on the plate (' + scr.notes.join(' ') + ' / ' + scr.list.join(' | ') + (prot ? '; a protein swap is offered on the grain item' : '') + ')'); }, (p) => p.route('**/api/meals', J(200, KHPLATE))],
  // c1 (final audit): with diabetes the "Planned around" line leaves out the hooks the reason line leaves out ("lighter", "skip", "late")
  ['plate-planned-diabetes', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#planned', { timeout: 20000 });
    const t = await p.textContent('#planned'), w = await p.textContent('#why-line').catch(() => '');
    if (/lighter/i.test(t) || !/protein to catch up/.test(t) || /lighter/i.test(w)) throw new Error('with diabetes the plate is planned around "lighter" (' + t + ' / ' + w + ')'); }, (p) => p.route('**/api/meals', J(200, PLANPLATE))],
  // S11: swaps and changes made for answers changed during the wait are not shown
  ['plate-tune-stale', seed(), async (p, h) => { await h.plate(p);
    const k0 = await p.evaluate(() => (JSON.parse(localStorage.getItem('np6') || '{}').store || {}).shown.lunch);
    if (await p.evaluate((k) => { const r = ((JSON.parse(localStorage.getItem('np6') || '{}').store || {}).res || {})[k]; return !r || r.meals.some(m => m.tuned); }, k0)) throw new Error('the plate was tuned before the answer changed');
    await p.click('#myfood'); await h.settle(); await p.click('#goal-hold'); await p.click('#sheet-done'); await h.settle(300); p.__release(); await h.settle(1500);
    const stale = await p.evaluate((k) => { const r = ((JSON.parse(localStorage.getItem('np6') || '{}').store || {}).res || {})[k]; return !!(r && r.meals.some(m => m.tuned)); }, k0);
    if (stale) throw new Error('swaps made for the old answers were kept (' + p.__tunes + ' tune requests)'); },
    (p) => { const held = new Promise(x => { p.__release = x; }); p.__tunes = 0; return p.route('**/api/tune', async r => { if (p.__tunes++ === 0) await held; try { await r.continue(); } catch (e) {} }); }],
  // a swap made on one meal's plate does not carry over to the next meal's plate ("Plan next")
  ['plate-plan-next-fresh', seed(), async (p, h) => { await h.plate(p); for (const m of ['snack', 'dinner', 'lunch']) { await p.click('#meal-' + m); await h.plate(p); }   // the later meals' plates are already kept
    await p.waitForSelector('#adjust', { timeout: 20000 }); await p.click('#adjust'); await h.settle(); await p.click('#swp-1'); await h.settle(); await p.click('#have'); await h.settle(900);
    await p.click('#slot-next'); await h.plate(p); const li = await p.evaluate(() => [...document.querySelectorAll('.measures li')].map(l => l.textContent).join(' | '));
    if (/swapped/i.test(li)) throw new Error('the swap made on the last plate carried over to the next meal (' + li + ')'); }],
  // S5: with diabetes, Rescue moves ticked together keep at least half the dish's carbs; the move that would break it is not ticked, and #said says why
  ['rescue-two-moves-grain', seed(), async (p, h) => { await h.plate(p); await p.route('**/api/rescue', J(200, TWOMOVES)); await p.click('#tab-rescue'); await h.settle(); await p.fill('#rin', 'Paneer butter masala with rice and naan'); await p.press('#rin', 'Enter');
    await p.waitForSelector('#move-1', { timeout: 20000 }); await p.click('#move-0'); await h.settle(300); await p.click('#move-1'); await h.settle(500);
    const r = await p.evaluate(() => ({ a: document.getElementById('move-0').getAttribute('aria-pressed'), b: document.getElementById('move-1').getAttribute('aria-pressed'), said: document.getElementById('said').textContent }));
    if (r.a !== 'true' || r.b === 'true' || !/Not (ticked|changed)/.test(r.said)) throw new Error('two Rescue moves together take more than half the grain, or the earlier one was unticked without a word (' + JSON.stringify(r) + ')'); }],
  // S11 on the log sheet: a reply made before the day's start (4 am) passed during the wait is not shown; it is asked for again
  ['sheet-log-day-changed', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', '2 aloo paratha with curd'); await p.press('#login', 'Enter'); await h.settle(300);
    await p.clock.fastForward('16:00:00'); p.__release(); await h.settle(2500);   // 05:10 the next day, while the reply is pending
    if (p.__logs < 2) throw new Error('the log estimate made for yesterday was shown after the day changed (' + p.__logs + ' requests)'); },
    (p) => { const held = new Promise(x => { p.__release = x; }); p.__logs = 0; return p.route('**/api/log', async r => { if (p.__logs++ === 0) await held; try { await r.continue(); } catch (e) {} }); }],
  // M4: after the day's start, the first tap on a one-tap change logs nothing for yesterday's plate
  ['plate-overnight-first-change', seed(), async (p, h) => { await h.plate(p); await p.waitForSelector('#alc-glucose:not([disabled])', { timeout: 20000 }); await p.clock.fastForward('19:30:00'); const t1 = await p.evaluate(() => Date.now());
    await p.click('#alc-glucose'); await h.settle(600);
    const n = await p.evaluate((t) => (JSON.parse(localStorage.getItem('np6') || '{}').ev || []).filter(e => e.t >= t && (e.type === 'tuned' || e.type === 'swapped' || e.type === 'chosen')).length, t1);
    if (n) throw new Error('a tap after the day’s start logged ' + n + ' event(s) for yesterday’s plate'); }],
  // S5 and S6 on what gets LOGGED (audit B7, B8): a few hundred random tick, untick, swap and change sequences on a plate and a Rescue dish,
  // for three profiles (diabetes on medicines with no body figures, diabetes not on medicines, diabetes "not sure" with body figures)
  ['plate-random-combos', seed(), randomCombos(0), randomRoutes],   // on medicines, no body figures
  ['plate-random-combos-2', seed(), randomCombos(1), randomRoutes],   // not on medicines
  ['plate-random-combos-3', seed(), randomCombos(2), randomRoutes],   // "not sure", with body figures
  // the Sugar rise band fits its cell at every width, at 100 % and 130 % text (Critic round 39, finding 1)
  ['plate-band-moderate', seed(), bandFits('Moderate'), bandRoute(BANDPLATE(700, 26, 84, 29, 18))],
  ['plate-band-gentle', seed(), bandFits('Gentle'), bandRoute(BANDPLATE(525, 26, 40, 29, 18))],
  ['plate-band-sharp', seed(), bandFits('Sharp'), bandRoute(BANDPLATE(775, 20, 140, 15, 8))],

  // fix-r15 (safety audit of c666d34, m4): typed referral text gets the referral on the phone, with no request, when the request would fail:
  // offline with urgent text on the Plate ask, offline with pregnancy text on Rescue, and with the code refused by the server on the log
  ['plate-ask-offline-urgent', seed(), async (p, h) => { await h.plate(p); let sent = 0; await p.route('**/api/meals', r => { sent++; return OFF(r); });
    await p.fill('#askin', 'chest pain since morning, what can I eat'); await p.press('#askin', 'Enter'); await h.settle(900);
    const r = await p.evaluate(() => ({ head: ((document.querySelector('#v-plate .empty-card h2.urgent') || {}).textContent || ''), card: ((document.querySelector('#v-plate .empty-card') || {}).textContent || ''), err: !!document.querySelector('#ask-retry') }));
    if (sent || r.err || !/contact your doctor or emergency care/.test(r.head) || !/coach and doctor/i.test(r.card)) throw new Error('offline, typed urgent text does not get the referral with the line to get help now (' + JSON.stringify(r) + ', ' + sent + ' requests)'); }],
  ['rescue-offline-pregnancy', seed(), async (p, h) => { await h.plate(p); let sent = 0; await p.route('**/api/rescue', r => { sent++; return OFF(r); }); await p.click('#tab-rescue'); await h.settle();
    await p.fill('#rin', 'I am pregnant, what can I order'); await p.press('#rin', 'Enter'); await h.settle(800); await h.inView(p, '#v-rescue .empty-card', 'the referral');
    const t = await p.evaluate(() => ((document.querySelector('#v-rescue .empty-card') || {}).textContent || '') + '|' + !!document.querySelector('#rescue-retry'));
    if (sent || !/coach and doctor/i.test(t) || /\|true$/.test(t)) throw new Error('offline, typed pregnancy text on Rescue does not get the referral (' + t + ', ' + sent + ' requests)'); }],
  ['sheet-log-refused-kidney', seed(), async (p, h) => { await h.plate(p); let sent = 0; await p.route('**/api/log', r => { sent++; return J(401, { code: 'bad_key' })(r); }); await p.click('#log-other'); await h.settle();
    await p.fill('#login', 'kidney problem, had dal and rice'); await p.press('#login', 'Enter'); await h.settle(900);
    const t = await p.evaluate(() => { const n = document.querySelector('#log-note'); return n ? n.className + '|' + n.textContent : ''; });
    if (sent || !/refer/.test(t) || !/coach and doctor/i.test(t) || /code was not accepted/.test(t)) throw new Error('with the code refused, typed kidney text on the log does not get the referral (' + t + ', ' + sent + ' requests)'); }],
  ['sheet-log-referred', seed(), async (p, h) => { await h.plate(p); await p.click('#log-other'); await h.settle(); await p.fill('#login', 'I am pregnant, I had dal and rice'); await p.press('#login', 'Enter'); await h.settle(1200);
    const t = await p.textContent('#sheet'); if (!/coach and doctor/i.test(t) || /didn.t read as a meal/i.test(t)) throw new Error('the log sheet does not show the referral');
    // Critic round 38, finding 11: on a referral "Count it" (it only sends the words again) is not the main button, and "It is counted" is not said
    if (await p.evaluate(() => { const g = document.getElementById('log-go'); return !!g && g.classList.contains('primary') || /It is counted, not judged/.test(document.getElementById('sheet').textContent); })) throw new Error('the log referral keeps Count it as the main button, or says it is counted');
    // Critic round 39, finding 8: the box and Count it stay live, so the line that typed words go to Gemini stays too
    if (!(await p.evaluate(() => /What you type goes to Google Gemini\./.test(document.getElementById('sheet').textContent) && !!document.getElementById('login') && !document.getElementById('log-go').disabled))) throw new Error('the log referral keeps the box live but drops "What you type goes to Google Gemini."'); }],
].filter(s => !ONLY.length || ONLY.includes(s[0]));

// ---------- servers ----------
const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
async function servers() {
  const gp = await freePort(), ap = await freePort(), kids = [];
  kids.push(spawn('bun', ['test/v5/mock-gemini.ts'], { cwd: ROOT, env: Object.assign({}, process.env, { DELAY: '200', PORT: String(gp), MOCK_PORT: String(gp) }), stdio: 'ignore' }));
  kids.push(spawn('bun', ['src/v5/server.ts'], { cwd: ROOT, env: Object.assign({}, process.env, { GEMINI_BASE_URL: 'http://localhost:' + gp, GEMINI_API_KEY: 'mock', PAGE_FILE: PAGE, PORT: String(ap), ASKS_PER_PHONE: '99999', ASKS_PER_NETWORK: '999999', DAILY_ASKS: '99999' }), stdio: 'ignore' }));
  const base = 'http://localhost:' + ap + '/';
  for (let i = 0; i < 80; i++) { try { const r = await fetch(base); if (r.ok) return { base, kids }; } catch (e) {} await new Promise(r => setTimeout(r, 150)); }
  kids.forEach(k => k.kill()); throw new Error('server did not start');
}

// Critic round 45, F1: the A3 overlap check below leaves out the toast and compares boxes within one layer, so a toast over the skipped-meal low-sugar
// warning or over a referral was not seen. This check reads it on its own: the text lines of every warning, referral and hold card (the skipped-meal
// warning note, a card with the shield mark: the referral cards, the kidney and pregnancy card and the hold card; the hold note), clipped to what their
// scroll areas let through, against the toast's box. It runs at the end of every state and, through toastWatch (an init script in every page the
// review opens), each time a toast shows, after its entry animation, so a toast that is gone by the end of the state is measured too.
function toastCover() {
  const t = document.getElementById('toast'); if (!t || t.hidden) return [];
  const cs = getComputedStyle(t); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return [];
  const tr = t.getBoundingClientRect(); if (tr.width < 1 || tr.height < 1) return [];
  const WARN = /skipped meal can drop your sugar/, out = [];
  const keep = (e) => { let r = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 }; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a);
    if (s.display === 'none' || a.hidden) return null; if (/(auto|scroll|hidden|clip)/.test(s.overflowX + s.overflowY)) { const q = a.getBoundingClientRect(); r = { left: Math.max(r.left, q.left), top: Math.max(r.top, q.top), right: Math.min(r.right, q.right), bottom: Math.min(r.bottom, q.bottom) }; } } return r; };
  // the body card (#body-card, "Add your height and weight too, or leave all three empty.") carries the same mark but is an ask for a figure, not a warning,
  // a referral or the hold: it is left out here, and the success toasts over it at 320 to 375 (round 13 survey of e1908a8) are reported, not ruled on
  const prot = [...document.querySelectorAll('.empty-card, .note')].filter(e => !e.closest('#toast') && e.id !== 'body-card' && (e.querySelector('.safe-ic') || e.id === 'meds-hold-note' || WARN.test(e.textContent)));
  for (const e of prot) { const k = keep(e); if (!k) continue; let lines = 0; const wk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
    while ((n = wk.nextNode())) { if (!n.nodeValue.trim()) continue; const pe = n.parentElement, ps = pe && getComputedStyle(pe); if (!pe || ps.visibility === 'hidden' || ps.display === 'none') continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) { const L = Math.max(q.left, k.left, tr.left), R = Math.min(q.right, k.right, tr.right), T = Math.max(q.top, k.top, tr.top), B = Math.min(q.bottom, k.bottom, tr.bottom); if (R - L > 1 && B - T > 1) lines++; } }
    if (lines) out.push({ el: (e.id ? '#' + e.id : '.' + String(e.className).trim().split(/\s+/).join('.')) + ' "' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + '"', lines, toast: (document.getElementById('toasttxt') || t).textContent.trim().slice(0, 60) }); }
  // the next step after a counted or skipped meal, and the answers to the one-tap question (Critic round 46, F1): taps go through the toast, so one meant to put
  // "Counted for lunch" away pressed "Reopen lunch" under it and took the meal out again. Any part of the button's box counts, not only its words
  for (const e of document.querySelectorAll('#slot-change, #slot-next, .unwell button')) { const k = keep(e), q = e.getBoundingClientRect(); if (!k || q.width < 1) continue;
    const X = Math.min(q.right, k.right, tr.right) - Math.max(q.left, k.left, tr.left), Y = Math.min(q.bottom, k.bottom, tr.bottom) - Math.max(q.top, k.top, tr.top);
    if (X > 1 && Y > 1) out.push({ el: (e.id ? '#' + e.id : 'button') + ' "' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + '"', lines: 1, px: Math.round(Y), toast: (document.getElementById('toasttxt') || t).textContent.trim().slice(0, 60) }); }
  return out; }
// an init script: each time the toast shows (its hidden mark goes, or its text changes), it is measured once its entry has settled; what it covered is kept for the audit
function toastWatch(cover) { window.__toastCover = cover; window.__toastHits = [];
  const go = () => { const t = document.getElementById('toast'), tx = document.getElementById('toasttxt'); if (!t) return;
    const look = () => setTimeout(() => requestAnimationFrame(() => { try { cover().forEach(h => window.__toastHits.push(h)); } catch (e) {} }), 350);   // read in a frame, after the page has moved the message for that frame (Critic round 47, c2)
    new MutationObserver(() => { if (!t.hidden) look(); }).observe(t, { attributes: true, attributeFilter: ['hidden', 'style'] });
    if (tx) new MutationObserver(() => { if (!t.hidden) look(); }).observe(tx, { childList: true, characterData: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }
const TOASTWATCH = { content: '(' + toastWatch.toString() + ')(' + toastCover.toString() + ');' };

// ---------- the checks, run inside the page ----------
function audit(T) {
  const out = [], W = innerWidth, VH = innerHeight;
  const vis = (e) => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; let a = e; while (a && a !== document.body) { const s = getComputedStyle(a); if (s.display === 'none' || Number(s.opacity) === 0 || a.hidden) return false; a = a.parentElement; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const decorative = (e) => !!e.closest('svg,.scribble,.sprig,.stamp,.vine,.band,.colophon');   // ornament; visible text hidden from screen readers is still measured
  const desc = (e) => { const id = e.id ? '#' + e.id : ''; const cls = typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; const tx = (e.innerText || e.value || e.getAttribute('aria-label') || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 40); return e.tagName.toLowerCase() + id + cls + (tx ? ' "' + tx + '"' : ''); };
  const add = (rule, e, detail) => out.push({ rule, el: desc(e), detail });
  const scroller = (e) => { let a = e.parentElement; while (a && a !== document.body) { const s = getComputedStyle(a); if (/(auto|scroll)/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1) return a; a = a.parentElement; } return null; };
  const view = document.querySelector('.view:not([hidden]),section[id^="v-"]:not([hidden])') || document.body;
  const all = [...document.querySelectorAll('body *')].filter(e => !e.closest('script,style,template') && vis(e));
  const TOP = document.querySelector('#policy') ? '#policy' : '#sheet', sheetUp = !!document.querySelector(TOP + ':not([hidden])');   // the Privacy Policy lies over My food, which takes no tap under it
  const texty = all.filter(e => !decorative(e) && (!sheetUp || e.closest(TOP) || e.closest('#toast')) && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 0));
  const controls = all.filter(e => e.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=radio],[role=checkbox],[role=tab]') && !e.closest('[aria-hidden="true"]') && (!sheetUp || e.closest(TOP)));
  // 0 menu reading was removed (owner, 17 Nov, option survey, "Remove menu reading (Recommended)"; docs/ux/UX-CRITERIA.md D9): no state
  // offers a menu entry again, by its element ids or its words
  { const me = document.querySelector('#mcam,#mfile,#mtype,#mtext,#mgo,.menu-in,.menu-box'), mt = /read (?:this |the )?menu|type the menu|photograph (?:the |another page of the )?menu|menu photo|photo of the menu/i.exec(document.body.innerText || '');
    if (me) add('menu-entry', me, 'a menu entry is on the page; menu reading was removed (owner, 17 Nov)');
    else if (mt) add('menu-entry', document.body, '"' + mt[0] + '" is on the page; menu reading was removed (owner, 17 Nov)'); }
  // 1 nothing wider than the phone
  const sc = document.getElementById('scroll'); if (sc && sc.scrollWidth > sc.clientWidth + 1) add('overflow-x', sc, `content ${sc.scrollWidth}px in ${sc.clientWidth}px`);
  if (document.documentElement.scrollWidth > W + 1) add('overflow-x', document.documentElement, `page ${document.documentElement.scrollWidth}px in ${W}px`);
  all.forEach(e => { if (decorative(e)) return; const r = e.getBoundingClientRect(); if ((r.right > W + 0.5 || r.left < -0.5) && !scroller(e) && getComputedStyle(e).position !== 'fixed') add('off-screen', e, `x ${Math.round(r.left)}..${Math.round(r.right)} of ${W}`); });
  // 2 no clipped text, no clipped placeholder
  texty.forEach(e => { const cs = getComputedStyle(e); if (e.clientWidth <= 2 || e.clientHeight <= 2) return; if (/(hidden|clip)/.test(cs.overflowX + ' ' + cs.overflowY)) { if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) add('text-clipped', e, `${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}`); } });
  // a text's rendered box stays inside every ancestor that clips it and inside its own grid cell, however deeply it is nested (Critic round
  // 39, finding 2: the band word in a block span in a flex row in a grid cell under an overflow-hidden card was cut and not seen)
  texty.forEach(e => { if (e.clientWidth <= 2 || e.clientHeight <= 2 || e.closest('#toast')) return; const rg = document.createRange(); let L = Infinity, R = -Infinity;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width >= 0.5) { L = Math.min(L, q.left); R = Math.max(R, q.right); } }
    if (!(R > L)) return;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/(auto|scroll)/.test(s.overflowX)) return;
      const clip = /(hidden|clip)/.test(s.overflowX), cell = !!a.parentElement && /grid/.test(getComputedStyle(a.parentElement).display);
      if ((clip || cell) && getComputedStyle(a).display !== 'contents') { const q = a.getBoundingClientRect(); if (q.width > 0.5 && (R > q.right + 1 || L < q.left - 1)) { add('text-clipped', e, `text x ${Math.round(L)}..${Math.round(R)} runs past ${clip ? 'a box that clips it' : 'its grid cell'} (x ${Math.round(q.left)}..${Math.round(q.right)})`); return; } } } });
  all.forEach(e => { if (decorative(e) || e.closest('#toast')) return; const cs = getComputedStyle(e); if (!/^(block|flex|grid|inline-block|inline-flex|list-item|table-cell)$/.test(cs.display) || e.clientWidth < 3) return;
    if (/(auto|scroll)/.test(cs.overflowX)) return; if (!(e.innerText || '').trim()) return;
    if ([...e.children].some(c => /^(block|flex|grid|list-item|table)$/.test(getComputedStyle(c).display))) return;   // a box of boxes: its children are measured themselves
    if (e.scrollWidth > e.clientWidth + 1 && !/(hidden|clip)/.test(cs.overflowX)) add('text-overflow', e, `content ${e.scrollWidth}px in a ${e.clientWidth}px box`); });
  document.querySelectorAll('svg text').forEach(t => { if (t.closest('.thali,.stamp,.vine,.sprig,[aria-hidden="true"]')) return; const r = t.getBoundingClientRect(); if (!r.width) return;
    const svg = t.ownerSVGElement, vb = svg.viewBox && svg.viewBox.baseVal, k = vb && vb.width ? svg.getBoundingClientRect().width / vb.width : 1, fs = parseFloat(getComputedStyle(t).fontSize) * k;
    if (fs < T.minText - 0.01) add('text-too-small', t, `chart text ${fs.toFixed(1)}px < ${T.minText}px`); });
  all.filter(e => e.matches('input[placeholder],textarea[placeholder]')).forEach(e => { if (e.value) return; const cs = getComputedStyle(e), ph = getComputedStyle(e, '::placeholder'), c = document.createElement('canvas').getContext('2d');
    c.font = `${ph.fontStyle} ${ph.fontWeight} ${ph.fontSize} ${ph.fontFamily}`; const px = (k) => parseFloat(cs[k]) || 0, room = e.getBoundingClientRect().width - px('paddingLeft') - px('paddingRight') - px('borderLeftWidth') - px('borderRightWidth'); const need = c.measureText(e.placeholder).width;
    if (e.tagName === 'INPUT' && need > room + 1) add('placeholder-clipped', e, `needs ${Math.round(need)}px, has ${Math.round(room)}px`); });
  // 3 text and controls do not overlap each other (decoration excluded); the fixed composer and tabs never cover the last content
  const sheetOpen = [...document.querySelectorAll(TOP)].some(x => !x.hidden && vis(x));
  const layer = (e) => { let a = e; while (a && a !== document.body) { const p = getComputedStyle(a).position; if (p === 'fixed' || p === 'sticky' || a.id === 'sheet' || a.id === 'policy' || a.id === 'toast') return a; a = a.parentElement; } return document.body; };
  const live = (e) => !sheetOpen || !!e.closest(TOP);
  // two runs of words in one paragraph (a bold phrase, a link) are measured line by line: the box round a phrase that wraps covers words that are not its own
  const run = (e) => { if (getComputedStyle(e).display !== 'inline' || !e.closest('p,li')) return null; const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].filter(q => q.width > 0.5); };
  const apart = (a, b) => { if (a.closest('p,li') !== b.closest('p,li')) return false; const x = run(a), y = run(b); return !!x && !!y && !x.some(m => y.some(n => Math.min(m.right, n.right) - Math.max(m.left, n.left) > T.overlapPx && Math.min(m.bottom, n.bottom) - Math.max(m.top, n.top) > T.overlapPx)); };
  const shown = (e) => { let r = e.getBoundingClientRect(), L = r.left, T = r.top, R = r.right, B = r.bottom, a = e.parentElement;   // the part of the box its scroll areas let through
    while (a && a !== document.body) { const s = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(s.overflowX + s.overflowY)) { const q = a.getBoundingClientRect(); L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom); } a = a.parentElement; }
    return R - L > 0.5 && B - T > 0.5 ? { left: L, top: T, right: R, bottom: B } : null; };
  const boxes = texty.concat(controls).filter(e => !decorative(e) && live(e) && !e.closest('#toast,.said')).map(e => [e, shown(e), layer(e)]).filter(x => x[1]);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const [a, ra, fa] = boxes[i], [b, rb, fb] = boxes[j]; if (fa !== fb) continue; if (a.contains(b) || b.contains(a)) continue;
    const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (ox > T.overlapPx && oy > T.overlapPx && !apart(a, b)) add('overlap', a, `overlaps ${desc(b)} by ${Math.round(ox)}x${Math.round(oy)}px`); }
  // 3b a toast never lies over a warning, a referral, the hold card (Critic round 45, F1) or the next step after a counted meal (Critic round 46, F1): measured now, and each time a toast showed in this state (toastWatch)
  { const seen = new Set(), hits = (window.__toastHits || []).concat(window.__toastCover ? window.__toastCover() : []);
    if (!window.__toastCover) out.push({ rule: 'toast-covers', el: '#toast', detail: 'the toast check (toastWatch) is not installed on this page' });
    hits.forEach(x => { const k = x.el + '|' + x.toast; if (seen.has(k)) return; seen.add(k); out.push({ rule: 'toast-covers', el: x.el, detail: x.px ? `${x.px}px of the button under the toast "${x.toast}"` : `${x.lines} text line(s) under the toast "${x.toast}"` }); }); }
  // 4 type size and face
  texty.forEach(e => { const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), fam = cs.fontFamily.toLowerCase();
    const isInput = e.matches('input,textarea,select');
    if (fs < T.minText - 0.01) add('text-too-small', e, `${fs}px < ${T.minText}px`);
    if (/caveat|bradley|cursive/.test(fam.split(',')[0]) && fs < T.minHand - 0.01) add('handwriting-too-small', e, `${fs}px < ${T.minHand}px in a handwriting face`);
    if (/caveat|bradley|cursive/.test(fam.split(',')[0]) && /\d/.test(e.innerText || '') && !e.closest('.scribble')) add('handwriting-figures', e, 'figures set in a handwriting face'); });
  all.filter(e => e.matches('input,textarea,select')).forEach(e => { const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 16) add('input-zoom', e, `${fs}px input: iOS zooms the page on focus below 16px`); });
  // 5 contrast (WCAG 2.2 AA: 4.5:1, 3:1 for large text)
  const rgb = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const mix = (top, bot) => [0, 1, 2].map(i => top[i] * top[3] + bot[i] * (1 - top[3])).concat([1]);
  const bgOf = (e) => { const stack = []; let a = e; while (a) { const cs = getComputedStyle(a); const g = cs.backgroundImage.match(/rgba?\([^)]+\)/g); if (g && /gradient/.test(cs.backgroundImage)) { stack.push({ grad: g.map(rgb) }); break; } const c = rgb(cs.backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } a = a.parentElement; }
    let base = [255, 255, 255, 1]; const last = stack[stack.length - 1]; if (last && last.grad) { return last.grad.map(g => mix(g, base)); } for (let i = stack.length - 1; i >= 0; i--) base = mix(stack[i], base); return [base]; };
  texty.forEach(e => { const cs = getComputedStyle(e); const fg = rgb(cs.color); if (!fg) return; const fs = parseFloat(cs.fontSize), wt = Number(cs.fontWeight) || 400; const large = fs >= 24 || (fs >= 18.66 && wt >= 700);
    const need = large ? T.contrastLarge : T.contrastText; const worst = Math.min(...bgOf(e).map(bg => { const f = mix(fg, bg); const L1 = lum(f), L2 = lum(bg); return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); }));
    if (worst < need - 0.005) add('contrast', e, `${worst.toFixed(2)}:1 < ${need}:1 (${cs.color} at ${fs}px)`); });
  all.filter(e => e.matches('input[placeholder],textarea[placeholder]')).forEach(e => { if (e.value) return; const ph = rgb(getComputedStyle(e, '::placeholder').color); if (!ph) return; const bg = bgOf(e)[0], f = mix(ph, bg); const r = (Math.max(lum(f), lum(bg)) + 0.05) / (Math.min(lum(f), lum(bg)) + 0.05); if (r < T.contrastText - 0.005) add('contrast', e, `placeholder ${r.toFixed(2)}:1 < ${T.contrastText}:1`); });
  // 6 touch targets
  controls.forEach(e => { if (e.matches('input[type=file]')) return; const r = e.getBoundingClientRect(); const inline = e.closest('p') && e.tagName === 'A';
    if (!inline && (r.width < T.target - 0.5 || r.height < T.target - 0.5)) add('target-small', e, `${Math.round(r.width)}x${Math.round(r.height)}px < ${T.target}x${T.target}px`); });
  // 7 every control and image has a name
  controls.forEach(e => { const name = (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.innerText || e.value || e.title || (e.id && document.querySelector(`label[for="${e.id}"]`) ? 'label' : '') || (e.closest('label') ? 'label' : '')).trim(); if (!name) add('no-name', e, 'control has no accessible name'); });
  all.filter(e => e.matches('svg[role=img],img')).forEach(e => { if (!(e.getAttribute('aria-label') || e.getAttribute('alt'))) add('no-name', e, 'image has no text alternative'); });
  // 8 one palette: the journal paper, whatever the phone's dark-mode setting
  const bodyBg = rgb(getComputedStyle(document.body).backgroundColor); if (bodyBg && (Math.abs(bodyBg[0] - T.paper[0]) > 3 || Math.abs(bodyBg[1] - T.paper[1]) > 3 || Math.abs(bodyBg[2] - T.paper[2]) > 3)) add('palette', document.body, `page background ${getComputedStyle(document.body).backgroundColor}, expected the paper colour`);
  // 9 zoom is allowed
  const vm = document.querySelector('meta[name=viewport]'); if (vm && /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(vm.content)) add('zoom-blocked', vm, vm.content);
  // 10 the last thing on the page can scroll clear of the fixed composer and tabs
  if (sc) { const fixedTop = Math.min(...[...document.querySelectorAll('.composer,#tabs')].filter(vis).map(x => x.getBoundingClientRect().top), VH); const prev = sc.scrollTop; sc.scrollTop = sc.scrollHeight;
    const lastEls = [...sc.querySelectorAll('section:not([hidden]) > *')].filter(vis).filter(x => !x.matches('.composer') && !decorative(x)); const last = lastEls[lastEls.length - 1];
    if (last && last.getBoundingClientRect().bottom > fixedTop + 1) add('covered-at-end', last, `ends at ${Math.round(last.getBoundingClientRect().bottom)}px, fixed bar starts at ${Math.round(fixedTop)}px`); sc.scrollTop = prev; }
  return out;
}

// simulated Android text scaling kept across renders (the Builder redraws on every tap): every element's font size and line height grow by
// the factor once; an element that inherits from a grown parent takes the parent's own base, so it is not grown twice
function bigLive(f) { const base = new WeakMap();
  const one = (e) => { if (base.has(e)) return; const cs = getComputedStyle(e), pa = e.parentElement, pb = pa && base.get(pa), pcs = pa && getComputedStyle(pa);
    let fs = parseFloat(cs.fontSize), lh = cs.lineHeight; if (pb && cs.fontSize === pcs.fontSize) fs = pb[0]; if (pb && lh === pcs.lineHeight) lh = pb[1];
    base.set(e, [fs, lh]); e.style.fontSize = fs * f + 'px'; if (lh !== 'normal') e.style.lineHeight = parseFloat(lh) * f + 'px'; };
  const all = [...document.querySelectorAll('body *')], b0 = all.map(e => { const cs = getComputedStyle(e); return [parseFloat(cs.fontSize), cs.lineHeight]; });
  all.forEach((e, i) => { base.set(e, b0[i]); e.style.fontSize = b0[i][0] * f + 'px'; if (b0[i][1] !== 'normal') e.style.lineHeight = parseFloat(b0[i][1]) * f + 'px'; });
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { one(n); n.querySelectorAll('*').forEach(one); } }))).observe(document.body, { childList: true, subtree: true }); }
// simulated Android text scaling: every font size grows by the factor, layout widths stay
function bigText(f) { const els = [...document.querySelectorAll('body *')], sz = els.map(e => { const cs = getComputedStyle(e); return [parseFloat(cs.fontSize), cs.lineHeight]; }); els.forEach((e, i) => { e.style.fontSize = sz[i][0] * f + 'px'; if (sz[i][1] !== 'normal') e.style.lineHeight = parseFloat(sz[i][1]) * f + 'px'; }); }

// A11 coverage comes from the code: every sheet, tab and setup step the app can show needs a state above (BD-93)
const COVER = { sheet: { food: 'sheet-my-food', targets: 'sheet-how-numbers', log: 'sheet-log-ask' }, confirm: ['sheet-data-confirm'], tab: { plate: 'plate-hero', build: 'builder', rescue: 'rescue-entry' } };
function coverage() {
  const app = fs.readFileSync(path.join(ROOT, 'src/v6/app.js'), 'utf8'), names = new Set(STATES.map(s => s[0])), miss = [];
  for (const m of new Set([...app.matchAll(/openSheet\("([a-z]+)"\)/g)].map(m => m[1]))) if (!COVER.sheet[m] || (!ONLY.length && !names.has(COVER.sheet[m]))) miss.push('sheet "' + m + '" has no review state');
  const markup = fs.readFileSync(path.join(ROOT, 'src/v5/markup.html'), 'utf8'), VIEW = { setup: 'setup-1-food', plate: 'plate-hero', build: 'builder', rescue: 'rescue-entry' };
  for (const v of new Set([...markup.matchAll(/id="v-([a-z]+)"/g)].map(m => m[1]))) if (!VIEW[v] || (!ONLY.length && !names.has(VIEW[v]))) miss.push('view "v-' + v + '" has no review state');
  for (const t of Object.keys(COVER.tab)) if (!ONLY.length && !names.has(COVER.tab[t])) miss.push('tab "' + t + '" has no review state');
  // a scripted reply shows only what the engine can write: a Rescue portion is grams only, "\u2248 300 g" (Critic round 39, finding 10)
  for (const m of fs.readFileSync(__filename, 'utf8').matchAll(/portion: '([^'(]*)'/g)) if (!/^(?:\\u2248|\u2248) \d+ g$/.test(m[1])) miss.push('a scripted portion the engine cannot write: "' + m[1] + '"');
  // and a menu place is never shown: the engine sets it to "" (safety round 5), so a scripted reply carries place '' (Critic round 40, finding 6)
  for (const m of fs.readFileSync(__filename, 'utf8').matchAll(new RegExp('\\bplace' + ": '([^']*)'", 'g'))) if (m[1] !== '') miss.push('a scripted menu place the engine cannot write: "' + m[1] + '"');
  const steps = (app.match(/setupGo\(2\)/g) || []).length ? 3 : 0; if (!steps) miss.push('the set-up steps moved: update this check'); if (!ONLY.length && steps && !['setup-1-food', 'setup-2-home', 'setup-3-health'].every(n => names.has(n))) miss.push('a setup step has no review state');
  return miss;
}
// feedback in view: the element exists, starts above the fixed bars (or the sheet bottom) and is not hidden under the masthead
// next-step (A13): after an error, Try again is there where it can help and absent where it cannot, the typed text stays, and the words fit the error
async function stepCheck(p, w) { return p.evaluate((w) => { const out = [];
  (w.has || []).forEach(s => { if (!document.querySelector(s)) out.push(s + ' missing'); });
  (w.hasNot || []).forEach(s => { if (document.querySelector(s)) out.push(s + ' offered where trying again cannot help'); });
  (w.value || []).forEach(([s, v]) => { const e = document.querySelector(s); if (!e || e.value !== v) out.push(s + ' lost what was typed (' + (e ? JSON.stringify(e.value) : 'no box') + ')'); });
  if (w.text && !document.body.innerText.toLowerCase().includes(w.text.toLowerCase())) out.push('the message does not say "' + w.text + '"');
  return out; }, w); }
async function inViewCheck(p, sel) { return p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), bar = document.querySelector('#sheet:not([hidden]),#policy') ? innerHeight : Math.min(...[...document.querySelectorAll('#tabs,.composer')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect().top), innerHeight); return r.top < bar - 40 && r.bottom > 60; }, sel); }
// A12 drill: plant one fault per rule on a ready page and require the review to catch each one (BD-91)
async function drill(b, base) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, colorScheme: 'light' });
  await ctx.addInitScript(s => localStorage.setItem('np6', s), JSON.stringify(seed())); await ctx.addInitScript(TOASTWATCH);
  const p = await ctx.newPage(); await p.goto(base); await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await new Promise(r => setTimeout(r, 600));
  await p.evaluate(() => {
    const v = document.getElementById('v-plate'), mk = (h) => { const d = document.createElement('div'); d.innerHTML = h; v.prepend(d.firstChild); };
    mk('<p style="font-size:10px">planted small text</p>');
    mk('<p style="width:600px;font-size:16px">planted wide box</p>');
    mk('<p style="color:#cfc6b8;background:#F2ECE1;font-size:16px">planted faint text</p>');
    mk('<button style="width:20px;height:20px;font-size:16px">x</button>');
    mk('<button id="planted-noname" style="width:48px;height:48px"></button>');
    mk('<p style="width:80px;height:20px;overflow:hidden;white-space:nowrap;font-size:16px">planted clipped text that runs on</p>');
    mk('<div style="position:relative;height:30px"><span style="font-size:16px">planted under</span><span style="position:absolute;left:0;top:0;font-size:16px">planted over</span></div>');
    mk('<p style="font-family:Caveat;font-size:26px">planted 450 kcal</p>');
    mk('<p style="font-family:Caveat;font-size:18px">planted pencil note</p>');
    mk('<input style="width:90px;font-size:16px" placeholder="planted hint far too long for this box">');
    mk('<input style="width:200px;font-size:14px" aria-label="planted small input">');
    mk('<div style="width:60px;font-size:16px;white-space:nowrap">planted run-on figure 1200 kcal</div>');
    mk('<div style="overflow:hidden;width:180px"><div style="display:grid;grid-template-columns:60px 60px 60px"><div><span style="display:flex;white-space:nowrap;font-size:22px"><span style="display:block">planted nested band</span></span></div><div>a</div><div>b</div></div></div>');
    mk('<button id="mcam" style="min-width:160px;min-height:48px;font-size:16px">Read the menu</button>');   // menu reading was removed (owner, 17 Nov)
    mk('<svg viewBox="0 0 320 40" style="width:160px" role="img" aria-label="planted chart"><text x="4" y="20" style="font-size:12px">planted tiny chart label</text></svg>');
    // a toast over the skipped-meal warning (Critic round 45, F1): the warning note is put where the toast shows
    { const t = document.getElementById('toast'), tr = (t.hidden = false, document.getElementById('toasttxt').textContent = 'planted toast', t.getBoundingClientRect()), w = document.createElement('div');
      w.className = 'note'; w.style.cssText = 'position:fixed;left:16px;right:16px;top:' + Math.round(tr.top) + 'px;font-size:16px;z-index:1'; w.innerHTML = '<p>planted warning: a skipped meal can drop your sugar</p>'; document.body.appendChild(w);
      // and over an answer the reader needs next (Critic round 46, F1)
      const u = document.createElement('div'); u.className = 'unwell'; u.style.cssText = 'position:fixed;left:16px;top:' + Math.round(tr.top) + 'px;z-index:1'; u.innerHTML = '<button style="min-width:120px;min-height:48px;font-size:16px">planted answer button</button>'; document.body.appendChild(u); }
    const last = document.createElement('p'); last.style.cssText = 'font-size:16px;margin-bottom:-600px'; last.textContent = 'planted last line'; v.appendChild(last);
    const ans = document.createElement('p'); ans.id = 'planted-answer'; ans.style.cssText = 'font-size:16px;margin-top:2400px'; ans.textContent = 'planted answer'; v.insertBefore(ans, last);
    document.body.style.background = '#0B1211';
    const m = document.querySelector('meta[name=viewport]'); m.setAttribute('content', m.getAttribute('content') + ',user-scalable=no');
  });
  await new Promise(r => setTimeout(r, 500));   // the planted toast starts at opacity 0; let its entry finish before the audit reads it
  const res = await p.evaluate(audit, C.T); const hidden = !(await inViewCheck(p, '#planted-answer'));
  const step = await stepCheck(p, { has: ['#planted-retry'], hasNot: ['#planted-noname'], value: [['#rin', 'planted dish']], text: 'planted message' }); await ctx.close();
  const has = (rule, txt) => res.some(v => v.rule === rule && (v.el + ' ' + v.detail).includes(txt));
  const want = [['text-too-small', 'planted small text'], ['off-screen', 'planted wide box'], ['overflow-x', 'content'], ['contrast', 'planted faint text'], ['target-small', '"x"'],
    ['no-name', 'planted-noname'], ['text-clipped', 'planted clipped text'], ['overlap', 'planted over'], ['handwriting-figures', 'planted 450 kcal'], ['handwriting-too-small', 'planted pencil note'],
    ['placeholder-clipped', 'planted hint far'], ['input-zoom', 'planted small input'], ['text-overflow', 'planted run-on figure'], ['text-clipped', 'planted nested band'], ['text-too-small', 'chart text'],
    ['covered-at-end', 'planted last line'], ['toast-covers', 'planted warning'], ['toast-covers', 'planted answer button'], ['palette', 'body'], ['zoom-blocked', 'user-scalable'], ['menu-entry', 'mcam']];
  const missed = want.filter(([r, t]) => !has(r, t)).map(([r, t]) => r + ' (' + t + ')');
  if (!hidden) missed.push('feedback-hidden (planted answer)');
  if (step.length !== 4) missed.push('next-step (planted missing retry, offered retry, lost text, wrong message: ' + step.length + ' of 4 caught)');
  return missed;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let srv;
  if (!ONLY.length && !process.argv.includes('--drill')) fs.rmSync(path.join(OUT, 'screens'), { recursive: true, force: true });   // a full run leaves only its own screens
  const miss = coverage(); if (miss.length) { console.error('coverage gaps (A11):\n- ' + miss.join('\n- ')); }
  try { srv = await servers(); } catch (e) { console.error('review could not start:', e.message); process.exit(2); }
  const b = await chromium.launch(), results = [], pageErrors = [];
  if (process.argv.includes('--drill') || QUICK) { const missed = await drill(b, srv.base); if (missed.length) { console.error('drill (A12): planted faults not caught: ' + missed.join(', ')); b.close(); srv.kids.forEach(k => k.kill()); process.exit(2); } else console.log('drill (A12): every planted fault was caught'); if (process.argv.includes('--drill')) { await b.close(); srv.kids.forEach(k => k.kill()); process.exit(0); } }
  const h = {
    settle: async (ms) => { await new Promise(r => setTimeout(r, ms || 500)); },
    plate: async (p) => { await p.waitForSelector('#plate-card:not(.wait)', { timeout: 20000 }); await new Promise(r => setTimeout(r, 700)); },
    slowApi: async (p, ms) => { await p.route('**/api/meals', async r => { await new Promise(x => setTimeout(x, ms)); await r.continue(); }); },
    inView: async (p, sel, what) => { const ok = await inViewCheck(p, sel); if (!ok) (p.__late = p.__late || []).push({ rule: 'feedback-hidden', el: sel, detail: what + ' is not in view after the tap' }); },
    next: async (p, w, what) => { (await stepCheck(p, w)).forEach(d => (p.__late = p.__late || []).push({ rule: 'next-step', el: what, detail: d })); },
    failApi: async (p) => { await p.route('**/api/meals', r => r.fulfill({ status: 502, contentType: 'application/json', body: '{"code":"upstream_error"}' })); },
  };
  const runs = [];
  for (const [w, hgt, label] of VIEWPORTS) for (const scheme of SCHEMES) runs.push({ w, h: hgt, label, scheme, big: 1 });
  for (const [w, hgt] of BIGTEXT) runs.push({ w, h: hgt, label: 'common Android, text 130 %', scheme: 'light', big: C.T.bigText });
  const jobs = []; for (const run of runs) for (const st of STATES) jobs.push([run, st]);
  const one = async ([run, [name, sd, go, pre]]) => {
    const ctx = await b.newContext({ viewport: { width: run.w, height: run.h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: run.scheme, timezoneId: 'Asia/Kolkata', locale: 'en-IN', reducedMotion: 'reduce' });
    await ctx.addInitScript(TOASTWATCH);
    await ctx.addInitScript(([s, now]) => { if (!sessionStorage.getItem('seeded')) { if (s !== 'null') localStorage.setItem('np6', s); sessionStorage.setItem('seeded', '1'); } const D0 = Date; }, [JSON.stringify(sd), NOW]);
    await ctx.clock.install({ time: new Date(NOW) }); await ctx.clock.resume();
    const p = await ctx.newPage(); p.on('pageerror', e => pageErrors.push(name + ': ' + e)); p.on('console', m => { if (m.type() === 'error' && !/favicon|fonts\.g/.test(m.text()) && !(pre && /Failed to load resource/.test(m.text()))) pageErrors.push(name + ': ' + m.text()); });
    let viol = [], err = '';
    try {
      if (pre) await pre(p, h);
      await p.goto(srv.base, { waitUntil: 'domcontentloaded' }); await p.evaluate(() => document.fonts.ready); await h.settle(400);
      await go(p, h, run); if (ERRNOTE[name]) await errRule(p, name);
      if (run.big !== 1 && !p.__bigLive) { await p.evaluate(bigText, run.big); await h.settle(300); }   // a state that scaled the text itself (bigLive) is not scaled twice
      viol = await p.evaluate(audit, C.T); viol = viol.concat(p.__late || []);
      if (run.big !== 1) viol = viol.filter(v => C.BIGTEXT_RULES.includes(v.rule));            // at 130 % only layout breakage counts; sizes and contrast are judged at 100 %
      const dir = path.join(OUT, 'screens', `${run.w}-${run.scheme}${run.big !== 1 ? '-big' : ''}`); fs.mkdirSync(dir, { recursive: true });
      const sheetUp = await p.evaluate(() => document.querySelector('#policy') ? '#policy' : document.querySelector('#sheet:not([hidden]) .sheet-card') ? '#sheet' : '');
      const scrollSel = sheetUp ? sheetUp + ' .sheet-card' : '#scroll';
      const stops = await p.evaluate((sel) => { const s = document.querySelector(sel); if (!s) return [0]; const fid = document.activeElement && document.activeElement.id; if (sel === '#sheet .sheet-card' && fid === 'wipe-keep') return [s.scrollTop];
        // a sheet opened at one question is shown from where it lands (second screen review, R2-B8 122-2)
        const y0 = sel === '#sheet .sheet-card' && /^(body-age|health-kidney|health-preg)$/.test(fid || '') ? s.scrollTop
          : sel === '#policy .sheet-card' && s.scrollTop > 0 ? Math.max(0, s.scrollHeight - 14 * s.clientHeight * 0.9) : 0;   // the policy opened at its end: its last 14 screens, so a narrow phone shows it all between the two states (Critic round 79, E1)
        const n = Math.min(14, Math.ceil((s.scrollHeight - y0) / (s.clientHeight * 0.9))); return [...Array(n).keys()].map(i => y0 + i * s.clientHeight * 0.9); }, scrollSel);
      for (let i = 0; i < stops.length; i++) { await p.evaluate(([sel, y]) => { const s = document.querySelector(sel); if (s) s.scrollTop = y; }, [scrollSel, stops[i]]); await h.settle(150); await p.screenshot({ path: path.join(dir, `${name}-${i + 1}.png`) }); }
    } catch (e) { err = String(e.message || e).split('\n')[0]; if (process.env.NP_DEBUG) console.error(name, run.w, run.big, String(e.stack || e).slice(0, 3000)); }
    // allowed exceptions (each with its reason) in test/ux/allow.json
    viol = viol.filter(v => !C.ALLOW.some(a => a.rule === v.rule && (!a.state || a.state === name) && v.el.includes(a.el)));
    results.push({ state: name, w: run.w, scheme: run.scheme, big: run.big, label: run.label, viol, err });
    await ctx.close();
  };
  const POOL = Number(arg('pool', '4')); let next = 0;
  await Promise.all([...Array(POOL)].map(async () => { while (next < jobs.length) await one(jobs[next++]); }));
  results.sort((a, b) => a.w - b.w || a.scheme.localeCompare(b.scheme) || a.big - b.big || a.state.localeCompare(b.state));
  await b.close(); srv.kids.forEach(k => k.kill());
  // report
  const bad = results.filter(r => r.viol.length || r.err), total = results.reduce((n, r) => n + r.viol.length, 0) + bad.filter(r => r.err).length;
  const byRule = {}; results.forEach(r => r.viol.forEach(v => { (byRule[v.rule] = byRule[v.rule] || []).push(r.state + ' @' + r.w + ' ' + r.scheme + (r.big !== 1 ? ' big' : '') + ': ' + v.el + ' — ' + v.detail); }));
  let md = `# Next Plate surface review\n\nPage: \`${PAGE}\` · ${new Date().toISOString().slice(0, 16)}Z · ${QUICK ? 'gate set' : 'full set'}\nRuns: ${runs.length} (viewport x scheme x text size) · States: ${STATES.length} · Checks: ${results.length}\n\n`;
  md += total ? `**${total} violations.**\n\n` : '**No violations.** Visual review of the screens is still required (docs/ux/UX-CRITERIA.md, part B).\n\n';
  for (const [rule, list] of Object.entries(byRule)) { const uniq = [...new Set(list)]; md += `## ${rule} (${uniq.length}) — ${C.RULES[rule] || ''}\n` + uniq.slice(0, 60).map(x => '- ' + x).join('\n') + (uniq.length > 60 ? `\n- … ${uniq.length - 60} more` : '') + '\n\n'; }
  const errs = results.filter(r => r.err); if (errs.length) md += '## states that could not be reached\n' + errs.map(r => `- ${r.state} @${r.w} ${r.scheme}: ${r.err}`).join('\n') + '\n\n';
  if (pageErrors.length) md += '## page errors\n' + [...new Set(pageErrors)].slice(0, 30).map(x => '- ' + x).join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, 'report.md'), md); fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(results, null, 1));
  console.log(md.split('\n').slice(0, 6).join('\n')); console.log('report:', path.relative(ROOT, path.join(OUT, 'report.md')));
  if (miss.length) md += '## coverage gaps (A11)\n' + miss.map(x => '- ' + x).join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, 'report.md'), md);
  process.exit(total || pageErrors.length || miss.length ? 1 : 0);
})();
