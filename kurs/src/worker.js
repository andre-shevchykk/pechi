// Сайт курсу "Груба своїми руками" на Cloudflare Workers (безкоштовний тариф).
// Сторінки віддає Workers Assets (папка public/), цей код обробляє /api/* і /media/*.
// D1 (DB): учні й сесії. R2 (MEDIA): зашифровані HLS-уроки lessons/<n>/{index.m3u8,seg*.ts,enc.key}.

import SCHEMA from '../schema.sql';
import { PLANS, LESSONS, hashPassword, safeEqual, genPassword, randomToken, signMedia, mediaUrl, rewritePlaylist, bunnyEmbedUrl, parseCookies } from './lib.js';

const SESSION_TTL_S = 30 * 24 * 3600;
const MEDIA_LINK_TTL_S = 4 * 3600;
const DAY = 24 * 3600 * 1000;

const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
};
const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { ...SEC, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
const text = (status, body) => new Response(body, { status, headers: { ...SEC, 'Content-Type': 'text/plain; charset=utf-8' } });

function cookie(token, maxAge) {
  return `sid=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
function publicUser(u) {
  return { email: u.email, name: u.name, plan: u.plan, planTitle: PLANS[u.plan]?.title, role: u.role, consultHoursLeft: u.consult_hours };
}
async function readJson(req) {
  try { return await req.json(); } catch { return {}; }
}

/** {user} або {error} */
async function authenticate(req, env) {
  const token = parseCookies(req.headers.get('Cookie')).sid;
  if (!token) return { error: 'no_session' };
  const uid = token.split('.')[0];
  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(uid).first();
  if (!user) return { error: 'no_session' };
  if (user.blocked) return { error: 'blocked' };
  if (!user.session_token) return { error: 'no_session' };
  if (!safeEqual(user.session_token, token)) return { error: 'other_device' };
  if (Date.now() - user.session_created > SESSION_TTL_S * 1000) return { error: 'expired' };
  return { user };
}

async function login(req, env) {
  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  const now = Date.now();
  await env.DB.prepare('DELETE FROM login_attempts WHERE ts < ?').bind(now - 15 * 60 * 1000).run();
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ?').bind(ip).first();
  if (n >= 10) return json(429, { error: 'too_many' });
  await env.DB.prepare('INSERT INTO login_attempts (ip, ts) VALUES (?, ?)').bind(ip, now).run();

  const b = await readJson(req);
  const email = String(b.email || '').trim().toLowerCase();
  const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  if (!user) { await hashPassword(String(b.password || '')); return json(401, { error: 'bad_credentials' }); }
  const { hash } = await hashPassword(String(b.password || ''), user.salt);
  if (!safeEqual(hash, user.hash)) return json(401, { error: 'bad_credentials' });
  if (user.blocked) return json(403, { error: 'blocked' });

  const deviceId = String(b.deviceId || '').slice(0, 64) || 'unknown';
  if (user.role !== 'admin' && user.session_token && user.session_device !== deviceId) {
    await env.DB.prepare('DELETE FROM device_switches WHERE user_id = ? AND ts < ?').bind(user.id, now - 30 * DAY).run();
    await env.DB.prepare('INSERT INTO device_switches (user_id, ts) VALUES (?, ?)').bind(user.id, now).run();
    const { c } = await env.DB.prepare('SELECT COUNT(*) AS c FROM device_switches WHERE user_id = ?').bind(user.id).first();
    if (c > Number(env.MAX_DEVICE_SWITCHES || 4)) {
      await env.DB.prepare('UPDATE users SET blocked = 1, session_token = NULL WHERE id = ?').bind(user.id).run();
      return json(403, { error: 'blocked' });
    }
  }
  const token = `${user.id}.${randomToken()}`;
  await env.DB.prepare('UPDATE users SET session_token = ?, session_device = ?, session_ua = ?, session_created = ?, session_last = ? WHERE id = ?')
    .bind(token, deviceId, (req.headers.get('User-Agent') || '').slice(0, 200), now, now, user.id).run();
  await env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
  return json(200, { user: publicUser(user) }, { 'Set-Cookie': cookie(token, SESSION_TTL_S) });
}

async function createUser(env, { email, name = '', plan = 'video', role = 'student' }) {
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Невірний email');
  if (!PLANS[plan]) throw new Error('Невідомий тариф');
  const exists = await env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first();
  if (exists) throw new Error('Такий email вже є');
  const password = genPassword();
  const { salt, hash } = await hashPassword(password);
  const id = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO users (id, email, name, plan, role, salt, hash, consult_hours, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, email, String(name).slice(0, 100), plan, role, salt, hash, PLANS[plan].consultHours, Date.now()).run();
  return { id, password };
}

async function adminList(env) {
  const { results } = await env.DB.prepare(`SELECT u.*, (SELECT COUNT(*) FROM device_switches d WHERE d.user_id = u.id AND d.ts > ?) AS sw FROM users u ORDER BY created_at DESC`).bind(Date.now() - 30 * DAY).all();
  return results.map(u => ({ ...publicUser(u), id: u.id, blocked: !!u.blocked, deviceSwitches30d: u.sw,
    device: u.session_token ? { ua: u.session_ua || '', lastSeen: u.session_last } : null }));
}

async function handleApi(req, env, url) {
  const p = url.pathname;
  if (p === '/api/plans') return json(200, { plans: PLANS, lessons: LESSONS });
  if (p === '/api/login' && req.method === 'POST') return login(req, env);
  // Перший запуск: поки адміна немає, будь-хто з адресою сайту може створити його один раз.
  if (p === '/api/setup') {
    const admin = await env.DB.prepare("SELECT 1 FROM users WHERE role = 'admin' LIMIT 1").first();
    if (req.method === 'GET') return json(200, { needed: !admin });
    if (admin) return json(403, { error: 'already_done' });
    const b = await readJson(req);
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(400, { error: 'Невірний email' });
    if (password.length < 10) return json(400, { error: 'Пароль має бути не коротший за 10 символів' });
    const { salt, hash } = await hashPassword(password);
    const id = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO users (id, email, name, plan, role, salt, hash, consult_hours, created_at) SELECT ?, ?, 'Адмін', 'support', 'admin', ?, ?, 0, ? WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin')")
      .bind(id, email, salt, hash, Date.now()).run();
    return json(200, { ok: true });
  }
  if (p === '/api/logout' && req.method === 'POST') {
    const a = await authenticate(req, env);
    if (a.user) await env.DB.prepare('UPDATE users SET session_token = NULL WHERE id = ?').bind(a.user.id).run();
    return json(200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
  }

  const a = await authenticate(req, env);
  if (a.error) return json(401, { error: a.error });
  const user = a.user;
  const plan = PLANS[user.plan];

  if (p === '/api/me') return json(200, { user: publicUser(user), lessons: LESSONS.filter(l => plan.lessons.includes(l.id)) });
  if (p === '/api/heartbeat' && req.method === 'POST') {
    await env.DB.prepare('UPDATE users SET session_last = ? WHERE id = ?').bind(Date.now(), user.id).run();
    return json(200, { ok: true });
  }

  let m = p.match(/^\/api\/lessons\/(\d+)\/play$/);
  if (m) {
    const id = Number(m[1]);
    if (!LESSONS.some(l => l.id === id) || !plan.lessons.includes(id)) return json(403, { error: 'no_access' });
    const bunnyId = env[`BUNNY_VIDEO_${id}`];
    if (env.BUNNY_LIBRARY_ID && env.BUNNY_TOKEN_KEY && bunnyId) {
      return json(200, { kind: 'bunny', url: await bunnyEmbedUrl(env.BUNNY_LIBRARY_ID, bunnyId, env.BUNNY_TOKEN_KEY), watermark: user.email });
    }
    const head = env.MEDIA && await env.MEDIA.head(`lessons/${id}/index.m3u8`);
    if (!head) return json(404, { error: 'no_video' });
    return json(200, { kind: 'hls', url: await mediaUrl(env.APP_SECRET, user.session_token, id, 'index.m3u8', MEDIA_LINK_TTL_S), watermark: user.email });
  }

  if (p.startsWith('/api/admin/')) {
    if (user.role !== 'admin') return json(403, { error: 'forbidden' });
    if (p === '/api/admin/users' && req.method === 'GET') return json(200, { users: await adminList(env) });
    if (p === '/api/admin/users' && req.method === 'POST') {
      const b = await readJson(req);
      try {
        const { password } = await createUser(env, b);
        return json(200, { user: { email: String(b.email).trim().toLowerCase() }, password });
      } catch (e) { return json(400, { error: e.message }); }
    }
    m = p.match(/^\/api\/admin\/users\/([\w-]+)\/(unblock|reset-password|hours)$/);
    if (m && req.method === 'POST') {
      const [, id, action] = m;
      const u = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(id).first();
      if (!u) return json(404, { error: 'not_found' });
      let password;
      if (action === 'unblock') {
        await env.DB.batch([
          env.DB.prepare('UPDATE users SET blocked = 0, session_token = NULL WHERE id = ?').bind(id),
          env.DB.prepare('DELETE FROM device_switches WHERE user_id = ?').bind(id),
        ]);
      }
      if (action === 'reset-password') {
        password = genPassword();
        const { salt, hash } = await hashPassword(password);
        await env.DB.prepare('UPDATE users SET salt = ?, hash = ?, session_token = NULL WHERE id = ?').bind(salt, hash, id).run();
      }
      if (action === 'hours') {
        const b = await readJson(req);
        await env.DB.prepare('UPDATE users SET consult_hours = ? WHERE id = ?').bind(Math.max(0, Math.floor(Number(b.hours) || 0)), id).run();
      }
      return json(200, { ok: true, password });
    }
  }
  return json(404, { error: 'not_found' });
}

async function handleMedia(req, env, url) {
  const m = url.pathname.match(/^\/media\/(\d+)\/([A-Za-z0-9_.-]+)$/);
  if (!m || req.method !== 'GET') return text(404, 'not found');
  const a = await authenticate(req, env);
  if (a.error) return json(401, { error: a.error });
  const user = a.user;
  const [, id, file] = m;
  if (!PLANS[user.plan].lessons.includes(Number(id))) return text(403, 'no access');
  const exp = Number(url.searchParams.get('e'));
  const sig = url.searchParams.get('s') || '';
  if (!exp || exp < Date.now() / 1000 || !safeEqual(sig, await signMedia(env.APP_SECRET, user.session_token, id, file, exp))) {
    return text(403, 'bad link');
  }
  const key = `lessons/${id}/${file === 'key' ? 'enc.key' : file}`;
  const obj = env.MEDIA && await env.MEDIA.get(key);
  if (!obj) return text(404, 'not found');
  const headers = { ...SEC, 'Cache-Control': 'private, no-store' };
  if (file === 'index.m3u8') {
    const body = await rewritePlaylist(await obj.text(), env.APP_SECRET, user.session_token, id, MEDIA_LINK_TTL_S);
    return new Response(body, { headers: { ...headers, 'Content-Type': 'application/vnd.apple.mpegurl' } });
  }
  headers['Content-Type'] = file === 'key' ? 'application/octet-stream' : 'video/mp2t';
  return new Response(obj.body, { headers });
}

// Секрет для підписів: з APP_SECRET або (якщо не задано) генерується один раз і зберігається в D1.
// Таблиці створюються самі при першому запиті (CREATE TABLE IF NOT EXISTS).
let cachedSecret = null, migrated = false;
async function migrate(env) {
  if (migrated) return;
  const stmts = SCHEMA.replace(/--.*$/gm, '').split(';').map(x => x.trim()).filter(Boolean);
  await env.DB.batch(stmts.map(q => env.DB.prepare(q)));
  migrated = true;
}
async function ensureSecret(env) {
  await migrate(env);
  if (env.APP_SECRET) return env.APP_SECRET;
  if (cachedSecret) return cachedSecret;
  await env.DB.prepare("INSERT OR IGNORE INTO config (key, value) VALUES ('app_secret', ?)").bind(randomToken(32)).run();
  const row = await env.DB.prepare("SELECT value FROM config WHERE key = 'app_secret'").first();
  return (cachedSecret = row.value);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/media/')) {
      env = { ...env, APP_SECRET: await ensureSecret(env) };
    }
    try {
      if (url.pathname.startsWith('/api/')) return await handleApi(req, env, url);
      if (url.pathname.startsWith('/media/')) return await handleMedia(req, env, url);
    } catch (e) {
      console.error(e);
      return json(500, { error: 'server' });
    }
    return env.ASSETS.fetch(req);
  },
};
