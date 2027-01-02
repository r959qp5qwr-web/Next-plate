/* Next Plate: hosted server. One file for Railway Functions (Bun). The live function runs this file with its code inlined, so a change
   here reaches live only when the function's inlined code is updated at deploy (a deploy step).
   Serves the page and answers /api/<kind> through Google's Gemini API. The key stays here, never in the page.
   This file is only transport, key and limits. The thinking (what a request may contain, the prompt, the reply schema and
   the safety checks) lives in the page's np-core script and is run here unchanged, so a new PAGE_REF updates both.
   Every meal comes from Gemini (spec D1), in grams and kcal (D3), checked by the same core the page runs (np-core).
   Environment:
     GEMINI_API_KEY   key on a project with billing (paid tier: prompts not used to train)
     ACCESS_CODE      the code in the coach's link (?k=<code> or #k=<code>). Without it no AI call is answered (only a local PAGE_FILE run is let through)
     ACCESS_CODE_OLD  optional second code that also opens the app: during a change of code, put the old one here, send the new link, then empty this
     DAILY_ASKS       default 150 - AI calls across all clients per day
     ASKS_PER_PHONE   default 15  - AI calls per phone per day (a random number the phone made; an older page sends none and is counted by connection)
     ASKS_PER_NETWORK default 60  - AI calls per internet connection per day, so a family or a clinic on one Wi-Fi fits
     MODEL            default gemini-3.8-flash; FALLBACK_MODEL default gemini-3.6-flash (tried once on 503/429)
     THINKING         optional: minimal, low, medium or high
     PHOTOS           "off" switches menu photos off (default on)
     EVAL_CODE        optional second code for the quality check (eval/): skips the per-phone and daily counters and returns the raw reply
     PAGE_REF         git commit the page is loaded from (GitHub raw); PAGE_PATH the file in the repo (default hosted/v6/index.min.html);
                      PAGE_FILE loads a local file instead (testing)
     OFFLINE_SHELL    "off" takes the page kept on phones for no signal (/sw.js) off again (default on)
     PAGE_SHA256      optional; the page's SHA-256. Only a page that matches is served, from GitHub or, when it cannot be reached, from a public mirror. Change it with PAGE_REF
     LEGAL_NAME, POSTAL_ADDRESS, GRIEVANCE_OFFICER, PRIVACY_EMAIL
                      the owner's details in the "I agree" words and the Privacy Policy. None of them is in this public repository
     PRIVACY_POLICY_URL  optional: another https address for the Privacy Policy. Left out, the app's own page at /privacy is the one linked
     REQUIRE_LEGAL_CONFIG  "1" on the live service: with one of these details missing, or a stand-in such as "[NAME]" or "TBD" in it, the app does not open, no plate is planned and /health names the settings (NODE_ENV=production does the same)
   Counters live in memory, so a restart resets them. A try that brings the client nothing is given back.
   Sent to Google: meal, time, mode, mood, cuisine, appetite, cooking/ordering, oil, plate ratio, meals eaten today, typed words,
   a menu photo when given, diet, region, leave-outs, age, sex, weight, activity, diabetes or high BP if set.
   Never sent: kidney or pregnancy (fixed referral line, no call), names, phone numbers, the phone's random number. */
