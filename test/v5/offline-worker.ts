// The script that keeps the page on the phone for no signal (/sw.js, F74), run here with a stand-in phone cache and network: only a good answer is kept, the copy
// is tied to the page (a new page clears the old copy), and OFFLINE_SHELL=off takes it away. The browser side is in test/ux/wave1-screens.js (offline).
// Three planted faults are put into a copy of the script, and each must be seen.   usage: bun test/v5/offline-worker.ts   (a few seconds; exit 1 on any failure)
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
process.chdir(join(import.meta.dir, '../..')); const W = mkdtempSync(join(tmpdir(), 'np-sw-')), kids: any[] = []; let port = 4420 + Math.floor(Math.random() * 100);
const up = async (env: any) => { const p = port++; kids.push(Bun.spawn(['bun', 'src/v5/server.ts'], { env: { ...process.env, GEMINI_API_KEY: 'mock', ACCESS_CODE: 'a', PAGE_FILE: 'hosted/v6/index.min.html', PORT: String(p), ...env }, stdout: 'ignore', stderr: 'ignore' }));
  for (let i = 0; i < 80; i++) { try { const r = await fetch(`http://localhost:${p}/sw.js`); if (r.ok) return { p, sw: await r.text() }; } catch {} await Bun.sleep(100); } throw new Error('no /sw.js'); };
const page2 = join(W, 'page2.html'); writeFileSync(page2, readFileSync('hosted/v6/index.min.html', 'utf8').replace('</body>', '<!-- another build --></body>'));
const [a, b, a2, off] = await Promise.all([up({}), up({ PAGE_FILE: page2 }), up({}), up({ OFFLINE_SHELL: 'off' })]); kids.forEach(k => k.kill());
const html = (s: number, t = 'page') => () => new Response(t, { status: s, headers: { 'content-type': 'text/html; charset=utf-8' } }), type = (s: number) => () => new Response('type', { status: s, headers: { 'content-type': 'font/woff2' } });
/* one phone: its caches, a network that answers as told, and the script's own listeners */
function phone(code: string, stores = new Map<string, Map<string, Response>>()) {
  const on: any = {}, net: any = { '/': html(200) }, key = (q: any) => new URL(typeof q === 'string' ? q : q.url, 'http://np.test').pathname; let gone = false;
  const go = async (q: any) => { const f = net[key(q)] || (/^\/fonts\//.test(key(q)) ? type(200) : null); if (!f) throw new TypeError('no signal'); return f(); };
  const open = async (n: string) => { if (!stores.has(n)) stores.set(n, new Map()); const m = stores.get(n)!; return { put: async (q: any, r: Response) => { m.set(key(q), r); }, match: async (q: any) => m.get(key(q))?.clone(), add: async (q: any) => { const r = await go(q); if (!r.ok) throw new TypeError('bad'); m.set(key(q), r); } }; };
  const self = { addEventListener: (k: string, f: any) => { on[k] = f; }, skipWaiting: async () => {}, registration: { unregister: async () => { gone = true; } } };
  new Function('self', 'caches', 'fetch', 'location', 'setTimeout', code)(self, { open, keys: async () => [...stores.keys()], delete: async (k: string) => stores.delete(k) }, go, { origin: 'http://np.test' }, (f: any, ms: number) => setTimeout(f, ms / 100));
  const fire = async (k: string, x: any = {}) => { const w: any[] = []; let out: any; on[k]?.({ ...x, waitUntil: (p: any) => w.push(p), respondWith: (p: any) => { out = p; } }); const r = out && await out.catch((e: any) => e); const all = await Promise.allSettled(w); return { r, failed: all.some(z => z.status === 'rejected') }; };
  return { net, stores, gone: () => gone, install: () => fire('install'), activate: () => fire('activate'), visit: () => fire('fetch', { request: { method: 'GET', url: 'http://np.test/', mode: 'navigate' } }), type: (n: string) => fire('fetch', { request: { method: 'GET', url: `http://np.test/fonts/${n}.woff2`, mode: 'no-cors' } }) }; }
const text = async (r: any) => r instanceof Response ? r.clone().text() : String(r), keptPage = async (h: any) => { for (const m of h.stores.values()) if (m.get('/')) return m.get('/')!.clone().text(); return ''; };
async function rules(sw: string, sw2: string, swOff: string) { const bad: string[] = [], T = (n: string, ok: boolean) => { if (!ok) bad.push(n); };
  const name = (s: string) => /const C="(np-[0-9a-f]{12})"/.exec(s)?.[1]; T('the copy is named after the page it holds: another build, another name; the same build, the same name', !!name(sw) && name(sw) !== name(sw2) && name(sw) === name(a2.sw) || sw !== a.sw && !!name(sw) && name(sw) !== name(sw2));
  let h = phone(sw); h.net['/'] = html(500, 'broken'); T('an error page is not kept at the start', (await h.install()).failed && !(await keptPage(h)));
  h = phone(sw); h.net['/'] = html(200, 'one'); await h.install(); await h.activate(); T('a good page is kept', await keptPage(h) === 'one');
  h.net['/'] = html(503, 'broken'); let v = await h.visit(); T('an error later: the kept page is shown and stays', await text(v.r) === 'one' && await keptPage(h) === 'one');
  h.net['/'] = html(404, 'nothing here'); await h.visit(); T('a "not found" page never takes its place', await keptPage(h) === 'one');
  h.net['/'] = () => new Response('sign in', { status: 200, headers: { 'content-type': 'text/plain' } }); await h.visit(); T('nor an answer that is not a page', await keptPage(h) === 'one');
  h.net['/'] = html(200, 'two'); v = await h.visit(); T('the network comes first, and a good page takes its place', await text(v.r) === 'two' && await keptPage(h) === 'two');
  delete h.net['/']; v = await h.visit(); T('no signal: the kept page', await text(v.r) === 'two');
  const f = /"\/fonts\/([a-z0-9-]+)\.woff2"/i.exec(sw)?.[1] || 'x', g = phone(sw); g.net[`/fonts/${f}.woff2`] = type(500); await g.install(); await g.type(f); T('a type file that failed is not kept', ![...g.stores.values()].some(m => m.has(`/fonts/${f}.woff2`)));
  const n = phone(sw2, h.stores); n.net['/'] = html(200, 'new build'); await n.install(); await n.activate(); T('a new build clears the old copy', n.stores.size === 1 && await keptPage(n) === 'new build');
  const o = phone(swOff, n.stores); await o.install(); await o.activate(); T('switched off: the copy and the script are gone', o.stores.size === 0 && o.gone()); return bad; }
const now = await rules(a.sw, b.sw, off.sw); now.forEach(x => console.log('FAIL', x)); let bad = now.length;
const plant = (n: string, x: string, y: string) => { if (!a.sw.includes(x)) { bad++; console.log('FAIL planted fault not placed: ' + n); return null; } return [n, a.sw.split(x).join(y), b.sw.split(x).join(y)] as const; };
for (const q of [plant('any answer is kept', 'const good=r=>r&&r.ok&&', 'const good=r=>r&&'), plant('a failed type file is kept', 'if(r.ok)await c.put', 'await c.put'), plant('old copies stay', 'x!==C', 'false')]) { if (!q) continue; const r = await rules(q[1], q[2], off.sw); if (!r.length) bad++; console.log(`${r.length ? 'ok  ' : 'FAIL'} planted fault seen: ${q[0]}${r.length ? ' (' + r[0] + ')' : ''}`); }
console.log(bad ? bad + ' FAILED' : 'the offline script: 11 rules hold, 3 planted faults seen'); process.exit(bad ? 1 : 0);
