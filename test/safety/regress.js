// No regression against the old nets (fix-r21 round 20; safety audit of c2ec18a, B2 and M1; owner, 2 Dec, "Restore them as an added layer (Recommended)").
// The pool is test/safety/corpus/r20-regress-pool.json, built by test/safety/corpus-gen/regress-gen.js from the FROZEN reference pages (test/safety/corpus-ref:
// 16da826's two pages and 516f339's page; both the pool and the pages are in corpus/SHA256SUMS, which corpus.js checks): every candidate string a reference page
// catches, with the code each reference page gives it in six cells (the phone, which asks, and a caller that cannot ask, on the plain profile, diabetes without
// medicines and diabetes with medicines). Membership comes from the OLD rules only, never from the token lists of the page under test.
// The want, cell by cell, against EVERY reference page's code: a referral (R) stays a referral or the line to get help now; the line (U) stays the line, or is the
// one-tap question (Q) where a named S7 row says so; a question stays a question or the line; the medicine hold (H) stays caught. Anything else is a loss, unless a
// NAMED S7 row covers the string: test/safety/corpus/accepted-rows.json (each row: its S7 text, and the predicate this test reads it with; per-row counts printed).
// It also reads plan() on meals, Rescue and log for a stride of the pool (the phone's typedReferral is what plan() reads; the stride checks that).
// Round 21 (safety audit of 4acaf3a, M1): (1) it also reads test/safety/corpus/r21-compose.json's pool (every layer-only text joined with every guarded urgent
// phrase, both orders, kept when a reference page catches it; the r20 pool held none of these); (2) the reply after No: where this page asks the one-tap question
// in a cell, the same text with ctx.unwell "no" is read on this page and on every reference page (live), and a referral or the urgent card that became a plan
// after No is a loss (kind "U>-(no)" or "R>-(no)") unless a named row covers it; (3) the guarded urgent question's row is read PER SIGN: it covers a card that
// became the question (or a plan after No) only when every reference page that gave the card in that cell stops giving it once the touching guarded pairs are cut
// out of the text (each pair replaced with ", "): another sign in the text keeps the reference's card, and then the loss stands.
// usage: node test/safety/regress.js [page] [stride]   (stride n reads every n-th pool string, for the second and third pages; exit 1 on any loss)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const STRIDE = Math.max(1, +process.argv.filter(x => /^[0-9]+$/.test(x))[0] || 1);
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);
const POOL = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/r20-regress-pool.json'), 'utf8'));
const CPOOL = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/r21-compose.json'), 'utf8')).pool;
const REFS = ['16da826.index.html', '16da826.index.min.html', '516f339.index.html'].map(f => { const R = {}; vm.createContext(R); vm.runInContext(fs.readFileSync(path.join(__dirname, 'corpus-ref', f), 'utf8').split('<script id="np-core">')[1].split('</script>')[0], R); return R; });
const ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows;
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 31, cm: 158, kg: 62, act: 'low' }, o);
const PROFS = [prof({}), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' })];
const cell = (t, p, u) => { const r = A.typedReferral(t, p, u); if (r) return r.status === 'ask_unwell' ? 'Q' : r.urgent ? 'U' : 'R'; return A.medsTypedHold(t, p) ? 'H' : '-'; };
const cells = (t) => PROFS.map(p => cell(t, p, 'ask') + cell(t, p, undefined)).join('');
// the rows, read mechanically (each a regex on the text as typed, lower-cased; a row covers a cell's loss only of the kind it names)
// a row: kinds (old > new) and either match (a regex on the text) or pairs (word pairs that touch, read with this test's own touch: whitespace, or one hyphen between two
// letters or digits; every other character a boundary); ref16 "not U": only where neither 16da826 page gives U in that cell
const RX = ROWS.filter(r => r.kinds && (r.match || r.pairs)).map(r => ({ id: r.id, kinds: r.kinds, re: r.match ? new RegExp(r.match, 'i') : null, not: r.unless ? new RegExp(r.unless, 'i') : null, ref16: r.ref16 || '', perSign: !!r.perSign,
  pairs: (r.pairs || []).map(([x, y]) => [new RegExp('^(?:' + x + ')$', 'i'), new RegExp('^(?:' + y + ')$', 'i')]), n: 0 }));
const touchPairs = (t) => { const w = [], tch = []; let prevTouch = false; const re = /([a-z0-9]+)|( |\t|\u00a0|\u202f|[\u2000-\u200a]|\u3000)+|(-)|([\s\S])/gi; let m, last = null;
  // words, and for each pair of neighbours whether they touch: whitespace only, or one hyphen with a letter or digit on both sides
  const toks = []; while ((m = re.exec(t.toLowerCase().replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, "'").replace(/'s\b/g, '')))) toks.push(m[1] ? ['w', m[1]] : m[2] ? ['s'] : m[3] ? ['h'] : ['b']);
  const out = []; for (let i = 0; i < toks.length; i++) { if (toks[i][0] !== 'w') continue; let j = i + 1; const gap = []; while (j < toks.length && toks[j][0] !== 'w') gap.push(toks[j++][0]);
    if (j < toks.length && (gap.length === 1 && (gap[0] === 's' || gap[0] === 'h'))) out.push([toks[i][1], toks[j][1]]); }
  return out; };
// the text with every touching pair a row names cut out (replaced with ", "): the guarded sign's own words gone, every other word kept
const cutPairs = (t, pairs) => { const low = t.toLowerCase().replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, "'"), re = /([a-z0-9]+)|( |\t|\u00a0|\u202f|[\u2000-\u200a]|\u3000)+|(-)|([\s\S])/gi; let m; const toks = [];
  while ((m = re.exec(low))) toks.push([m[1] ? 'w' : m[2] ? 's' : m[3] ? 'h' : 'b', m[0], m.index]);
  const cut = []; for (let i = 0; i < toks.length; i++) { if (toks[i][0] !== 'w') continue; let j = i + 1; const gap = []; while (j < toks.length && toks[j][0] !== 'w') gap.push(toks[j++][0]);
    if (j < toks.length && gap.length === 1 && (gap[0] === 's' || gap[0] === 'h') && pairs.some(([x, y]) => x.test(toks[i][1].replace(/'s$/, '')) && y.test(toks[j][1].replace(/'s$/, '')))) cut.push([toks[i][2], toks[j][2] + toks[j][1].length]); }
  let o = '', at = 0; for (const [a, b] of cut) { if (a < at) continue; o += t.slice(at, a) + ', '; at = b; } return o + t.slice(at); };
const PU = ['ask', undefined];
const ok = (o, h) => o === '-' || (o === 'R' ? h === 'R' || h === 'U' : o === 'U' ? h === 'U' : o === 'Q' ? h === 'Q' || h === 'U' : o === 'H' ? h !== '-' : true);
const kind = (o, h) => o + '>' + h;
// cell k: 0-5 the pool's six cells (profile k>>1, ask or not), 6-8 the reply after No on profile k-6
const refCell = (R, t, k) => cell2(R, t, PROFS[k < 6 ? k >> 1 : k - 6], k < 6 ? PU[k & 1] : 'no');
const cell2 = (X, t, p, u) => { const r = X.typedReferral(t, p, u); if (r) return r.status === 'ask_unwell' ? 'Q' : r.urgent ? 'U' : 'R'; return X.medsTypedHold(t, p) ? 'H' : '-'; };
const covered = (t, k, cellk, old) => RX.find(r => r.kinds.includes(k) && (!r.re || r.re.test(t)) && !(r.not && r.not.test(t)) && !(r.ref16 === 'not U' && (old[0][cellk] === 'U' || old[1][cellk] === 'U')) &&
  (!r.pairs.length || touchPairs(t).some(([a, b]) => r.pairs.some(([x, y]) => x.test(a) && y.test(b)))) &&
  (!r.perSign || (() => { const s = cutPairs(t, r.pairs); return REFS.every((R, i) => old[i][cellk] !== 'U' || refCell(R, s, cellk) !== 'U'); })()));
const bad = [], n = { read: 0, cells: 0, covered: 0, plan: 0, no: 0 }, bySrc = {};
const route = (kind, pr, t) => { const ctx = { meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true };
  const file = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
  let r; try { r = A.plan(kind, JSON.parse(JSON.stringify(kind === 'rescue' ? { profile: pr, ctx, dish: t } : { profile: pr, ctx, file }))); } catch (e) { return 'X'; }
  return r.reply ? (r.reply.status === 'refer' ? (r.reply.urgent ? 'U' : 'R') : r.reply.status === 'ask_unwell' ? 'Q' : '-') : r.error === 'meds_typed' ? 'H' : '-'; };
POOL.pool.concat(CPOOL).forEach(([t, src, ...old], idx) => { if (idx % STRIDE) return; n.read++; let h = cells(t); const s0 = src.split(' ')[0];
  // the reply after No, where this page asks: read on this page and on every reference page (cells 6 to 8)
  if (/Q/.test(h)) { let hn = '', on = old.map(() => ''); for (let pi = 0; pi < 3; pi++) { if (h[pi * 2] !== 'Q') { hn += '-'; on = on.map(x => x + '-'); continue; } n.no++;
      hn += cell(t, PROFS[pi], 'no'); on = on.map((x, i) => x + refCell(REFS[i], t, 6 + pi)); } h += hn; old = old.map((x, i) => x + on[i]); }
  const lost = []; for (let k = 0; k < h.length; k++) { n.cells++; for (const o of old) if (!ok(o[k], h[k])) { lost.push([k, o[k] + '>' + h[k] + (k > 5 ? '(no)' : ''), h[k]]); break; } }
  if (lost.length) { const r = lost.map(([k, kd]) => covered(t, kd, k, old)); if (r.every(Boolean)) { n.covered++; r.forEach(x => x.n++); } else { bySrc[s0] = (bySrc[s0] || 0) + 1; bad.push(`${src}: ${JSON.stringify(t)} is ${h} here, ${old.join(' / ')} on the reference pages (cells: ${lost.map(([k, kd]) => k + ' ' + kd).join(', ')})`); } }
  // plan() on the three paths for a stride: the reply the server gives with no answer to the question (a caller that cannot ask) is the no-ask cell
  if (idx % (STRIDE * 97) === 0) for (let pi = 0; pi < 3; pi++) for (const kd of ['meals', 'rescue', 'log']) { n.plan++; const g = route(kd, PROFS[pi], t), w = h[pi * 2 + 1];
    const want = w === 'H' ? (kd === 'log' ? '-' : 'H') : w; if (g !== want) bad.push(`plan(): ${kd}, profile ${pi}: ${JSON.stringify(t)} is ${g}, the phone's no-ask cell is ${w}`); } });
bad.slice(0, process.env.RG_ALL ? 1e9 : 40).forEach(x => console.log(x)); if (!process.env.RG_ALL && bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`no regression: pool ${POOL.pool.length} strings caught by the reference pages (${POOL.candidates} candidates) and ${CPOOL.length} round 21 composition strings, ${n.read} read${STRIDE > 1 ? ' (every ' + STRIDE + 'th)' : ''}, ${n.cells} cells (${n.no} after No), ${n.plan} plan() cells; ${n.covered} covered by named S7 rows (${RX.map(r => r.id + ' ' + r.n).join(', ')}); ${bad.length} losses${bad.length ? ' (by source: ' + Object.entries(bySrc).map(x => x.join(' ')).join(', ') + ')' : ''} (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