const env = (k: string, d: string) => (Bun.env[k] ?? "").trim() || d;
const PAGE_REF = env("PAGE_REF", "main");
const PAGE_FILE = env("PAGE_FILE", "");
const PAGE_PATH = env("PAGE_PATH", "hosted/v6/index.min.html");   // the v6 screens are the release target (Codex re-audit B4)
const PAGE_URL = `https://raw.githubusercontent.com/r959qp5qwr-web/Next-plate/${PAGE_REF}/${PAGE_PATH}`;
const PAGE_SHA = env("PAGE_SHA256", "").toLowerCase();
const MIRROR = `https://cdn.jsdelivr.net/gh/r959qp5qwr-web/Next-plate@${PAGE_REF}/${PAGE_PATH}`;
const sha = (t: string | Uint8Array, as: "hex" | "base64") => new Bun.CryptoHasher("sha256").update(t).digest(as);
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
async function getPage(url: string, mustMatch: boolean): Promise<string> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (!r.ok) { console.error("page fetch", r.status); return ""; }
    const t = await r.text();
    if (!t.includes('<script id="np-core">') || (mustMatch && sha(t, "hex") !== PAGE_SHA)) { console.error("page fetch: not the page asked for"); return ""; }
    return t;
  } catch (e) { console.error("page fetch failed:", String(e)); return ""; }
}
/* The option lists, schemas, prompts and checks live once, in the page's np-core script. It is run here too, once the page is loaded. */
declare const KINDS: string[], plan: (kind: string, body: any) => any;
let PAGE = "", SW = "", HEADERS: Record<string, string> = {};
const fontsOf = (t: string) => [...new Set([...t.matchAll(/url\(fonts\/([a-z-]+)\.woff2\)/g)].map(m => m[1]))];
/* /sw.js keeps the page and its type files on the phone, so the app opens with no signal (F74). The network always comes first: the kept page is used only when there is no answer in four seconds, or an error.
   Only a good page is kept, nothing a person typed or got is in it, and a new page clears the old copy. OFFLINE_SHELL=off takes it off a phone when the app is opened again (the second time at the latest) */
