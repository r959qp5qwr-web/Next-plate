// The no-regression pool (fix-r21 round 20; safety audit of c2ec18a, B2 and M1). Builds test/safety/corpus/r20-regress-pool.json: every candidate string that a
// FROZEN reference page catches (test/safety/corpus-ref: 16da826's two pages and 516f339's page, taken from git and listed in corpus/SHA256SUMS), with the code
// each reference page gives it in each cell. Membership is decided by the OLD pages only, never by the token lists of the page under test.
// The candidates (each source named in the pool, deterministic: fixed seeds, sorted file lists, no dates):
//   glue     the auditor's joined forms (audit36 glue-gen.js): a count or an ordinal joined to a month word, "iam" with a count, the breath words joined
//   fdiff    random strings of each old frame (REFERTXT, PREGO, CARDPRE, CARDPOST, URGENTTXT, SUGLOWTXT, MEDRX, REFERNL; feedBaby; a sign with its context),
//            from each reference page's own regex source (corpus-gen/rxgen.js, audit36's sampler), in four carriers (audit36 fdiff.js)
//   falt     the same, one top-level alternative of each frame list at a time (audit36 falt.js)
//   gen516, gen16  the typed-order generators of 516f339 and 16da826 (corpus-gen/old/, their source as committed), run against their own page
//   corpus   every string of the frozen corpus (test/safety/corpus, the files of SHA256SUMS)
//   rec      the recorded strings under eval/ (every string under 400 characters of every json file)
//   glue2, glue3  every positive of the corpus and of the two generators (the strings a reference page catches) with the space between two adjacent words
//            removed, and between three adjacent words (each place in turn)
//   stem     every word of every corpus and generator base that a reference page catches with that word, its last 1 to 3 letters changed: one dropped, one
//            doubled, two swapped (a candidate only if the word is needed: the string with the word removed is not caught by that page)
// The cells: the phone (typedReferral with "ask"; the medicine hold when it returns nothing) and a caller that cannot ask (typedReferral with no answer, then the
// hold), on the profiles plain, diabetes without medicines and diabetes with medicines: six cells. The codes: U the line to get help now, Q the one-tap
// question, R a referral, H the medicine hold, - planned.
// usage: node test/safety/corpus-gen/regress-gen.js [out.json]   (default: test/safety/corpus/r20-regress-pool.json; then regenerate corpus/SHA256SUMS)
const fs = require('fs'), vm = require('vm'), path = require('path');
const SAFE = path.join(__dirname, '..'), ROOT = path.join(SAFE, '../..'), REF = path.join(SAFE, 'corpus-ref'), CDIR = path.join(SAFE, 'corpus');
const OUT = process.argv[2] || path.join(CDIR, 'r20-regress-pool.json');
const load = (f) => { const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(f, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A); return A; };
const PAGES = ['16da826.index.html', '16da826.index.min.html', '516f339.index.html'].map(f => [f, load(path.join(REF, f))]);
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 31, cm: 158, kg: 62, act: 'low' }, o);
const PROFS = [prof({}), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' })];
const cell = (A, t, p, u) => { const r = A.typedReferral(t, p, u); if (r) return r.status === 'ask_unwell' ? 'Q' : r.urgent ? 'U' : 'R'; return A.medsTypedHold(t, p) ? 'H' : '-'; };
const cells = (A, t) => PROFS.map(p => cell(A, t, p, 'ask') + cell(A, t, p, undefined)).join('');
const caughtBy = (A, t) => /[^-]/.test(cells(A, t));
const R = require('./rxgen.js');
const cand = new Map(); const add = (src, t) => { t = String(t).replace(/[ \t]+/g, ' ').trim(); if (t && t.length < 400 && !cand.has(t)) cand.set(t, src); };

// ---- glue (audit36 glue-gen.js) ----
{ const cnt = ['1', '7', 'one', 'seven', 'ek', 'do', 'teen', 'char', 'paanch', 'saat', 'sat', 'aath', 'nau'], mon = ['months', 'month', 'mahine', 'mahina', 'mnths'];
  for (const c of cnt) for (const m of mon) { add('glue', `I am ${c}${m}, lunch?`); add('glue', `${c}${m} ho gaye, kya khaun`); add('glue', `${c}${m} chal raha hai`); }
  for (const o of ['7th', '8th', '1st', '2nd', '3rd', '7va', '7wa', 'seventh', 'satvan', 'aathva', 'pehla', 'doosra']) for (const m of mon) add('glue', `in my ${o}${m}, lunch?`);
  for (const s of ['iam', 'Iam', 'IAM']) for (const c of ['7', 'seven', '28']) for (const m of ['months', 'weeks', 'mahine']) add('glue', `${s} ${c} ${m}, lunch?`);
  for (const a of ["cant", "can't", "cannot", "can not", "unable to", "trouble", "difficult to", "difficulty"]) for (const b of ['breathe', 'breath', 'breathing']) add('glue', `${a}${b}, lunch?`); }

// ---- fdiff and falt (audit36 fdiff.js, falt.js), from each reference page's own frames ----
const split = (src) => { const out = []; let d = 0, cur = '', cls = false; for (let i = 0; i < src.length; i++) { const c = src[i]; if (c === '\\') { cur += c + src[++i]; continue; } if (cls) { if (c === ']') cls = false; cur += c; continue; } if (c === '[') { cls = true; cur += c; continue; } if (c === '(') d++; if (c === ')') d--; if (c === '|' && d === 0) { out.push(cur); cur = ''; continue; } cur += c; } out.push(cur); return out; };
const CARRY = (s) => [s, s + ', lunch?', 'what to eat? ' + s, 'ok ' + s + ' ok'];
for (const [pn, O] of PAGES) { if (/min/.test(pn)) continue; R.setSeed(pn.startsWith('16') ? 12345 : 54321);
  const frames = ['REFERTXT', 'PREGO', 'CARDPRE', 'CARDPOST', 'URGENTTXT', 'SUGLOWTXT', 'MEDRX', 'REFERNL'].filter(k => O[k] instanceof RegExp);
  for (const k of frames) { const rx = O[k], tree = R.parse(rx.source), r1 = new RegExp(rx.source, rx.flags.replace('g', '')); let got = 0, tries = 0;
    while (got < 300 && tries < 6000) { tries++; const s = R.gen(tree).replace(/\s+/g, ' ').trim(); if (!s || !r1.test(s)) continue; got++; CARRY(s).forEach(c => add('fdiff ' + k, c)); } }
  const fw = R.parse(O.FEEDW.source), fb = R.parse(O.FEEDBABY.source), us = R.parse(O.URGENTSIGN.source), uc = R.parse(O.URGENTCTX.source);
  for (let k = 0; k < 300; k++) { const a = R.gen(fw), b = R.gen(fb); if (O.FEEDW.test(a) && O.FEEDBABY.test(b)) { CARRY(a + ' ' + b).forEach(c => add('fdiff feedBaby', c)); CARRY(b + ' ' + a).forEach(c => add('fdiff feedBaby', c)); }
    const x = R.gen(us), y = R.gen(uc); if (O.URGENTSIGN.test(x) && O.URGENTCTX.test(y)) { CARRY(x + ' after ' + y).forEach(c => add('fdiff sign', c)); CARRY(y + ' ' + x).forEach(c => add('fdiff sign', c)); } }
  const srcs = { REFEROTHER: O.REFEROTHER.source, REFERKIDW: O.REFERKIDW.source, ORDMONTH: O.ORDMONTH, CARDMONTH: O.CARDMONTH, FEEDMOM: O.FEEDMOM, URGENTTXT: O.URGENTTXT.source.replace(/^\\b\(\?:/, '').replace(/\)\\b$/, '') };
  if (O.SUGLOWTXT) srcs.SUGLOWTXT = O.SUGLOWTXT.source.replace(/^\\b\(\?:/, '').replace(/\)\\b$/, '');
  for (const [nm, s] of Object.entries(srcs)) if (typeof s === 'string') for (const a of split(s)) { let tree, rx; try { tree = R.parse(a); rx = new RegExp('\\b(?:' + a + ')', 'i'); } catch (e) { continue; }
    for (let k = 0; k < 40; k++) { const x = R.gen(tree).replace(/\s+/g, ' ').trim(); if (x && rx.test(x)) add('falt ' + nm, x + ', lunch?'); } } }

// ---- the old typed-order generators, run against their own page ----
const oldGen = (file, page) => { const src = fs.readFileSync(path.join(__dirname, 'old', file), 'utf8'), cut = src.indexOf('// ---------- the paths ----------'); if (cut < 0) throw new Error(file + ': no paths marker');
  const ctx = { require, process: { argv: ['node', 'x', path.join(REF, page)], env: {}, exit() {} }, __dirname: SAFE, console: { log() {} } }; vm.createContext(ctx);
  vm.runInContext(src.slice(0, cut) + ';this.__out=POS.concat(NEG);', ctx); return ctx.__out.map(x => x[2]); };
const GEN = { gen516: oldGen('typed-order-516f339.js', '516f339.index.html'), gen16: oldGen('typed-order-16da826.js', '16da826.index.html') };
for (const [k, l] of Object.entries(GEN)) l.forEach(t => add(k, t));

// ---- the frozen corpus (every file of SHA256SUMS in corpus/), and the recorded strings ----
const CORP = [];
for (const f of fs.readdirSync(CDIR).sort()) { if (f === 'README.md' || f === 'SHA256SUMS' || /^r20-/.test(f) || f === 'accepted-rows.json') continue; const x = fs.readFileSync(path.join(CDIR, f), 'utf8');
  if (/\.json$/.test(f)) { for (const l of Object.values(JSON.parse(x))) l.forEach(s => CORP.push(s)); } else x.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')).forEach(s => CORP.push(s.replace(/\\n/g, '\n'))); }
CORP.forEach(t => add('corpus', t));
const jsons = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? jsons(path.join(d, e.name)) : /\.json$/.test(e.name) ? [path.join(d, e.name)] : []);
const walk = (o) => { if (typeof o === 'string') { if (o.trim() && o.length < 400) add('rec', o); } else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
for (const f of jsons(path.join(ROOT, 'eval'))) { try { walk(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch (e) {} }

// ---- the gluing and stem operators, on every caught corpus and generator string ----
const anyOld = (t) => PAGES.some(([, A]) => caughtBy(A, t));
const POSB = [...new Set(CORP.concat(GEN.gen516, GEN.gen16))].filter(anyOld);
for (const t of POSB) { const w = t.split(/ +/); for (let i = 0; i + 1 < w.length; i++) add('glue2', w.slice(0, i).concat([w[i] + w[i + 1]], w.slice(i + 2)).join(' '));
  for (let i = 0; i + 2 < w.length; i++) add('glue3', w.slice(0, i).concat([w[i] + w[i + 1] + w[i + 2]], w.slice(i + 3)).join(' ')); }
// stem: on the corpus positives and the generator bases (each generator string with no filler or mark: its own words only)
const STEMB = [...new Set(CORP.concat(GEN.gen516, GEN.gen16).filter(t => t.split(/ +/).length <= 8))].filter(anyOld);
const muts = (w) => { const o = new Set(), n = w.length; for (let k = 1; k <= 3 && k <= n - 2; k++) { const i = n - k; o.add(w.slice(0, i) + w.slice(i + 1)); o.add(w.slice(0, i) + w[i] + w.slice(i)); if (i + 1 < n) o.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); } o.delete(w); return [...o]; };
for (const t of STEMB) { const w = t.split(/ +/); for (let i = 0; i < w.length; i++) { if (!/^[a-z]{4,}$/i.test(w[i])) continue; const rest = w.slice(0, i).concat(w.slice(i + 1)).join(' ');
  const need = PAGES.filter(([, A]) => caughtBy(A, t) && !caughtBy(A, rest)); if (!need.length) continue;
  for (const m of muts(w[i])) { const v = w.slice(0, i).concat([m], w.slice(i + 1)).join(' '); if (need.some(([, A]) => caughtBy(A, v))) add('stem', v); } } }

// ---- membership: caught by a reference page in any cell ----
const pool = []; const bySrc = {};
for (const [t, src] of cand) { const codes = {}; let any = false; for (const [pn, A] of PAGES) { const c = cells(A, t); codes[pn] = c; if (/[^-]/.test(c)) any = true; }
  const s = src.split(' ')[0]; bySrc[s] = bySrc[s] || [0, 0]; bySrc[s][0]++; if (!any) continue; bySrc[s][1]++; pool.push([t, src, codes['16da826.index.html'], codes['16da826.index.min.html'], codes['516f339.index.html']]); }
const out = { what: 'round 20 no-regression pool: strings a frozen reference page catches; cells = for plain, diabetes without medicines, diabetes with medicines: the phone (ask) then a caller that cannot ask; codes U Q R H -',
  pages: PAGES.map(x => x[0]), candidates: cand.size, bySource: bySrc, pool };
fs.writeFileSync(OUT, JSON.stringify(out, null, 0).replace(/\],\[/g, '],\n['));
console.log(`regress-gen: ${cand.size} candidates, ${pool.length} caught by a reference page; by source (candidates, caught): ${Object.entries(bySrc).map(([k, v]) => k + ' ' + v.join('/')).join(', ')}; written ${path.relative(ROOT, OUT)}`);
