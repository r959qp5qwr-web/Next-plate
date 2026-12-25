// Runs one or both lists of checks in package.json ("gates"), four at a time, the slowest first (owner, 25 Dec: "FAST BUILD LOOP").
//   fast-gate: on every build. The page clients open, the food rules, the medicine size, the holds, the Wave 1 screens and the server limits. Under 3 minutes.
//   frozen-text-gate: only when the frozen typed-word code (src/v6/engine.js, the typed lists in src/v5/core.js), the food-word lists in src/v5/core.js, or the
//   store and two-tab code in src/v6/app.js is changed. About an hour. It also repeats the fast checks on the two pages clients do not open.
// usage: node test/gate.js fast-gate [frozen-text-gate]   (AT_ONCE=<n>; exit 1 when any check fails; a failed check's FAIL lines are printed)
const cp = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '..');
const G = require('../package.json').gates, names = process.argv.slice(2), bad = names.filter(n => !G[n]);
if (!names.length || bad.length) { console.error('usage: node test/gate.js ' + Object.keys(G).join(' | ')); process.exit(2); }
// seconds each takes by itself, only to start the slow ones first
const SLOW = { 'two-tabs': 1600, 'gap-net': 1100, compose: 870, 'guard-touch': 600, regress: 500, 'fail-diff': 330, 'hold-browser': 240, carve: 210, 'typed-order': 100, 'server-limits': 93, 'hold-kp': 75, 'wave1-gaps': 66, 'toast-browser': 55, recorded: 51, 'typed-months': 46, notice: 36, inject: 34, check: 27, 'wave1-screens': 25, 'typed-meds': 21, 'phone-states': 16, held: 16 };
const cost = c => SLOW[(/([\w-]+)\.[jt]s\b/.exec(c) || [])[1]] || 10;
const todo = names.flatMap(n => G[n]).sort((a, b) => cost(b) - cost(a)), total = todo.length, t0 = Date.now(), s = t => Math.round((Date.now() - t) / 1000);
let busy = 0, failed = 0;
const next = () => {
  while (busy < Number(process.env.AT_ONCE || 4) && todo.length) {
    const c = todo.shift(), t = Date.now(); let out = ''; busy++;
    const k = cp.spawn('bash', ['-c', c], { cwd: ROOT }), take = d => { out = (out + d).slice(-200000); };
    k.stdout.on('data', take); k.stderr.on('data', take);
    k.on('close', rc => { busy--; if (rc) failed++; console.log(`${rc ? 'FAIL' : 'ok  '} ${String(s(t)).padStart(4)} s  ${c}`); if (rc) { const l = out.trim().split('\n'), f = l.flatMap((x, i) => /^\s*FAIL/.test(x) ? l.slice(i, i + 3) : []); console.log((f.length ? f.slice(0, 24).concat(l.slice(-1)) : l.slice(-12)).join('\n')); } next(); });
  }
  if (!busy && !todo.length) { console.log(`${names.join(' and ')}: ${total - failed} of ${total} passed, ${s(t0)} s`); process.exit(failed ? 1 : 0); }
};
next();