const OFFLINE = env("OFFLINE_SHELL", "on") !== "off";
const shell = (tag: string, fonts: string[]) => `const C="np-${tag}",F=${JSON.stringify(fonts.map(n => `/fonts/${n}.woff2`))};
const good=r=>r&&r.ok&&/^text\\/html/.test(r.headers.get("content-type")||"");
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(C),r=await fetch("/",{cache:"no-store"});if(!good(r))throw new Error("page");await c.put("/",r);await Promise.allSettled(F.map(f=>c.add(f)));await self.skipWaiting();})()));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
async function page(e){const c=await caches.open(C),kept=()=>c.match("/");
 const net=fetch(e.request).then(async r=>{if(good(r)){const k=r.clone();e.waitUntil(c.put("/",k).catch(()=>{}));return r;}return r.type==="opaqueredirect"?r:(r.status>=500&&await kept())||r;});
 net.catch(()=>{});let t;const late=new Promise(r=>{t=setTimeout(r,4000);}).then(kept).then(r=>r||net);
 try{return await Promise.race([net,late]);}catch(x){const r=await kept();if(r)return r;throw x;}finally{clearTimeout(t);}}
async function font(q){const c=await caches.open(C),k=await c.match(q);if(k)return k;const r=await fetch(q);if(r.ok)await c.put(q,r.clone());return r;}
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 if(e.request.mode==="navigate"&&(u.pathname==="/"||u.pathname==="/index.html"))e.respondWith(page(e));else if(F.includes(u.pathname))e.respondWith(font(e.request));});
`;
const UNSHELL = `self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("np-")).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
`;
const FONTS = new Map<string, Uint8Array>();            // the page's own type files, from hosted/v6/fonts at the same commit
const LEGAL: Record<string, string> = { name: "LEGAL_NAME", address: "POSTAL_ADDRESS", officer: "GRIEVANCE_OFFICER", email: "PRIVACY_EMAIL", policy: "PRIVACY_POLICY_URL" };
const OWNER = Object.fromEntries(Object.entries(LEGAL).map(([k, v]) => [k, env(v, "")]));
/* the settings still to fill in, by name: read with the page's own test (an older page, on a rollback, has none: then filled in and no bracket). The policy address may be left out, never wrong */
const fit = (k: string, x: string) => { const ok = (globalThis as any).ownerOK; return typeof ok === "function" ? !!ok(k, x) : !!x && !/[[\]{}<>]/.test(x); };
const lacks = () => Object.keys(LEGAL).filter(k => !(k === "policy" && !OWNER[k]) && !fit(k, OWNER[k])).map(k => LEGAL[k]);
const GATED = env("NODE_ENV", "") === "production" || env("REQUIRE_LEGAL_CONFIG", "") === "1";   // Gemini's second check, 1 Jan 2027: the live app does not open without the owner's details
const shut = () => GATED && !!PAGE && lacks().length > 0;
function openPage(t: string) {
  if (Object.values(OWNER).some(Boolean)) t = t.replace('<script id="np-core">', () => `<script>var NPOWNER=${JSON.stringify(OWNER).replace(/</g, "\\u003c")}</script><script id="np-core">`);
  const open = '<script id="np-core">', a = t.indexOf(open) + open.length;
  (0, eval)(t.slice(a, t.indexOf("</script>", a)));
  // only the page's own scripts run (by their hash), it talks to this site only, and no other site can frame it
  const own = [...t.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${sha(m[1], "base64")}'`).join(" ");
  const old = t.includes("fonts.googleapis.com");       // an older page (a rollback) still loads its fonts from Google
  HEADERS = {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer",
    "content-security-policy": `default-src 'none'; script-src ${own}; style-src 'unsafe-inline'${old ? " https://fonts.googleapis.com" : ""}; font-src 'self' data:${old ? " https://fonts.gstatic.com" : ""}; img-src 'self' data:; connect-src 'self'; worker-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
    "x-frame-options": "DENY", "strict-transport-security": "max-age=31536000", "permissions-policy": "camera=(), microphone=(), geolocation=()",
  };
  PAGE = t; SW = OFFLINE ? shell(sha(t, "hex").slice(0, 12), fontsOf(t)) : UNSHELL;
  console.log("page loaded", PAGE_FILE || PAGE_REF, t.length, "bytes");
  if (shut()) console.error("NOT OPEN: fill in these settings:", lacks().join(", "));
}
async function loadFonts() {
  const names = fontsOf(PAGE);
  const dir = PAGE_FILE ? PAGE_FILE.replace(/[^/]*$/, "") : PAGE_URL.replace(/[^/]*$/, "");
  for (let i = 0; i < 5; i++) {
    for (const n of names) if (!FONTS.has(n)) try {
      if (PAGE_FILE) FONTS.set(n, new Uint8Array(await Bun.file(`${dir}fonts/${n}.woff2`).arrayBuffer()));
      else { const r = await fetch(`${dir}fonts/${n}.woff2`, { signal: AbortSignal.timeout(20_000) }); if (r.ok) FONTS.set(n, new Uint8Array(await r.arrayBuffer())); }
    } catch (e) { console.error("font fetch failed:", n, String(e)); }
    if (names.every(n => FONTS.has(n))) return;
    await wait(5000 * (i + 1));
  }
}
/* GitHub first, then the mirror. With PAGE_SHA256 set, only a copy that matches it is served, from either place, so PAGE_SHA256 changes together with PAGE_REF (also on a rollback). If neither answers, the site stays up with a short "starting" page and keeps trying, in place of going down */
async function load() {
  for (let i = 0; !PAGE; i++) {
    const t = PAGE_FILE ? await Bun.file(PAGE_FILE).text() : await getPage(PAGE_URL, !!PAGE_SHA) || (PAGE_SHA ? await getPage(MIRROR, true) : "");
    if (t) openPage(t); else await wait(Math.min(1500 * (i + 1), 30_000));
  }
  void loadFonts();
}
if (PAGE_FILE) await load(); else await Promise.race([load(), wait(20_000)]);

const MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const MODEL = MODELS.includes(env("MODEL", "")) ? env("MODEL", "") : "gemini-3.8-flash";
const FALLBACK = MODELS.includes(env("FALLBACK_MODEL", "")) ? env("FALLBACK_MODEL", "") : "gemini-3.6-flash";
const THINK = ["minimal", "low", "medium", "high"].includes(env("THINKING", "")) ? env("THINKING", "") : "";
const DAILY = Number(env("DAILY_ASKS", "150"));
const PER_PHONE = Number(env("ASKS_PER_PHONE", "15"));
const PER_NET = Number(env("ASKS_PER_NETWORK", "60"));
const CODES = [env("ACCESS_CODE", ""), env("ACCESS_CODE_OLD", "")].filter(Boolean);
if (!CODES.length) console.error("no ACCESS_CODE is set:", PAGE_FILE ? "a local run, let through" : "AI calls are refused");
const OPEN = env("OPEN_LINK", "") === "on" && CODES.length > 0;
const KEY = env("GEMINI_API_KEY", "");
const PHOTOS = env("PHOTOS", "on") !== "off";
const EVAL = env("EVAL_CODE", "");
const BASE = env("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com");

const MAX_BODY = 32 * 1024, MAX_TEXT = 300;            // the largest request the page makes is a few KB; its longest typed text is 240 letters
const NO_CREDIT = /credits? (?:is|are) depleted|spend(?:ing)? (?:cap|limit)|BILLING_DISABLED/i;   // Google's own words when the project's credit has run out or its cap is reached; an ordinary "too many requests" also names billing and is not one
let credit = true;
const ledger = { day: "", asks: 0, byIp: new Map<string, number>() };   // byIp holds phones ("p:") and connections ("n:")
const spent = (k: string) => ledger.byIp.get(k) ?? 0;
const add = (k: string, w: number) => ledger.byIp.set(k, Math.max(0, spent(k) + w));
/* a string longer than the page can send, anywhere in the request */
const tooLong = (v: any, d = 0): boolean => typeof v === "string" ? v.length > MAX_TEXT : d > 8 ? true : !!v && typeof v === "object" && Object.values(v).some(x => tooLong(x, d + 1));
/* the connection: the address the host's own proxy writes. One home or phone holds a whole IPv6 /64, so those count as one */
function netOf(req: Request, own: string): string {
  const x = (req.headers.get("x-real-ip") ?? "").trim() || (req.headers.get("x-forwarded-for") ?? "").split(",").pop()!.trim() || own;
  if (!x.includes(":") || x.includes(".")) return x;
  const [l, h = ""] = x.toLowerCase().split("::"), a = l.split(":").filter(Boolean), b = h.split(":").filter(Boolean);
  return [...a, ...(x.includes("::") ? Array(Math.max(0, 8 - a.length - b.length)).fill("0") : []), ...b].slice(0, 4).join(":");
}
function roll() { const d = new Date().toISOString().slice(0, 10); if (ledger.day !== d) { ledger.day = d; ledger.asks = 0; ledger.byIp.clear(); } }
/* A phone number or an email a person typed does not go to Google (Gemini's notice check and second check, 1 Jan 2027): an email, an Indian mobile number as it is written, and any run of 8 to 14 digits with spaces, hyphens, dots
   or brackets between them, such as 987 654 3210 or 080-2345 6789. A unit (g, kcal, ml, pm, minutes) speaks only for the amount before it, the last number, of one to four digits: 987 654 3210 200 g keeps the 200 g, 987 654 3210 min keeps
   nothing of the number, and two amounts such as 1200-1500 kcal stay. A clock time at the end stays too: 987 654 3210 9:30 pm keeps 9:30 pm (Gemini, fourth check, 2 Jan 2027). The core has already read the typed words for danger signs when this runs */
const UNIT = /^\s*(?:g|gms?|grams?|kgs?|ml|l|kcals?|cals?|am|pm|mins?|hrs?)(?![a-z])/i, GONE = "[redacted]";
/* three blood sugar readings in a row, "98 110 120", are no phone number: three numbers of two or three digits with only spaces between them, each from 40 to 499 (Gemini, third check, 1 Jan 2027) */
const sugars = (run: string) => /^\d{2,3}\s+\d{2,3}\s+\d{2,3}$/.test(run) && run.split(/\s+/).every(x => +x >= 40 && +x <= 499);
/* an Indian number written in threes and a four, with or without 91 or a 0 before it, and a landline: each is taken out by itself before the run as a whole is judged, so two of them side by side both go (Gemini, fifth check, 2 Jan 2027).
   A number that runs on into a clock time, 987 654 3210:30, is left to the next step */
const INDIAN = /(?<![\d.])(?:(?:\+?91[\s.-]?)?[6-9]\d{2}[\s.-]?\d{3}[\s.-]?\d{4}|0\d{2,4}[\s.-]?\d{3,4}[\s.-]?\d{4})(?!\d|:\d{2})/g;
const size = (s: string) => s.replace(/\D/g, "").length, phone = (n: number) => n >= 8 && n <= 14;
const judged = (run: string, unit: boolean) => {
  if (sugars(run)) return run;
  const last = unit ? (size(run) > 14 ? /[ \t\u00A0().-]+\d+$/ : /[ \t\u00A0().-]+\d{1,4}$/).exec(run) : null;   // over 14 digits it is a number and an amount, however long the amount
  if (last && phone(size(run.slice(0, last.index)))) return GONE + last[0];
  return !phone(size(run)) || unit && /^\d{1,4}[ \t\u00A0-]+\d{1,4}$/.test(run) ? run : GONE; };
const scrub = (t: string) => t.replace(/[^\s"'<>(),;:]+@[^\s"'<>(),;:]+\.[a-z]{2,}/gi, GONE)
  .replace(/(?<![\d.])(?:\+91(?:[\s-]?\d){10}|(?:91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}|[6-9]\d\d-\d{3}-\d{4})(?!\d)/g, GONE)
  .replace(INDIAN, GONE)
  .replace(/(?<!\w)\+?\(?\d(?:[ \t\u00A0().-]{0,3}\d)+/g, (run, at, all) => {
    const next = all.slice(at + run.length, at + run.length + 12), clock = (/^:\d{2}(?!\d)/.test(next) ? /[ \t\u00A0().-]+\d{1,2}$/ : /^\s*[ap]m(?![a-z])/i.test(next) ? /[ \t\u00A0()-]+\d{1,2}\.\d{2}$/ : /$^/).exec(run);
    return clock ? judged(run.slice(0, clock.index), false) + clock[0] : judged(run, UNIT.test(next)); });
/* Google's own short code for an error, such as INVALID_ARGUMENT. Its message can hold words a person typed, so it is never written to the log */
const codeOf = (body: string) => /"status":\s*"([A-Z_]{3,40})"/.exec(body)?.[1] ?? "no code";
const json = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function gemini(prompt: string, schema: any, image: string | null, signal: AbortSignal): Promise<{ ok: true; data: any } | { ok: false; code: string; status: number; free: boolean }> {
  const parts: any[] = [{ text: prompt }];
  if (image) parts.push({ inline_data: { mime_type: "image/jpeg", data: image } });
  const payload = {
    contents: [{ role: "user", parts }],
    generationConfig: { responseMimeType: "application/json", responseSchema: schema, maxOutputTokens: 16384, temperature: 0.7, ...(THINK ? { thinkingConfig: { thinkingLevel: THINK } } : {}) },
  };
  let up!: Response;
  try {
    for (const m of MODEL === FALLBACK ? [MODEL, MODEL] : [MODEL, FALLBACK]) {
      up = await fetch(`${BASE}/v1beta/models/${m}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(payload), signal });
      if (up.status !== 503 && up.status !== 429) break;
      const why = await up.text().catch(() => "");
      if (NO_CREDIT.test(why)) { credit = false; console.error("GOOGLE CREDIT HAS RUN OUT: add credit in AI Studio. No plate can be planned until then."); return { ok: false, code: "not_set_up", status: 503, free: true }; }
      console.error("gemini busy:", up.status, m); up = new Response(why, { status: up.status });
      await wait(1200);
    }
  } catch (e) { console.error("gemini fetch failed:", (e as Error)?.name || "error"); return { ok: false, code: "upstream_error", status: 502, free: false }; }
  const body = await up.text().catch(() => "");
  if (!up.ok) {
    console.error("gemini error:", up.status, codeOf(body));
    if (NO_CREDIT.test(body)) { credit = false; return { ok: false, code: "not_set_up", status: 503, free: true }; }
    return { ok: false, code: up.status === 429 || up.status === 503 ? "busy" : "upstream_error", status: up.status === 429 || up.status === 503 ? 429 : 502, free: true };
  }
  credit = true;
  let j: any; try { j = JSON.parse(body); } catch { return { ok: false, code: "upstream_error", status: 502, free: false }; }
  const c = j?.candidates?.[0], text = (c?.content?.parts ?? []).filter((p: any) => typeof p?.text === "string" && !p.thought).map((p: any) => p.text).join("");
  if (j?.usageMetadata) console.log("usage", JSON.stringify(j.usageMetadata), c?.finishReason);
  try { return { ok: true, data: JSON.parse(text) }; } catch { console.error("unparsed reply", c?.finishReason, text.length, "letters"); return { ok: false, code: "unparsed", status: 502, free: false }; }   // the length only: the words can name a dish or a condition
}

