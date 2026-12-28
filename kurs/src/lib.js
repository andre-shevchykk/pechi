// Спільна логіка без привʼязки до платформи (Web Crypto є і в Cloudflare Workers, і в Node 20+).

// Тарифи однакові для всіх курсів; ціни свої в кожного курсу (таблиця courses).
export const PLANS = {
  video: { title: 'Відеокурс', consultHours: 0 },
  // consultHours = кількість дзвінків з майстром (назва поля історична). Ключ group = тариф «Повний супровід».
  support: { title: 'Відеокурс + супровід майстра Анатолія', consultHours: 4 },
  group: { title: 'Повний супровід', consultHours: 10 },
};

// Перший курс, який створюється в порожній базі.
export const DEFAULT_COURSE = { id: 'grubka', title: 'Грубка своїми руками', about: 'Повний процес будівництва грубки в хаті: від основи до першого вогню, а потім комин. Без скорочень, як на справжньому обʼєкті.', status: 'open', price_video: 149, price_support: 199, price_group: 249 };
// Уроки = етапи з відео майстра Анатолія (повні версії, не скорочені для YouTube).
export const LESSONS = [
  { id: 1, title: 'Матеріали й інструмент', about: 'Яка цегла й глина, який інструмент, скільки чого купити.' },
  { id: 2, title: 'Закладаємо основу і виставляємо маяки', about: 'Перші ряди, встановлення маяків.' },
  { id: 3, title: 'Встановлюємо дверцята', about: 'Як ставити дверцята; про тепло і світло на обʼєкті.' },
  { id: 4, title: 'Закладаємо дно груби', about: 'Перев’язка кладки, чистка топки.' },
  { id: 5, title: 'Перекриття груби', about: 'Перше перекриття топки.' },
  { id: 6, title: 'Формуємо канали', about: 'Дріт у кладці, розрахунок перекриття каналів, важлива перев’язка груби.' },
  { id: 7, title: 'Перевал', about: 'Як викласти перевал.' },
  { id: 8, title: 'Перекриття', about: 'Перекриття верхніх каналів.' },
  { id: 9, title: 'Перехід на комин', about: 'Рамка має добре лягти на цеглу. Груба завершена.' },
  { id: 10, title: 'Комин: підготовка до робіт на горищі', about: 'Як підготуватися до першого виходу на дах.' },
  { id: 11, title: 'Комин: розрахунок отвору', about: 'Розрахунок отвору і підставка під трубу.' },
  { id: 12, title: 'Комин: виставлення і герметик', about: 'Комин виставлено й оброблено герметиком, перша протопка.' },
];

// Наступні курси: створюються чернетками (на сайті не видно), відкриваються в адмінці зміною статусу.
// Назви й підписи ті самі, що на рекламному сайті. Фото: public/img/<id>.webp.
export const NEXT_COURSES = [
  { id: 'kaminy', title: 'Каміни й каміногрубки', about: 'Вогонь за склом, на який приємно дивитися. Каміногрубка або камінна грубка з великою топкою, в якій за потреби можна ще й зварити їсти.' },
  { id: 'barbekyu', title: 'Барбекю-комплекси', about: 'Мангал, плита, піч, коптильня або сушка в одному комплексі на подвірʼї.' },
  { id: 'pechi', title: 'Печі', about: 'Печі для приготування їжі.' },
  { id: 'dymohody', title: 'Димоходи', about: 'Цегляні димоходи, за потреби сендвіч-труби.' },
];

// PBKDF2-SHA256. 20 000 ітерацій, щоб вкластися в 10 мс CPU безкоштовного Workers.
// Паролі учнів генеруються випадково (~50 біт), тож цього достатньо. Адміну: довгий пароль.
export const PBKDF2_ITER = 20000;

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function randomHex(bytes = 16) {
  return hex(crypto.getRandomValues(new Uint8Array(bytes)));
}
export function randomToken(bytes = 24) {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

export async function hashPassword(pw, salt = randomHex(16), iter = PBKDF2_ITER) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: iter }, key, 256);
  return { salt, hash: hex(bits) };
}

export function safeEqual(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function genPassword() {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), b => abc[b % abc.length]).join('');
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

export function signMedia(secret, sessionToken, lessonId, file, exp) {
  return hmac(secret, `${sessionToken}|${lessonId}|${file}|${exp}`);
}

export async function mediaUrl(secret, sessionToken, lessonId, file, ttlS) {
  const exp = Math.floor(Date.now() / 1000) + ttlS;
  return `/media/${lessonId}/${encodeURIComponent(file)}?e=${exp}&s=${await signMedia(secret, sessionToken, lessonId, file, exp)}`;
}

export async function rewritePlaylist(text, secret, sessionToken, lessonId, ttlS = 4 * 3600) {
  const out = [];
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (t.startsWith('#EXT-X-KEY')) {
      out.push(t.replace(/URI="[^"]*"/, `URI="${await mediaUrl(secret, sessionToken, lessonId, 'key', ttlS)}"`));
    } else if (t && !t.startsWith('#')) {
      out.push(await mediaUrl(secret, sessionToken, lessonId, t.split('/').pop(), ttlS));
    } else out.push(line);
  }
  return out.join('\n');
}

// Bunny Stream embed token: SHA256_HEX(token_key + video_id + expires)
export async function bunnyEmbedUrl(libraryId, videoId, tokenKey, ttlS = 3600) {
  const expires = Math.floor(Date.now() / 1000) + ttlS;
  const token = hex(await crypto.subtle.digest('SHA-256', enc.encode(tokenKey + videoId + expires)));
  return `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?token=${token}&expires=${expires}`;
}

export function parseCookies(header) {
  const out = {};
  for (const part of (header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

// Простий лічильник у памʼяті екземпляра Worker: нічого не пише в D1, тому бот не витрачає квоту бази.
const trackHits = new Map();
const TRACK_LIMIT = 30, TRACK_WINDOW_MS = 60 * 1000;
export function trackAllowed(ip, now = Date.now()) {
  if (trackHits.size > 5000) trackHits.clear();
  const h = trackHits.get(ip);
  if (!h || now - h.start > TRACK_WINDOW_MS) { trackHits.set(ip, { start: now, n: 1 }); return true; }
  return ++h.n <= TRACK_LIMIT;
}
