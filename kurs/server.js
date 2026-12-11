// Прототип сайту курсу "Груба своїми руками" (Садиба Анатолія).
// Без залежностей: тільки вбудовані модулі Node.js (>=20).
//
// Що вміє:
//  - вхід за email + паролем (паролі видає адмін після оплати);
//  - ОДНА активна сесія на акаунт: новий вхід викидає попередній пристрій;
//    часті зміни пристроїв (> MAX_DEVICE_SWITCHES за 30 днів) блокують акаунт до перевірки адміном;
//  - відео віддається як зашифрований HLS (AES-128): ключ і сегменти видаються
//    тільки активній сесії, посилання підписані HMAC і прив'язані до сесії;
//  - режим Bunny Stream: якщо задані BUNNY_LIBRARY_ID і BUNNY_TOKEN_KEY,
//    плеєр отримує підписане embed-посилання Bunny (рекомендовано для продакшну);
//  - водяний знак з email учня поверх плеєра (робить це клієнт, див. public/kurs.html);
//  - тарифи: відеокурс / з супроводом майстра (години) / мала група.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const MEDIA = path.join(ROOT, 'media');
const DB_FILE = process.env.DB_FILE || path.join(ROOT, 'data', 'db.json');
const PORT = Number(process.env.PORT || 8080);
const SECRET = process.env.APP_SECRET || loadOrCreateSecret();
const COOKIE_SECURE = process.env.COOKIE_SECURE === '1';
const MAX_DEVICE_SWITCHES = Number(process.env.MAX_DEVICE_SWITCHES || 4);
const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;
const MEDIA_LINK_TTL_S = 4 * 3600;

export const PLANS = {
  video: { title: 'Відеокурс', lessons: [1, 2, 3, 4, 5], consultHours: 0, group: false },
  support: { title: 'Відеокурс + супровід майстра Анатолія', lessons: [1, 2, 3, 4, 5], consultHours: 5, group: false },
  group: { title: 'Мала група', lessons: [1, 2, 3, 4, 5], consultHours: 2, group: true },
};

export const LESSONS = [
  { id: 1, title: 'Проєкт грубки і матеріали', about: 'Порядовка, розміри під кімнату, яка цегла і глина, скільки чого купити.' },
  { id: 2, title: 'Фундамент і перші ряди', about: 'Окремий фундамент, гідроізоляція, зольник, піддувальні дверцята.' },
  { id: 3, title: 'Топка', about: 'Шамот, колосник, топкові дверцята, шви і розчин.' },
  { id: 4, title: 'Димообороти і засувка', about: 'Канали, чистки, перекриття, засувка.' },
  { id: 5, title: 'Димохід, безпека і перша протопка', about: 'Розділки, відступи від дерева, просушка, перша протопка.' },
];

function loadOrCreateSecret() {
  const f = path.join(ROOT, 'data', 'secret.key');
  try { return fs.readFileSync(f, 'utf8'); } catch {}
  const s = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, s, { mode: 0o600 });
  return s;
}

// ---------- сховище (JSON-файл; для продакшну замінити на Postgres/SQLite) ----------
let db = { users: [] };
function loadDb() {
  try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { db = { users: [] }; }
}
function saveDb() {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

export function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return { salt, hash };
}
function checkPassword(user, pw) {
  const { hash } = hashPassword(pw, user.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(user.hash, 'hex'));
}
function genPassword() {
  // 10 символів без схожих літер (0/O, 1/l)
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.randomBytes(10), b => abc[b % abc.length]).join('');
}

export function createUser({ email, name = '', plan = 'video', role = 'student', password }) {
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Невірний email');
  if (db.users.some(u => u.email === email)) throw new Error('Такий email вже є');
  if (!PLANS[plan]) throw new Error('Невідомий тариф');
  const pw = password || genPassword();
  const { salt, hash } = hashPassword(pw);
  const user = {
    id: crypto.randomUUID(), email, name, plan, role, salt, hash,
    consultHoursLeft: PLANS[plan].consultHours,
    session: null, deviceSwitches: [], blocked: false, createdAt: Date.now(),
  };
  db.users.push(user);
  saveDb();
  return { user, password: pw };
}