async function handle(kind: string, req: Request, ip: string) {
  if (!PAGE) return json(503, { code: "busy" });
  if (shut()) return json(503, { code: "not_set_up" });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return json(413, { code: "bad_request" });
  let body: any;
  try { const raw = await req.text(); if (raw.length > MAX_BODY) return json(413, { code: "bad_request" }); body = JSON.parse(raw); } catch { return json(400, { code: "bad_request" }); }
  const isEval = !!EVAL && body?.key === EVAL;
  if (!isEval && !CODES.length && !PAGE_FILE) return json(503, { code: "not_set_up" });
  if (!isEval && CODES.length && !CODES.includes(body?.key)) return json(401, { code: "bad_key" });
  if (tooLong(body)) return json(400, { code: "bad_request" });
  const pl = plan(kind, body);                       // the core validates the request and builds the prompt
  if (pl.error) return json(400, { code: pl.error });
  if (pl.reply) return json(200, pl.reply);          // answered without the model (referral states)
  if (!KEY) return json(503, { code: "not_set_up" });
  let image: string | null = null;
  if (typeof body?.image === "string") {
    if (!pl.image || !PHOTOS) return json(400, { code: "photos_off" });
    if (body.image.length > 1_600_000 || !/^[A-Za-z0-9+/=]+$/.test(body.image)) return json(400, { code: "bad_image" });
    image = body.image;
  }
  // Counted per phone (its random number) and per connection. The phone's number can be made up, so the connection's count and the day's count still hold.
  const phone = typeof body?.phone === "string" && /^[a-z0-9]{12,40}$/.test(body.phone) ? "p:" + body.phone : "", net = "n:" + ip;
  const w = typeof pl.weight === "number" ? pl.weight : 1;        // small follow-ups (one-tap changes, a logged meal) use a quarter of an ask
  if (!isEval) {
    roll();
    if (ledger.asks >= DAILY) return json(429, { code: "limit_day" });
    if (phone && spent(phone) >= PER_PHONE) return json(429, { code: "limit_day" });   // the words the page shows for it: "You have used today's new plates"
    if (spent(net) >= (phone ? PER_NET : PER_PHONE)) return json(429, { code: "limit_ip" });
    ledger.asks += w; add(net, w); if (phone) add(phone, w);
  }
  const day = ledger.day;
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 90_000);
  req.signal.addEventListener("abort", () => ctrl.abort());
  const t0 = Date.now();
  const prompt = scrub(pl.prompt), r = await gemini(prompt, pl.schema, image, ctrl.signal);
  clearTimeout(timer);
  if (!r.ok) {
    // the client got nothing, so the try is given back, unless the phone itself broke off. The day's count goes back only when Google did not run (nothing was paid for)
    if (!isEval && ledger.day === day && !req.signal.aborted) { add(net, -w); if (phone) add(phone, -w); if (r.free) ledger.asks = Math.max(0, ledger.asks - w); }
    return json(r.status, { code: r.code });
  }
  const out = pl.check(r.data, { live: true });
  const gone = Object.values(out.dropped || {}).reduce((a: number, x: any) => a + (Number(x) || 0), 0);   // how many plates were left out, never why: a reason can name a condition
  console.log(kind, out.status, out.meals ? out.meals.length : "", gone ? gone + " left out" : "", Date.now() - t0, "ms");
  return json(200, isEval ? { ...out, raw: r.data, prompt, ms: Date.now() - t0 } : out);
}

