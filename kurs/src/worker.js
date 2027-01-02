// Сайт курсів "Садиба Анатолія" на Cloudflare Workers (безкоштовний тариф).
// Сторінки віддає Workers Assets (папка public/), цей код обробляє /api/* і /media/*.
// D1 (DB): курси, уроки, учні, доступи, сесії. R2 (MEDIA): зашифровані HLS-уроки lessons/<id уроку>/{index.m3u8,seg*.ts,enc.key}.

import SCHEMA from '../schema.sql';
import { PLANS, DEFAULT_COURSE, LESSONS, NEXT_COURSES, hashPassword, safeEqual, genPassword, randomToken, trackAllowed, signMedia, mediaUrl, rewritePlaylist, bunnyEmbedUrl, parseCookies } from './lib.js';

const SESSION_TTL_S = 30 * 24 * 3600;
const MEDIA_LINK_TTL_S = 4 * 3600;
const DAY = 24 * 3600 * 1000;
const STATUSES = ['draft', 'soon', 'open'];

const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
};
const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { ...SEC, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
const text = (status, body) => new Response(body, { status, headers: { ...SEC, 'Content-Type': 'text/plain; charset=utf-8' } });
const bad = msg => json(400, { error: msg });

function cookie(token, maxAge) {
  return `sid=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
async function readJson(req) {
  try { return await req.json(); } catch { return {}; }
}
const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const price = v => (v === '' || v == null || isNaN(Number(v)) ? null : Math.max(0, Math.round(Number(v))));
const validEmail = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

// ---------- схема і перший курс ----------
let cachedSecret = null, migrated = false;
async function migrate(env) {
  if (migrated) return;
  const stmts = SCHEMA.replace(/--.*$/gm, '').split(';').map(x => x.trim()).filter(Boolean);
  await env.DB.batch(stmts.map(q => env.DB.prepare(q)));
  const any = await env.DB.prepare('SELECT 1 FROM courses LIMIT 1').first();
  if (!any) {
    const c = DEFAULT_COURSE;
    await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO courses (id, title, about, status, price_video, price_support, price_group, sort) VALUES (?, ?, ?, ?, ?, ?, ?, 0)')
        .bind(c.id, c.title, c.about, c.status, c.price_video, c.price_support, c.price_group),
      // id уроків 1..5 збігаються зі старими шляхами відео lessons/1..5
      ...LESSONS.map(l => env.DB.prepare('INSERT OR IGNORE INTO lessons (id, course_id, num, title, about) VALUES (?, ?, ?, ?, ?)').bind(l.id, c.id, l.id, l.title, l.about)),
      // старі учні з тарифом на рівні акаунта отримують доступ до першого курсу
      env.DB.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id, plan, consult_hours, created_at) SELECT id, ?, plan, consult_hours, created_at FROM users WHERE role = 'student'").bind(c.id),
    ]);
  }
  // Одноразове оновлення вмісту живої бази: нова назва, ціни в $ і 12 уроків за відео (лише якщо ще стоїть початкове наповнення).
  const done = await env.DB.prepare("SELECT 1 FROM config WHERE key = 'content_v2'").first();
  if (!done) {
    const c = DEFAULT_COURSE;
    const old = await env.DB.prepare("SELECT 1 FROM lessons WHERE course_id = ? AND id = 1 AND title = 'Проєкт грубки і матеріали'").bind(c.id).first();
    const stmts2 = [];
    if (old) {
      stmts2.push(
        env.DB.prepare('UPDATE courses SET title = ?, about = ?, price_video = ?, price_support = ?, price_group = ? WHERE id = ?').bind(c.title, c.about, c.price_video, c.price_support, c.price_group, c.id),
        env.DB.prepare('DELETE FROM lessons WHERE course_id = ?').bind(c.id),
        ...LESSONS.map(l => env.DB.prepare('INSERT INTO lessons (id, course_id, num, title, about) VALUES (?, ?, ?, ?, ?)').bind(l.id, c.id, l.id, l.title, l.about)),
      );
    }
    stmts2.push(env.DB.prepare("INSERT OR IGNORE INTO config (key, value) VALUES ('content_v2', '1')"));
    await env.DB.batch(stmts2);
  }
  // Одноразово: чернетки наступних курсів. Якщо чернетку видалять в адмінці, вона не повернеться.
  if (!await env.DB.prepare("SELECT 1 FROM config WHERE key = 'next_courses'").first()) {
    await env.DB.batch([
      ...NEXT_COURSES.map((c, i) => env.DB.prepare("INSERT OR IGNORE INTO courses (id, title, about, status, sort) VALUES (?, ?, ?, 'draft', ?)").bind(c.id, c.title, c.about, i + 1)),
      env.DB.prepare("INSERT OR IGNORE INTO config (key, value) VALUES ('next_courses', '1')"),
    ]);
  }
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

// ---------- дані ----------
async function allCourses(env, { withDrafts = false } = {}) {
  const { results: courses } = await env.DB.prepare(`SELECT * FROM courses ${withDrafts ? '' : "WHERE status != 'draft'"} ORDER BY sort, title`).all();
  const { results: lessons } = await env.DB.prepare('SELECT id, course_id, num, title, about, bunny_id FROM lessons ORDER BY course_id, num, id').all();
  return courses.map(c => ({ ...c, lessons: lessons.filter(l => l.course_id === c.id).map(({ course_id, bunny_id, ...l }) => (withDrafts ? { ...l, bunny_id } : l)) }));
}
/** Чи може користувач дивитися урок. Повертає урок або null. */
async function lessonAccess(env, user, lessonId) {
  const lesson = await env.DB.prepare('SELECT * FROM lessons WHERE id = ?').bind(lessonId).first();
  if (!lesson) return null;
  if (user.role === 'admin') return lesson;
  const e = await env.DB.prepare('SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ?').bind(user.id, lesson.course_id).first();
  return e ? lesson : null;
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
  const email = str(b.email, 200).toLowerCase();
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
  await bump(env, 'login_ok').catch(() => {});
  return json(200, { user: { email: user.email, role: user.role } }, { 'Set-Cookie': cookie(token, SESSION_TTL_S) });
}

async function enroll(env, userId, courseId, plan) {
  if (!PLANS[plan]) throw new Error('Невідомий тариф');
  const c = await env.DB.prepare('SELECT 1 FROM courses WHERE id = ?').bind(courseId).first();
  if (!c) throw new Error('Невідомий курс');
  await env.DB.prepare('INSERT INTO enrollments (user_id, course_id, plan, consult_hours, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (user_id, course_id) DO UPDATE SET plan = excluded.plan, consult_hours = excluded.consult_hours')
    .bind(userId, courseId, plan, PLANS[plan].consultHours, Date.now()).run();
}

async function adminUsers(env) {
  const { results } = await env.DB.prepare(`SELECT u.*, (SELECT COUNT(*) FROM device_switches d WHERE d.user_id = u.id AND d.ts > ?) AS sw FROM users u ORDER BY created_at DESC`).bind(Date.now() - 30 * DAY).all();
  const { results: enr } = await env.DB.prepare('SELECT e.*, c.title AS course_title FROM enrollments e JOIN courses c ON c.id = e.course_id').all();
  return results.map(u => ({
    id: u.id, email: u.email, name: u.name, role: u.role, blocked: !!u.blocked, deviceSwitches30d: u.sw,
    device: u.session_token ? { ua: u.session_ua || '', lastSeen: u.session_last } : null,
    enrollments: enr.filter(e => e.user_id === u.id).map(e => ({ courseId: e.course_id, courseTitle: e.course_title, plan: e.plan, planTitle: PLANS[e.plan]?.title, consultHoursLeft: e.consult_hours })),
  }));
}

async function handleAdmin(req, env, p) {
  const m = (re) => p.match(re);
  let r;
  // --- учні ---
  if (p === '/api/admin/users' && req.method === 'GET') return json(200, { users: await adminUsers(env) });
  if (p === '/api/admin/users' && req.method === 'POST') {
    // Додати учня на курс. Якщо учень уже є, лише відкрити йому ще один курс (пароль не змінюється).
    const b = await readJson(req);
    const email = str(b.email, 200).toLowerCase();
    if (!validEmail(email)) return bad('Невірний email');
    let user = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    let password;
    if (!user) {
      password = genPassword();
      const { salt, hash } = await hashPassword(password);
      user = { id: crypto.randomUUID() };
      await env.DB.prepare("INSERT INTO users (id, email, name, plan, role, salt, hash, consult_hours, created_at) VALUES (?, ?, ?, 'video', 'student', ?, ?, 0, ?)")
        .bind(user.id, email, str(b.name, 100), salt, hash, Date.now()).run();
    }
    try { await enroll(env, user.id, str(b.course, 50), str(b.plan, 20)); } catch (e) { return bad(e.message); }
    return json(200, { user: { email }, password, existing: !password });
  }
  if ((r = m(/^\/api\/admin\/users\/([\w-]+)\/(unblock|reset-password)$/)) && req.method === 'POST') {
    const [, id, action] = r;
    if (!await env.DB.prepare('SELECT 1 FROM users WHERE id = ?').bind(id).first()) return json(404, { error: 'not_found' });
    if (action === 'unblock') {
      await env.DB.batch([
        env.DB.prepare('UPDATE users SET blocked = 0, session_token = NULL WHERE id = ?').bind(id),
        env.DB.prepare('DELETE FROM device_switches WHERE user_id = ?').bind(id),
      ]);
      return json(200, { ok: true });
    }
    const password = genPassword();
    const { salt, hash } = await hashPassword(password);
    await env.DB.prepare('UPDATE users SET salt = ?, hash = ?, session_token = NULL WHERE id = ?').bind(salt, hash, id).run();
    return json(200, { ok: true, password });
  }
  if ((r = m(/^\/api\/admin\/users\/([\w-]+)\/courses\/([\w-]+)$/))) {
    const [, uid, cid] = r;
    if (req.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM enrollments WHERE user_id = ? AND course_id = ?').bind(uid, cid).run();
      return json(200, { ok: true });
    }
    if (req.method === 'POST') {
      const b = await readJson(req);
      await env.DB.prepare('UPDATE enrollments SET consult_hours = ? WHERE user_id = ? AND course_id = ?')
        .bind(Math.max(0, Math.floor(Number(b.hours) || 0)), uid, cid).run();
      return json(200, { ok: true });
    }
  }
  // --- статистика ---
  if (p === '/api/admin/stats' && req.method === 'GET') {
    const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get('days')) || 30));
    const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
    const { results } = await env.DB.prepare('SELECT day, name, n FROM stats WHERE day >= ? ORDER BY day DESC').bind(since).all();
    return json(200, { since, rows: results });
  }
  // --- курси й уроки ---
  if (p === '/api/admin/courses' && req.method === 'GET') return json(200, { courses: await allCourses(env, { withDrafts: true }) });
  if (p === '/api/admin/courses' && req.method === 'POST') {
    const b = await readJson(req);
    const id = str(b.id, 40).toLowerCase();
    if (!/^[a-z0-9-]{2,40}$/.test(id)) return bad('Код курсу: латиниця, цифри, дефіс (напр. kamin)');
    if (!str(b.title)) return bad('Вкажіть назву');
    if (!STATUSES.includes(b.status || 'draft')) return bad('Невідомий статус');
    await env.DB.prepare(`INSERT INTO courses (id, title, about, status, price_video, price_support, price_group, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET title = excluded.title, about = excluded.about, status = excluded.status, price_video = excluded.price_video, price_support = excluded.price_support, price_group = excluded.price_group, sort = excluded.sort`)
      .bind(id, str(b.title, 200), str(b.about, 2000), b.status || 'draft', price(b.price_video), price(b.price_support), price(b.price_group), Math.round(Number(b.sort) || 0)).run();
    return json(200, { ok: true });
  }
  if ((r = m(/^\/api\/admin\/courses\/([\w-]+)$/)) && req.method === 'DELETE') {
    const id = r[1];
    const used = await env.DB.prepare('SELECT COUNT(*) AS n FROM enrollments WHERE course_id = ?').bind(id).first();
    if (used.n > 0) return bad('На курсі є учні. Спершу заберіть у них доступ або зробіть курс чернеткою.');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM progress WHERE lesson_id IN (SELECT id FROM lessons WHERE course_id = ?)').bind(id),
      env.DB.prepare('DELETE FROM lessons WHERE course_id = ?').bind(id),
      env.DB.prepare('DELETE FROM courses WHERE id = ?').bind(id),
    ]);
    return json(200, { ok: true });
  }
  if (p === '/api/admin/lessons' && req.method === 'POST') {
    const b = await readJson(req);
    if (!str(b.title)) return bad('Вкажіть назву уроку');
    if (b.id) {
      await env.DB.prepare('UPDATE lessons SET num = ?, title = ?, about = ?, bunny_id = ? WHERE id = ?')
        .bind(Math.round(Number(b.num) || 0), str(b.title, 200), str(b.about, 2000), str(b.bunny_id, 100) || null, Number(b.id)).run();
      return json(200, { ok: true, id: Number(b.id) });
    }
    const cid = str(b.course_id, 40);
    if (!await env.DB.prepare('SELECT 1 FROM courses WHERE id = ?').bind(cid).first()) return bad('Невідомий курс');
    const next = await env.DB.prepare('SELECT COALESCE(MAX(num), 0) + 1 AS n FROM lessons WHERE course_id = ?').bind(cid).first();
    const res = await env.DB.prepare('INSERT INTO lessons (course_id, num, title, about) VALUES (?, ?, ?, ?)')
      .bind(cid, Math.round(Number(b.num) || next.n), str(b.title, 200), str(b.about, 2000)).run();
    return json(200, { ok: true, id: res.meta.last_row_id });
  }
  if ((r = m(/^\/api\/admin\/lessons\/(\d+)$/)) && req.method === 'DELETE') {
    await env.DB.batch(['DELETE FROM progress WHERE lesson_id = ?', 'DELETE FROM lessons WHERE id = ?'].map(q => env.DB.prepare(q).bind(Number(r[1]))));
    return json(200, { ok: true });
  }
  return json(404, { error: 'not_found' });
}

// ---------- статистика: лише лічильники по днях, без особистих даних ----------
const TRACK_NAMES = new Set(['view', 'view_new', 'buy_video', 'buy_support', 'buy_group', 'lesson_open', 'login_ok']);
async function bump(env, name) {
  const day = new Date().toISOString().slice(0, 10);
  await migrate(env);
  await env.DB.prepare('INSERT INTO stats (day, name, n) VALUES (?, ?, 1) ON CONFLICT (day, name) DO UPDATE SET n = n + 1').bind(day, name).run();
}

async function handleApi(req, env, url) {
  const p = url.pathname;
  if (p === '/api/plans' || p === '/api/catalog') {
    const courses = (await allCourses(env)).map(({ sort, ...c }) => c);
    return json(200, { plans: PLANS, courses });
  }
  if (p === '/api/track' && req.method === 'POST') {
    // Захист від ботів: не більше 30 подій за хвилину з однієї адреси (у памʼяті, без запису в базу).
    if (!trackAllowed(req.headers.get('CF-Connecting-IP') || 'local')) return json(429, { error: 'too_many' });
    const { name } = await readJson(req);
    if (!TRACK_NAMES.has(name)) return json(400, { error: 'bad_event' });
    await bump(env, name);
    return json(200, { ok: true });
  }
  if (p === '/api/login' && req.method === 'POST') return login(req, env);
  if (p === '/api/logout' && req.method === 'POST') {
    const a = await authenticate(req, env);
    if (a.user) await env.DB.prepare('UPDATE users SET session_token = NULL WHERE id = ?').bind(a.user.id).run();
    return json(200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
  }
  // Перший запуск: поки адміна немає, будь-хто з адресою сайту може створити його один раз.
  if (p === '/api/setup') {
    const admin = await env.DB.prepare("SELECT 1 FROM users WHERE role = 'admin' LIMIT 1").first();
    if (req.method === 'GET') return json(200, { needed: !admin });
    if (admin) return json(403, { error: 'already_done' });
    const b = await readJson(req);
    const email = str(b.email, 200).toLowerCase();
    const password = String(b.password || '');
    if (!validEmail(email)) return bad('Невірний email');
    if (password.length < 10) return bad('Пароль має бути не коротший за 10 символів');
    const { salt, hash } = await hashPassword(password);
    await env.DB.prepare("INSERT INTO users (id, email, name, plan, role, salt, hash, consult_hours, created_at) SELECT ?, ?, 'Адмін', 'support', 'admin', ?, ?, 0, ? WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin')")
      .bind(crypto.randomUUID(), email, salt, hash, Date.now()).run();
    return json(200, { ok: true });
  }

  const a = await authenticate(req, env);
  if (a.error) return json(401, { error: a.error });
  const user = a.user;

  if (p === '/api/me') {
    const courses = await allCourses(env, { withDrafts: user.role === 'admin' });
    const { results: enr } = await env.DB.prepare('SELECT course_id, plan, consult_hours FROM enrollments WHERE user_id = ?').bind(user.id).all();
    const { results: prog } = await env.DB.prepare('SELECT lesson_id, done_at, pos, updated_at FROM progress WHERE user_id = ?').bind(user.id).all();
    const withProgress = l => {
      const x = prog.find(y => y.lesson_id === l.id);
      return { ...l, done: !!x?.done_at, pos: x?.pos || 0, seenAt: x?.updated_at || 0 };
    };
    const mine = user.role === 'admin'
      ? courses.map(c => ({ ...c, planTitle: 'Перегляд адміна', consultHoursLeft: 0 }))
      : enr.map(e => {
        const c = courses.find(x => x.id === e.course_id);
        return c && { ...c, plan: e.plan, planTitle: PLANS[e.plan]?.title, consultHoursLeft: e.consult_hours };
      }).filter(Boolean);
    return json(200, {
      user: { email: user.email, name: user.name, role: user.role },
      courses: mine.map(({ sort, price_video, price_support, price_group, ...c }) => ({ ...c, lessons: c.lessons.map(withProgress) })),
    });
  }
  if (p === '/api/heartbeat' && req.method === 'POST') {
    await env.DB.prepare('UPDATE users SET session_last = ? WHERE id = ?').bind(Date.now(), user.id).run();
    return json(200, { ok: true });
  }

  const m = p.match(/^\/api\/lessons\/(\d+)\/play$/);
  if (m) {
    const lesson = await lessonAccess(env, user, Number(m[1]));
    if (!lesson) return json(403, { error: 'no_access' });
    if (env.BUNNY_LIBRARY_ID && env.BUNNY_TOKEN_KEY && lesson.bunny_id) {
      return json(200, { kind: 'bunny', url: await bunnyEmbedUrl(env.BUNNY_LIBRARY_ID, lesson.bunny_id, env.BUNNY_TOKEN_KEY), watermark: user.email });
    }
    const head = env.MEDIA && await env.MEDIA.head(`lessons/${lesson.id}/index.m3u8`);
    if (!head) return json(404, { error: 'no_video' });
    return json(200, { kind: 'hls', url: await mediaUrl(env.APP_SECRET, user.session_token, lesson.id, 'index.m3u8', MEDIA_LINK_TTL_S), watermark: user.email });
  }

  const pm = p.match(/^\/api\/lessons\/(\d+)\/progress$/);
  if (pm && req.method === 'POST') {
    const lesson = await lessonAccess(env, user, Number(pm[1]));
    if (!lesson) return json(403, { error: 'no_access' });
    const b = await readJson(req);
    const now = Date.now();
    // done: true/false змінює позначку, без done оновлюється лише місце зупинки
    const done = typeof b.done === 'boolean' ? (b.done ? now : null) : undefined;
    const pos = Number.isFinite(b.pos) ? Math.max(0, Math.floor(b.pos)) : undefined;
    await env.DB.prepare(`INSERT INTO progress (user_id, lesson_id, done_at, pos, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)
      ON CONFLICT (user_id, lesson_id) DO UPDATE SET done_at = ${done === undefined ? 'done_at' : '?3'}, pos = ${pos === undefined ? 'pos' : '?4'}, updated_at = ?5`)
      .bind(user.id, lesson.id, done ?? null, pos ?? 0, now).run();
    return json(200, { ok: true });
  }

  if (p.startsWith('/api/admin/')) {
    if (user.role !== 'admin') return json(403, { error: 'forbidden' });
    return handleAdmin(req, env, p);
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
  if (!await lessonAccess(env, user, Number(id))) return text(403, 'no access');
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

// 3D-грубка (/grubka): лише для учнів курсу «Грубка своїми руками» і адміна. Працює завдяки run_worker_first у wrangler.toml.
async function handleGrubka(req, env, url) {
  const a = await authenticate(req, env), page = /^\/grubka\/?$/.test(url.pathname);
  if (a.error) return page ? new Response(null, { status: 302, headers: { ...SEC, Location: '/login?why=' + a.error, 'Cache-Control': 'no-store' } }) : text(401, 'no session');
  const ok = a.user.role === 'admin' || await env.DB.prepare('SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ?').bind(a.user.id, DEFAULT_COURSE.id).first();
  if (!ok) return page ? new Response(null, { status: 302, headers: { ...SEC, Location: '/kurs', 'Cache-Control': 'no-store' } }) : text(403, 'no access');
  const r = await env.ASSETS.fetch(req), headers = new Headers(r.headers);
  headers.set('Cache-Control', 'private, no-cache');
  return new Response(r.body, { status: r.status, headers });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (/^\/grubka(\/|$)/.test(url.pathname)) return await handleGrubka(req, env, url);
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/media/')) {
        env = { ...env, APP_SECRET: await ensureSecret(env) };
        if (url.pathname.startsWith('/api/')) return await handleApi(req, env, url);
        return await handleMedia(req, env, url);
      }
    } catch (e) {
      console.error(e);
      return json(500, { error: 'server' });
    }
    return env.ASSETS.fetch(req);
  },
};