function seed() {
  loadDb();
  if (!db.users.some(u => u.role === 'admin')) {
    const email = process.env.ADMIN_EMAIL || 'admin@kurs.local';
    const { password } = createUser({ email, name: 'Адмін', role: 'admin', plan: 'support', password: process.env.ADMIN_PASSWORD });
    console.log(`[seed] адмін: ${email} / ${process.env.ADMIN_PASSWORD ? '(з ADMIN_PASSWORD)' : password}`);
  }
  if (process.env.DEMO === '1' && !db.users.some(u => u.email === 'demo@kurs.local')) {
    createUser({ email: 'demo@kurs.local', name: 'Демо учень', plan: 'support', password: 'demo1234' });
    console.log('[seed] демо-учень: demo@kurs.local / demo1234');
  }
}

// ---------- сесії: одна активна на акаунт ----------
function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function setSessionCookie(res, token, maxAgeS) {
  const attrs = [`sid=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAgeS}`];
  if (COOKIE_SECURE) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

/** Повертає {user} або {error: 'no_session'|'other_device'|'blocked'|'expired'} */
export function authenticate(req) {
  const token = parseCookies(req).sid;
  if (!token) return { error: 'no_session' };
  const [uid] = token.split('.');
  const user = db.users.find(u => u.id === uid);
  if (!user) return { error: 'no_session' };
  if (user.blocked) return { error: 'blocked' };
  if (!user.session) return { error: 'no_session' };
  const a = Buffer.from(user.session.token), b = Buffer.from(token);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { error: 'other_device' };
  if (Date.now() - user.session.createdAt > SESSION_TTL_MS) return { error: 'expired' };
  return { user };
}

export function login(email, password, deviceId, ua) {
  email = String(email || '').trim().toLowerCase();
  const user = db.users.find(u => u.email === email);
  if (!user || !checkPassword(user, String(password || ''))) return { error: 'bad_credentials' };
  if (user.blocked) return { error: 'blocked' };
  deviceId = String(deviceId || '').slice(0, 64) || 'unknown';
  const now = Date.now();
  if (user.role !== 'admin' && user.session && user.session.deviceId !== deviceId) {
    user.deviceSwitches = user.deviceSwitches.filter(t => now - t < 30 * 24 * 3600 * 1000);
    user.deviceSwitches.push(now);
    if (user.deviceSwitches.length > MAX_DEVICE_SWITCHES) {
      user.blocked = true;
      user.session = null;
      saveDb();
      return { error: 'blocked' };
    }
  }
  const token = `${user.id}.${crypto.randomBytes(24).toString('base64url')}`;
  user.session = { token, deviceId, ua: String(ua || '').slice(0, 200), createdAt: now, lastSeen: now };
  saveDb();
  return { user, token };
}

// ---------- підписані посилання на медіа ----------
export function signMedia(sessionToken, lessonId, file, exp) {
  return crypto.createHmac('sha256', SECRET).update(`${sessionToken}|${lessonId}|${file}|${exp}`).digest('base64url');
}
function mediaUrl(sessionToken, lessonId, file) {
  const exp = Math.floor(Date.now() / 1000) + MEDIA_LINK_TTL_S;
  return `/media/${lessonId}/${encodeURIComponent(file)}?e=${exp}&s=${signMedia(sessionToken, lessonId, file, exp)}`;
}
export function rewritePlaylist(text, sessionToken, lessonId) {
  return text.split('\n').map(line => {
    const t = line.trim();
    if (t.startsWith('#EXT-X-KEY')) {
      return t.replace(/URI="[^"]*"/, `URI="${mediaUrl(sessionToken, lessonId, 'key')}"`);
    }
    if (t && !t.startsWith('#')) return mediaUrl(sessionToken, lessonId, path.basename(t));
    return line;
  }).join('\n');
}

// Bunny Stream: токен для embed = SHA256_HEX(token_key + video_id + expires)
// (див. https://docs.bunny.net/docs/stream-embed-token-authentication)
export function bunnyEmbedUrl(libraryId, videoId, tokenKey, ttlS = 3600) {
  const expires = Math.floor(Date.now() / 1000) + ttlS;
  const token = crypto.createHash('sha256').update(tokenKey + videoId + expires).digest('hex');
  return `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?token=${token}&expires=${expires}`;
}

// ---------- HTTP ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.m3u8': 'application/vnd.apple.mpegurl', '.ts': 'video/mp2t', '.json': 'application/json' };
const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; worker-src 'self' blob:; frame-src https://iframe.mediadelivery.net; img-src 'self' data:; connect-src 'self'",
};