const NOTOPEN = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Next Plate</title><body style="margin:0;padding:40px 24px;background:#F2ECE1;color:#1D1A16;font:18px/27px Georgia,serif"><p>Next Plate is not open yet.</p></body></html>';
const STARTING = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="60"><title>Next Plate</title><body style="margin:0;padding:40px 24px;background:#F2ECE1;color:#1D1A16;font:18px/27px Georgia,serif"><p>Next Plate is starting. This page opens by itself in a minute or two.</p></body></html>';
Bun.serve({
  port: Number(env("PORT", "3000")),
  idleTimeout: 120,
  maxRequestBodySize: 2 * MAX_BODY,
  async fetch(req, srv) {
    const url = new URL(req.url);
    if (req.method === "POST" && url.pathname.startsWith("/api/")) { const kind = url.pathname.slice(5); if (!PAGE || KINDS.includes(kind)) return handle(kind, req, netOf(req, srv.requestIP(req)?.address || "?")); }
    if (req.method === "GET" && url.pathname === "/health") return json(PAGE && !shut() ? 200 : 503, { ok: !!PAGE && !shut(), model: MODEL, ai: !!KEY, code: CODES.length > 0, credit, owner: !!PAGE && !lacks().length, gate: GATED, ...(PAGE && lacks().length ? { missing: lacks() } : {}), page: PAGE_FILE ? "file" : PAGE_REF });
    if (req.method === "GET" && url.pathname === "/sw.js" && SW) return new Response(SW, { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
    const font = req.method === "GET" && /^\/fonts\/([a-z-]+)\.woff2$/.exec(url.pathname);
    if (font && FONTS.has(font[1])) return new Response(FONTS.get(font[1])!, { headers: { "content-type": "font/woff2", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
    const home = req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html"), policy = req.method === "GET" && url.pathname === "/privacy";
    if ((home || policy) && shut()) return new Response(NOTOPEN, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    // the Privacy Policy, for anyone, with no code: the page itself, which opens on it (src/v6/policy.js). While the owner's details are missing there is none to show
    if (policy && PAGE) return lacks().length ? new Response(null, { status: 302, headers: { location: "/", "cache-control": "no-store" } }) : new Response(PAGE, { headers: HEADERS });
    // OPEN_LINK=on: the plain address opens the app for anyone (owner, 27 Dec: "let's just use the normal link"). The limits still hold.
    if (OPEN && PAGE && home && url.searchParams.get("k") !== CODES[0] && /text\/html/.test(req.headers.get("accept") ?? ""))   // a page being opened, not the kept copy being fetched: a phone cannot open a kept copy that was redirected
      return new Response(null, { status: 302, headers: { location: "/?k=" + encodeURIComponent(CODES[0]), "cache-control": "no-store" } });
    if (home || policy)
      return PAGE ? new Response(PAGE, { headers: HEADERS }) : new Response(STARTING, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "60" } });
    return new Response("Not found", { status: 404 });
  },
});
console.log("Next Plate on", env("PORT", "3000"), "model", MODEL, "ai", !!KEY);
