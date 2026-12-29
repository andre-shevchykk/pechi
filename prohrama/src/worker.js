// Сервер програми: вхід за кодом і прості документи (справи, інструменти, пости, цифри) у D1.
const COLS = ['tasks', 'tools', 'posts', 'stats'];
const DAY = 864e5, SESSION = 400 * DAY, WINDOW = 15 * 60e3, MAX_FAILS = 10, ITER = 20000;
const SQL = [
  'CREATE TABLE IF NOT EXISTS docs (col TEXT, id TEXT, data TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (col, id))',
  'CREATE TABLE IF NOT EXISTS users (name TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, name TEXT NOT NULL, exp INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS fails (ip TEXT NOT NULL, at INTEGER NOT NULL)',
];
let ready;
const init = db => (ready ??= db.batch(SQL.map(s => db.prepare(s))).catch(e => { ready = undefined; throw e; }));
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function kdf(code, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ITER }, k, 256));
}
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const HEAD = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' };
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...HEAD, ...h } });
const page = (body, status = 200) => new Response(`<!DOCTYPE html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Коди для входу</title><style>body{font:20px/1.4 system-ui;margin:0;padding:24px;background:#a8331b;color:#fff;max-width:480px}input,button{font:inherit;width:100%;box-sizing:border-box;min-height:60px;border:0;border-radius:12px;padding:0 14px;margin:6px 0 18px}button{background:#ffb800;font-weight:800;color:#1d1a18}a{color:#fff}</style>${body}</html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'", ...HEAD } });

async function body(req) {
  const t = await req.text();
  if (t.length > 200000) return null;
  try { return JSON.parse(t); } catch { return null; }
}
async function user(req, db) {
  const m = /(?:^|;\s*)s=([0-9a-f]{64})/.exec(req.headers.get('Cookie') || '');
  if (!m) return null;
  const r = await db.prepare('SELECT name FROM sessions WHERE hash=? AND exp>?').bind(await sha(m[1]), Date.now()).first();
  return r?.name ?? null;
}
async function login(req, db) {
  const ip = req.headers.get('CF-Connecting-IP') || '-', now = Date.now();
  await db.prepare('DELETE FROM fails WHERE at<?').bind(now - WINDOW).run();
  const f = await db.prepare('SELECT COUNT(*) n FROM fails WHERE ip=?').bind(ip).first();
  if (f.n >= MAX_FAILS) return json({ error: 'many' }, 429);
  // спробу рахуємо до перевірки, щоб паралельні запити не обходили ліміт
  await db.prepare('INSERT INTO fails (ip, at) VALUES (?, ?)').bind(ip, now).run();
  const code = String((await body(req))?.code ?? '').trim();
  if (code.length < 6 || code.length > 64) return json({ error: 'code' }, 403);
  const { results } = await db.prepare('SELECT * FROM users').all();
  let who = null;
  for (const u of results) if (same(await kdf(code, u.salt), u.hash)) who = u.name;
  if (!who) return json({ error: 'code' }, 403);
  const t = rnd(32);
  await db.batch([
    db.prepare('DELETE FROM fails WHERE ip=?').bind(ip),
    db.prepare('DELETE FROM sessions WHERE exp<?').bind(now),
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').bind(await sha(t), who, now + SESSION),
  ]);
  return json({ name: who }, 200, { 'Set-Cookie': `s=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION / 1000}` });
}
async function setup(req, db) {
  const n = await db.prepare('SELECT COUNT(*) n FROM users').first();
  if (n.n) return page('<h1>Коди вже створені</h1><p><a href="/">Відкрити програму</a></p>', req.method === 'POST' ? 409 : 200);
  if (req.method !== 'POST') return page('<h1>Придумай два коди</h1><p>Від 6 цифр або букв. Не рік народження і не 123456.</p><form method="post"><label>Твій код<input name="a" minlength="6" maxlength="64" required autocomplete="off"></label><label>Код для тата<input name="t" minlength="6" maxlength="64" required autocomplete="off"></label><button>Зберегти</button></form>');
  const f = new URLSearchParams(await req.text()), a = (f.get('a') || '').trim(), t = (f.get('t') || '').trim();
  if ([a, t].some(c => c.length < 6 || c.length > 64) || a === t) return page('<h1>Коди мають бути різні, від 6 знаків</h1><p><a href="/setup">Ще раз</a></p>', 400);
  const rows = [];
  for (const [name, code] of [['Andre', a], ['Тато', t]]) { const salt = rnd(16); rows.push(db.prepare('INSERT INTO users VALUES (?, ?, ?)').bind(name, salt, await kdf(code, salt))); }
  await db.batch(rows);
  return page('<h1>Готово</h1><p><a href="/">Відкрити програму</a></p>');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), db = env.DB, p = url.pathname, m = req.method;
    if (p !== '/setup' && !p.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (m !== 'GET') { const o = req.headers.get('Origin'); if (o !== url.origin) return json({ error: 'origin' }, 403); }
    try {
      await init(db);
      if (p === '/setup') return await setup(req, db);
      if (p === '/api/login' && m === 'POST') return await login(req, db);
      const who = await user(req, db);
      if (!who) return json({ error: 'login' }, 401);
      if (p === '/api/all' && m === 'GET') {
        const out = Object.fromEntries(COLS.map(c => [c, []]));
        const { results } = await db.prepare('SELECT col, id, data FROM docs').all();
        for (const r of results) out[r.col]?.push({ ...JSON.parse(r.data), id: r.id });
        return json(out);
      }
      const d = /^\/api\/doc\/([a-z]+)\/([\w%.-]{1,80})$/.exec(p);
      if (d && COLS.includes(d[1])) {
        const id = decodeURIComponent(d[2]);
        if (m === 'DELETE') { await db.prepare('DELETE FROM docs WHERE col=? AND id=?').bind(d[1], id).run(); return json({ ok: 1 }); }
        if (m === 'PUT') {
          const v = await body(req);
          if (!v || typeof v !== 'object' || Array.isArray(v)) return json({ error: 'data' }, 400);
          await db.prepare('INSERT INTO docs VALUES (?1, ?2, ?3, ?4) ON CONFLICT (col, id) DO UPDATE SET data=?3, at=?4').bind(d[1], id, JSON.stringify(v), Date.now()).run();
          return json({ ok: 1 });
        }
      }
      return json({ error: 'not found' }, 404);
    } catch (e) { console.error(e); return json({ error: 'server' }, 500); }
  },
};