function send(res, status, body, headers = {}) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(status, { ...SEC_HEADERS, 'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
}
async function readJson(req) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > 1e5) throw new Error('too big'); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { return {}; }
}
function serveStatic(res, file) {
  if (!file.startsWith(PUBLIC + path.sep)) return send(res, 404, 'Not found');
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Not found');
    send(res, 200, data, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  });
}

const loginAttempts = new Map(); // ip -> [timestamps]
function rateLimited(ip) {
  const now = Date.now();
  const arr = (loginAttempts.get(ip) || []).filter(t => now - t < 15 * 60 * 1000);
  arr.push(now); loginAttempts.set(ip, arr);
  return arr.length > 10;
}

function publicUser(u) {
  return { email: u.email, name: u.name, plan: u.plan, planTitle: PLANS[u.plan].title, role: u.role, consultHoursLeft: u.consultHoursLeft };
}
function adminView(u) {
  return { ...publicUser(u), id: u.id, blocked: u.blocked, deviceSwitches30d: u.deviceSwitches.length,
    device: u.session ? { ua: u.session.ua, lastSeen: u.session.lastSeen } : null };
}

export async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const ip = req.socket.remoteAddress;

  // --- сторінки ---
  const pages = { '/': 'index.html', '/login': 'login.html', '/kurs': 'kurs.html', '/admin': 'admin.html' };
  if (req.method === 'GET' && pages[p]) return serveStatic(res, path.join(PUBLIC, pages[p]));
  if (req.method === 'GET' && p.startsWith('/static/')) return serveStatic(res, path.join(PUBLIC, path.normalize(p.slice(8)).replace(/^(\.\.[/\\])+/, '')));

  // --- API ---
  if (p === '/api/plans' && req.method === 'GET') return send(res, 200, { plans: PLANS, lessons: LESSONS.map(({ id, title, about }) => ({ id, title, about })) });

  if (p === '/api/login' && req.method === 'POST') {
    if (rateLimited(ip)) return send(res, 429, { error: 'too_many' });
    const b = await readJson(req);
    const r = login(b.email, b.password, b.deviceId, req.headers['user-agent']);
    if (r.error) return send(res, r.error === 'blocked' ? 403 : 401, { error: r.error });
    setSessionCookie(res, r.token, SESSION_TTL_MS / 1000);
    return send(res, 200, { user: publicUser(r.user) });
  }

  if (p === '/api/logout' && req.method === 'POST') {
    const a = authenticate(req);
    if (a.user) { a.user.session = null; saveDb(); }
    setSessionCookie(res, '', 0);
    return send(res, 200, { ok: true });
  }

  // все нижче — тільки для активної сесії
  if (p.startsWith('/api/') || p.startsWith('/media/')) {
    const a = authenticate(req);
    if (a.error) return send(res, 401, { error: a.error });
    const user = a.user;
    const token = user.session.token;

    if (p === '/api/me') {
      return send(res, 200, { user: publicUser(user), lessons: LESSONS.filter(l => PLANS[user.plan].lessons.includes(l.id)) });
    }

    if (p === '/api/heartbeat' && req.method === 'POST') {
      user.session.lastSeen = Date.now(); saveDb();
      return send(res, 200, { ok: true });
    }

    let m = p.match(/^\/api\/lessons\/(\d+)\/play$/);
    if (m) {
      const id = Number(m[1]);
      const lesson = LESSONS.find(l => l.id === id);
      if (!lesson || !PLANS[user.plan].lessons.includes(id)) return send(res, 403, { error: 'no_access' });
      const lib = process.env.BUNNY_LIBRARY_ID, key = process.env.BUNNY_TOKEN_KEY;
      const bunnyId = process.env[`BUNNY_VIDEO_${id}`];
      if (lib && key && bunnyId) return send(res, 200, { kind: 'bunny', url: bunnyEmbedUrl(lib, bunnyId, key), watermark: user.email });
      if (!fs.existsSync(path.join(MEDIA, String(id), 'index.m3u8'))) return send(res, 404, { error: 'no_video' });
      return send(res, 200, { kind: 'hls', url: mediaUrl(token, id, 'index.m3u8'), watermark: user.email });
    }

    m = p.match(/^\/media\/(\d+)\/([A-Za-z0-9_.-]+)$/);
    if (m && req.method === 'GET') {
      const [, id, file] = m;
      if (!PLANS[user.plan].lessons.includes(Number(id))) return send(res, 403, 'no access');
      const exp = Number(url.searchParams.get('e'));
      const sig = url.searchParams.get('s') || '';
      const good = signMedia(token, id, file, exp);
      if (!exp || exp < Date.now() / 1000 || sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) {
        return send(res, 403, 'bad link');
      }
      const headers = { 'Cache-Control': 'private, no-store' };
      if (file === 'index.m3u8') {
        const txt = fs.readFileSync(path.join(MEDIA, id, file), 'utf8');
        return send(res, 200, rewritePlaylist(txt, token, id), { ...headers, 'Content-Type': MIME['.m3u8'] });
      }
      const fp = path.join(MEDIA, id, file === 'key' ? 'enc.key' : file);
      if (!fs.existsSync(fp)) return send(res, 404, 'not found');
      return send(res, 200, fs.readFileSync(fp), { ...headers, 'Content-Type': file === 'key' ? 'application/octet-stream' : (MIME[path.extname(file)] || 'application/octet-stream') });
    }

    // --- адмінка ---
    if (p.startsWith('/api/admin/')) {
      if (user.role !== 'admin') return send(res, 403, { error: 'forbidden' });
      if (p === '/api/admin/users' && req.method === 'GET') return send(res, 200, { users: db.users.map(adminView) });
      if (p === '/api/admin/users' && req.method === 'POST') {
        const b = await readJson(req);
        try {
          const { user: u, password } = createUser({ email: b.email, name: b.name, plan: b.plan });
          return send(res, 200, { user: adminView(u), password });
        } catch (e) { return send(res, 400, { error: e.message }); }
      }
      m = p.match(/^\/api\/admin\/users\/([\w-]+)\/(unblock|reset-password|hours)$/);
      if (m && req.method === 'POST') {
        const u = db.users.find(x => x.id === m[1]);
        if (!u) return send(res, 404, { error: 'not_found' });
        if (m[2] === 'unblock') { u.blocked = false; u.deviceSwitches = []; u.session = null; }
        let password;
        if (m[2] === 'reset-password') { password = genPassword(); Object.assign(u, hashPassword(password)); u.session = null; }
        if (m[2] === 'hours') { const b = await readJson(req); u.consultHoursLeft = Math.max(0, Number(b.hours) || 0); }
        saveDb();
        return send(res, 200, { user: adminView(u), password });
      }
    }
    return send(res, 404, { error: 'not_found' });
  }
  send(res, 404, 'Not found');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seed();
  http.createServer((req, res) => handle(req, res).catch(e => { console.error(e); send(res, 500, { error: 'server' }); }))
    .listen(PORT, () => console.log(`Курс: http://localhost:${PORT}`));
} else {
  loadDb();
}
