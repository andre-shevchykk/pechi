import { SHP, TXT } from './texts.js';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const PHONE = '067 801 48 80', WHO = 'Пічник Анатолій', RATE = 45, KM = 10;

/* ---------- дані ---------- */
// інструменти з нотатки «Тато робота»: нові додавати в кінець розділу, бо галочки привʼязані до місця
const BASE = [
 ['Електроінструмент', ['Міксер', 'Шуруповерти + вентик', 'Болгарка + батареї, круги різні', 'Паркетка', 'Батареї + зарядки', 'Лазер', 'Фанарі (лампи)', 'Переноски']],
 ['Мулярський', ['Лопата совкова', 'Молотки', 'Мастерки, ковшик', 'Уровні', 'Рейки залізні/деревʼяні', 'Рулетки', 'Ножик', 'Уголки + алюмінієвий', 'Відра/ящики', 'Лавка', 'Куфайки', 'Плоскогубці/кусачки', 'Залізна/звичайна щітка', 'Зубило, ковадло', 'Ключ до болгарки', 'Розшивки']],
 ['Робочий одяг', ['Взуття', 'Штани', 'Кепка', 'Ремінь на кришу', 'Респіратори']],
 ['Дрібниці', ['Шестигранники', 'Алюмінієвий скотч', 'Болти на камін', 'Шурупи', 'Стубцини на камін, свердлити', 'Ізолента', 'Жовтий скотч', 'Біти, леза для ножів']],
 ['Комплекси', ['Прутики для розшивки', 'Арки', 'Шибер на барбекю']],
 ['Їжа', ['Їжа']],
].flatMap(([g, a], i) => a.map((n, j) => ({ id: `b${i}-${j}`, n, g, o: j })));
const CATS = ['Купити', 'Реклама', 'Робота', 'Покращити', 'Відео'], CN = { Відео: 'План відео' };
const FOTO = [['Барбекю', 'bbq', 6], ['Груби', 'grub', 7], ['Каміногрубки', 'kamgr', 5], ['Каміни вклади', 'vklad', 3], ['Печі', 'pich', 5], ['Димоходи', 'komin', 5]];
const LIVE = [['Татів сайт', 'Скільки людей зайшло і куди вони тиснуть (Clarity)', 'https://clarity.microsoft.com/projects/view/zwyjpzcraw/dashboard'], ['YouTube', 'Перегляди і підписники', 'https://studio.youtube.com'], ['Група у Facebook', 'Нові люди, їхній вік і міста', 'https://www.facebook.com/groups/1368715827435095/insights'], ['TikTok', 'Перегляди і підписники', 'https://www.tiktok.com/tiktokstudio/analytics']];
const LINKS = [['Наш сайт', 'https://sadybaanatoliya.com', 'web'], ['Група у Facebook', 'https://www.facebook.com/groups/1368715827435095/', 'fb'], ['YouTube', 'https://www.youtube.com/@СадибаАнатолія', 'yt'], ['TikTok', 'https://www.tiktok.com/@sadybaanatoliya', 'tt'], ['Курс', 'https://kurs.sadybaanatoliya.com', 'kurs']];
const I = {
 zavtra: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l3 3 5-5"/>',
 proekt: '<path d="M3 21h18M5 21V9l7-6 7 6v12"/><path d="M9 21v-6h6v6"/>',
 instr: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18M12 11v4"/>',
 foto: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 5 5"/>',
 obj: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 010 8M19 14c2 1 3 4 3 7"/>',
 spravy: '<path d="M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M13 6h8M13 13h8M13 20h8"/>',
 idei: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z"/>',
 cyfry: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>',
 shp: '<path d="M4 4h7a2 2 0 012 2v15a3 3 0 00-3-2H4zM20 4h-5a2 2 0 00-2 2v15a3 3 0 013-2h4z"/>',
 vidp: '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 prac: '<path d="M4 15a8 8 0 0116 0M2 15h20v3H2zM10 7V4h4v3"/>',
 web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 fb: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M16 8h-1.5C13 8 13 9 13 10v11M10 13h6"/>',
 yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
 tt: '<path d="M13 3v12a4 4 0 11-4-4M13 3c0 3 2 5 6 5"/>',
 kurs: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>',
 out: '<path d="M14 4h6v16h-6M3 12h12M11 8l4 4-4 4"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[k]}</svg>`;
const PAGES = { zavtra: 'Завтра', proekt: 'Проєкт', instr: 'Інструменти', foto: 'Наші роботи', obj: 'Обʼєкти', spravy: 'Справи', idei: 'Ідеї', cyfry: 'Цифри', shp: 'Шпаргалка', vidp: 'Готові відповіді', prac: 'Працівник' };
const NAV = ['zavtra', 'proekt', 'instr', 'foto'];
const MENU = { admin: ['obj', 'spravy', 'idei', 'cyfry', 'shp', 'vidp', 'prac'], boss: ['obj', 'shp', 'vidp'], work: ['prac', 'shp', 'vidp'] };

const S = { me: null, tab: 'zavtra', sub: '', open: '', edit: '', q: '', tasks: [], tools: [...BASE], posts: [], obj: [], texts: [], cfg: [], work: [], pay: [], stats: null, users: [], built: -1, ph: [0, 1], idea: '', items: null, calc: {} };
const role = () => S.me?.role || 'work', admin = () => role() === 'admin';

/* ---------- дрібниці ---------- */
const say = t => { $('msg').textContent = t || ''; $('msg').hidden = !t; };
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), 2400); }
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dm = s => s ? s.slice(8, 10) + '.' + s.slice(5, 7) : '', dmy = s => s ? dm(s) + '.' + s.slice(0, 4) : '';
const ago = s => Math.round((new Date(today() + 'T12:00') - new Date(s + 'T12:00')) / 864e5);
const n1 = n => Math.round(Number(n)).toLocaleString('uk-UA'), num = v => String(v).replace('.', ',');
const val = v => { const x = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const days = n => n % 10 === 1 && n % 100 !== 11 ? 'день' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'дні' : 'днів';
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const by = (a, b) => (a.o || 0) - (b.o || 0);
const strip = ({ id, ...r }) => r;
const cfg = id => S.cfg.find(x => x.id === id) || {};
// ціна як її пишуть люди: «900+200$», «21000 (димар 4000)», «600$ +10000». До 3000 без «грн» це долари
function money(s) {
 const t = String(s || '').replace(/\([^)]*\)?/g, ''), usd = t.includes('$');
 return t.split('+').reduce((a, p) => { const m = /\d[\d\s]*/.exec(p); if (!m) return a; const v = +m[0].replace(/\s/g, ''); return a + (p.includes('$') || (v < 3000 && !p.includes('грн') && (usd || v >= 100)) ? v * RATE : v); }, 0);
}
async function share(o) {
 if (navigator.share) { try { await navigator.share(o); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
 try { await navigator.clipboard.writeText([o.text, o.url].filter(Boolean).join('\n')); toast('Скопійовано. Встав у Viber або Facebook.'); return true; } catch { toast('Не вдалось скопіювати'); return false; }
}
async function shareFile(blob, name) {
 const f = new File([blob], name, { type: 'image/jpeg' });
 if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
 const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); toast('Картинку збережено');
}

/* ---------- сервер ---------- */
const COL = ['tasks', 'tools', 'posts', 'stats', 'obj', 'texts', 'cfg', 'work', 'pay'];
async function api(m, u, b) {
 const r = await fetch(u, { signal: /^\/api\/(all|doc)/.test(u) ? AbortSignal.timeout(12000) : undefined, method: m, headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined });
 if (r.status === 401) { login(); throw new Error('401'); }
 if (!r.ok) throw Object.assign(new Error(r.status), { s: r.status, why: (await r.json().catch(() => ({}))).error });
 return r.json();
}
let busy = 0, timer = 0, off = false;
// без інтернету: копія останніх даних (snap) і черга невідправлених змін (que) лежать у телефоні
const LS = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const que = () => LS.get('que') || {}, noNet = e => !e.s && e.message !== '401';
const hold = (k, v) => { const q = que(); if (v) q[k] = v; else delete q[k]; return LS.set('que', Object.keys(q).length ? q : null); };
const offSay = () => say(Object.keys(que()).length ? 'Немає інтернету. Зміни збережено в телефоні, відправлю сам.' : 'Немає інтернету. Показую останнє збережене.');
const send = (c, id, v) => api(v === null ? 'DELETE' : 'PUT', `/api/doc/${c}/${encodeURIComponent(id)}`, v === null ? undefined : v);
async function flush() {
 for (const [k, [c, id, v, t]] of Object.entries(que())) {
  try { await send(c, id, v); } catch (e) { if (noNet(e) || e.message === '401' || e.s >= 500) throw e; toast('Одну зміну сервер не прийняв'); }
  if (que()[k]?.[3] === t) hold(k);
 }
}
async function save(c, id, v) {
 busy++;
 const k = c + '/' + id;
 try { await send(c, id, v); hold(k); if (!off) say(''); return true; }
 catch (e) { if (noNet(e) && hold(k, [c, id, v, nid()])) { off = true; offSay(); return true; } if (e.message !== '401') say('Не збереглось. Перевір інтернет і спробуй ще раз.'); return false; }
 finally { busy--; }
}
function put(c, o) { const i = S[c].findIndex(x => x.id === o.id); if (i < 0) S[c].push(o); else S[c][i] = o; render(); return save(c, o.id, strip(o)); }
function del(c, id) { S[c] = S[c].filter(x => x.id !== id); render(); return save(c, id, null); }
const typing = () => { const e = document.activeElement; return !!e && $('main').contains(e) && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName); };
async function pull(first) {
 if (!first && (busy || typing())) return;
 let x;
 try { await flush(); x = await api('GET', '/api/all'); if (!first && (busy || typing())) return; LS.set('snap', x); if (off) { off = false; first = true; say(''); } }
 catch (e) {
  if (!noNet(e)) throw e;
  off = true; x = LS.get('snap'); if (!x || !first) { if (x) offSay(); throw e; }
  for (const [c, id, v] of Object.values(que())) { x[c] = (x[c] || []).filter(d => d.id !== id); if (v) x[c].push({ ...v, id }); }
 }
 S.me = x.me;
 for (const c of COL) {
  const a = x[c] || [];
  if (c === 'stats') { S.stats = a.find(d => d.id === 'current') || null; S.site = a.find(d => d.id === 'site') || null; }
  else if (c === 'tools') S.tools = [...BASE.map(b => { const d = a.find(y => y.id === b.id); return d ? { ...b, take: d.take, packed: d.packed, m: d.m } : b; }), ...a.filter(y => y.my)];
  else S[c] = a;
 }
 if (admin() && first && !off) S.users = await api('GET', '/api/users').catch(() => []);
 render();
}
function login() { LS.set('snap', null); S.me = null; $('lg').hidden = false; $('lc').focus(); }
$('lf').onsubmit = async e => {
 e.preventDefault();
 const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: $('lc').value }) }).catch(() => null);
 if (r?.ok) { $('lg').hidden = true; $('lc').value = ''; start(); } else $('lgT').textContent = r?.status === 429 ? 'Забагато спроб. Спробуй через 15 хвилин.' : r ? 'Код не підійшов. Спробуй ще раз.' : 'Немає інтернету.';
};
async function start() {
 try { await pull(true); off ? offSay() : say(''); $('nav').hidden = false; go(S.tab); } catch (e) { if (e.message !== '401') { say('Немає звʼязку. Перевір інтернет.'); setTimeout(start, 8000); } return; }
 clearInterval(timer); timer = setInterval(() => { if (!document.hidden && S.me) pull().catch(() => {}); }, 20000);
}
// після довгої перерви відкриваємо програму наново, щоб підтягнулась нова версія
let hid = 0;
document.addEventListener('visibilitychange', () => {
 if (document.hidden) { hid = Date.now(); return; }
 if (hid && Date.now() - hid > 6 * 36e5 && navigator.onLine && !busy && !typing() && S.tab !== 'proekt') return location.reload();
 if (S.me) pull().catch(() => {});
});

/* ---------- проєкт: норми і ціни ---------- */
// [ключ, назва, одиниця, ціна грн за одиницю]
const M = [['vogn', 'Цегла вогнетривка', 'шт', 60], ['cherv', 'Цегла червона', 'шт', 7], ['mertel', 'Мертель', 'мішків', 125], ['cement', 'Цемент', 'мішків', 140], ['pisok', 'Пісок', 'т', 300], ['drit', 'Дріт 2 мм', 'м', 6], ['kut', 'Кутник 40 мм', 'м', 75], ['arm', 'Арматура', 'м', 20], ['shybr', 'Шибер', 'шт', 650], ['rushta', 'Колосник (рушта)', 'шт', 370], ['sitka', 'Сітка кладочна', 'шт', 120], ['dv', 'Дверки топкові', 'шт', 1800], ['dvch', 'Дверки для чистки', 'шт', 250], ['klei', 'Клей', 'мішків', 260]];
const K = ['days', 'vogn', 'cherv', 'mertel', 'cement', 'pisok', 'drit', 'kut', 'arm', 'shybr', 'rushta', 'sitka', 'dv', 'dvch'];
const mod = (a, x) => ({ v: Object.fromEntries(K.map((k, i) => [k, a[i] || 0])), x: x || [] });
const D = {
 bbq: mod([2, 150, 300, 4, 3, 360, 20, 5, 6, 1], ['шибер на барбекю (замовити заздалегідь)', 'пластифікатор']),
 kg: mod([3, 450, 100, 12, 4, 180, 70, 2, 2, 2, 1, 1, 1, 2], ['з вогнетривкої: 250 простішої + 200 кращої (на топку)', 'рельса 80 см', 'підсос (клапан) повітря', 'гофра', 'болти для дверок 8 шт', 'полоса 4 см', 'скловата', 'алюмінієвий скотч', 'решітки для повітря']),
 vst: mod([6, 100, 0, 0, 0, 0, 35]),
 hr: mod([2, 250, 100, 7, 0.375, 45, 40, 1, 0, 1, 1, 0, 1, 1]),
 pl: mod([1, 70, 100, 2, 1.125, 135, 20, 1.5, 0, 1, 1, 0, 1]),
 pich: mod([2, 130, 100, 4, 0.75, 90, 20, 9, 6, 1, 0, 0.5, 1]),
 kapa: mod([0.3, 0, 10, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1], ['бляха 60×80', 'полоса 70 см']),
 kop: mod([1, 0, 50, 0, 0.375, 45, 10, 3, 3, 1, 0, 0.5], ['плита з кружками']),
 su: mod([2]),
 st: mod([0.3, 0, 80, 0, 0.15, 18, 0, 0, 3]),
};
const CH = { 1: { cherv: 65, cement: 0.5, pisok: 40 }, 2: { cherv: 100, cement: 0.8, pisok: 60 }, 3: { cherv: 135, cement: 1.1, pisok: 80 } };
// [назва, модулі, каналів комина]
const G = { bbq: ['Барбекю', ['bbq'], 1], st: ['Стільниці', ['st'], 0], pl: ['Плита', ['pl'], 2], pich: ['Піч', ['pich', 'kapa'], 2], kop: ['Коптильня', ['kop'], 3], su: ['Сушка', ['su'], 2], hr: ['Груба', ['hr'], 1], kg: ['Каміногрубка', ['kg'], 1], vst: ['Камін-вклад', ['vst'], 0] };
const MAIN = [['Груба', ['hr']], ['Груба + плита', ['hr', 'pl']], ['Каміногрубка', ['kg']], ['Барбекю', ['bbq', 'st']], ['Барбекю + піч + плита', ['bbq', 'pich', 'pl', 'st']], ['Камін-вклад', ['vst']], ['Піч + плита', ['pich', 'pl']], ['Плита', ['pl']], ['Тільки комин', []]];
// ЦІНИ РОБОТИ, грн: [від, до, днів від, днів до, h груба/плита | b барбекю/камін]. b записані без розшивки
const B = RATE / 1.3, b = (lo, hi, d1, d2) => [lo * B, hi * B, d1, d2, 'b'];
const P = { kg: b(800, 1000, 3, 4), bbq: b(600, 1000, 3, 4), 'bbq,pl': b(700, 1100, 3, 4), 'bbq,pich,pl': b(1100, 1400, 5, 6), 'bbq,kop,pich,pl': b(1200, 1500, 6, 7), 'bbq,pich,pl,su': b(1150, 1450, 5, 6), vst: b(800, 1000, 4, 4), 'pich,pl': [18000, 24000, 2, 3, 'h'], 'hr,pl': [12000, 16000, 1, 2, 'h'], hr: [10000, 15000, 1, 2, 'h'], pl: [4000, 6000, 1, 1, 'h'], pich: [14000, 18000, 2, 2, 'h'], '': [0, 0, 1, 1, 'h'] };
// чого немає в списку вище, додаємо до найближчого: [від, до, днів]
const ADD = { bbq: [21000, 35000, 3], pl: [3000, 5000, 1], pich: [12000, 16000, 2], kop: [3500, 4500, 1], su: [1800, 2500, 0.5], hr: [9000, 14000, 2], kg: [28000, 35000, 3], vst: [28000, 35000, 4], st: [1500, 3000, 0.5] };
const F = ['Без розшивки (під шпаклівку, плитку)', 'Стягнути клеєм', 'Проста розшивка, +30%', 'Розшивка під прутик, +50%'];
const p = { step: 1, sel: [], m: 5, ch: 1, f: -1, km: 20, items: [], extra: '', mode: '', txt: '', blob: null, url: '', kw: 0, km2: 0 };
const pname = () => p.sel.map(g => G[g][0]).join(' + ') || 'Комин';
const ptitle = () => pname() + (p.m ? `, комин ${p.m} м` + (p.ch > 1 ? ` (${p.ch} канали)` : '') : '');
const up = (v, s) => Math.ceil(v / s - 1e-9) * s, r100 = n => Math.round(n / 100) * 100;
const price1 = k => cfg('prices')[k] ?? M.find(m => m[0] === k)[3];
function calc(keepQ) {
 const old = keepQ ? p.items : [], ex0 = p.extra;
 const t = Object.fromEntries(K.map(k => [k, 0])), x = [];
 for (const id of p.sel.flatMap(g => G[g][1])) { for (const k of K) t[k] += D[id].v[k]; x.push(...D[id].x); }
 if (p.m) for (const k in CH[p.ch]) t[k] += CH[p.ch][k] * p.m;
 if (work().f === 1) t.klei = p.sel.includes('hr') || p.sel.includes('kg') ? 2 : 1;
 p.items = M.filter(([k]) => t[k] > 0).map(([k, n, u]) => ({ k, n, u, on: true, v: k === 'vogn' || k === 'cherv' ? up(t[k], 10) : k === 'pisok' ? Math.max(0.1, Math.ceil(t[k] / 100) / 10) : up(t[k], 1) }));
 p.extra = [...new Set(x)].join('\n');
 if (keepQ) { p.extra = ex0; p.items = p.items.map(i => old.find(q => q.k === i.k) || i); }
}
const matSum = () => p.items.reduce((a, i) => a + (i.on ? i.v * price1(i.k) : 0), 0);
function work() {
 let sel = p.sel.filter(g => g !== 'st' || !p.sel.includes('bbq')).sort(), key = sel.join(','), base = P[key], rest = [];
 if (!base) { // найбільша відома частина, решту додаємо
  const best = Object.keys(P).filter(Boolean).filter(k => k.split(',').every(g => sel.includes(g))).sort((a, c) => c.split(',').length - a.split(',').length || P[c][1] - P[a][1])[0] || '';
  base = P[best]; rest = sel.filter(g => !best.split(',').includes(g));
 }
 let [lo, hi, d1, d2, ty] = base;
 for (const g of rest) { lo += ADD[g][0]; hi += ADD[g][1]; d1 += ADD[g][2]; d2 += ADD[g][2]; }
 const f = p.f < 0 ? (ty === 'h' ? 0 : 2) : p.f, note = [];
 if (f === 1 && ty === 'h') { lo += 5000; hi += 8000; note.push('клей +5 000–8 000'); } else { const k = [1, 1.1, 1.3, 1.5][f]; lo *= k; hi *= k; if (k > 1) note.push(`${['', 'клей', 'розшивка', 'розшивка під прутик'][f]} +${Math.round(k * 100 - 100)}%`); }
 if (f === 3 && ty === 'b') { d1 *= 1.5; d2 *= 1.5; }
 if (p.m) { const c = 2500 + 500 * p.m + 750 * (p.ch - 1); lo += c; hi += c; note.push(`комин ${n1(c)}`); }
 d1 = Math.ceil(d1); d2 = Math.ceil(d2);
 return { f, lo: r100(lo), hi: r100(hi), r1: p.km * 2 * KM * d1, r2: p.km * 2 * KM * d2, d: d1 === d2 ? `${d1}` : `${d1}–${d2}`, dn: d2, note, rough: rest.length > 0 };
}
const rng = (a, c) => a === c ? n1(a) : `${n1(a)}–${n1(c)}`;
function sumBox() {
 const w = work(), m = r100(matSum());
 return `<div><span>Робота</span><b>${rng(w.lo, w.hi)}</b></div><div><span>Матеріали</span><b>≈ ${n1(m)}</b></div>${p.km ? `<div><span>Дорога</span><b>${rng(w.r1, w.r2)}</b></div>` : ''}<div class="tot"><span>Разом</span><b>${rng(w.lo + w.r1 + m, w.hi + w.r2 + m)}</b></div><p>Робота ≈ ${n1(w.lo / RATE)}–${n1(w.hi / RATE)} $, ${w.d} ${days(w.dn)}${w.note.length ? '. Уже враховано: ' + w.note.join(', ') : ''}. Дрібниці зі списку «Також» не пораховані.${w.rough ? ' <b style="font-size:16px;white-space:normal">Такої суміші ще не будували, ціна приблизна.</b>' : ''}</p>`;
}
const pick = (a, k, cur) => a.map(([v, t]) => `<button class="pick" data-${k}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('');
const matRow = (it, i) => `<div class="row${it.on ? '' : ' off'}"><img src="/img/${it.k}.jpg" alt=""><div><div class="nm">${it.n}</div><div class="u"><span id="u${i}">${unit(it)}</span></div></div><div class="qty"><input inputmode="decimal" data-qi="${i}" value="${num(it.v)}" aria-label="${it.n}, ${it.u}"><button class="x" data-qx="${i}" aria-label="${it.on ? 'Прибрати' : 'Повернути'} ${it.n}">${it.on ? '✕' : '↺'}</button></div></div>`;
const unit = it => `${it.u}, ≈ ${n1(it.v * price1(it.k))} грн`;
const extras = () => p.extra.split('\n').map(s => s.trim()).filter(Boolean);
const ptext = () => [`Список матеріалів: ${ptitle()}`, '', ...p.items.filter(i => i.on).map(i => `• ${i.n}: ${num(i.v)} ${i.u}`), ...(extras().length ? ['', 'Також:', ...extras().map(s => '• ' + s)] : []), '', `${WHO}, ${PHONE}`].join('\n');
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const FONT = '-apple-system,system-ui,"Segoe UI",sans-serif';
function wrap(c, s, w) { const out = []; let line = ''; for (const word of s.split(' ')) { const t = line ? line + ' ' + word : word; if (c.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; }
function sheet(H, head) {
 const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 1080; cv.height = H;
 c.fillStyle = '#fff'; c.fillRect(0, 0, 1080, H); c.fillStyle = '#a8331b'; c.fillRect(0, 0, 1080, 190);
 c.fillStyle = '#fff'; c.font = `800 60px ${FONT}`; c.fillText(head, 60, 95); c.font = `500 36px ${FONT}`; c.fillText(wrap(c, ptitle(), 960)[0], 60, 150);
 c.fillStyle = '#2a2421'; c.fillRect(0, H - 120, 1080, 120); c.fillStyle = '#fff'; c.font = `700 44px ${FONT}`; c.fillText(`${WHO}  ${PHONE}`, 60, H - 45);
 return [cv, c];
}
const jpg = cv => new Promise(r => cv.toBlob(r, 'image/jpeg', 0.88));
async function picture() {
 const items = p.items.filter(i => i.on), m = document.createElement('canvas').getContext('2d'); m.font = `34px ${FONT}`;
 const ex = extras().flatMap(s => wrap(m, '• ' + s, 960)), [cv, c] = sheet(230 + items.length * 230 + (ex.length ? 90 + ex.length * 50 : 0) + 150, 'Що купити');
 const imgs = await Promise.all(items.map(i => loadImg(`/img/${i.k}.jpg`))); let y = 220;
 items.forEach((it, n) => {
  if (imgs[n]) c.drawImage(imgs[n], 50, y, 190, 190);
  c.fillStyle = '#1d1a18'; c.font = `700 46px ${FONT}`; wrap(c, it.n, 750).slice(0, 2).forEach((l, j) => c.fillText(l, 280, y + 70 + j * 52));
  c.fillStyle = '#a8331b'; c.font = `800 58px ${FONT}`; c.fillText(`${num(it.v)} ${it.u}`, 280, y + 170); y += 230; c.fillStyle = '#e6dfd9'; c.fillRect(50, y - 12, 980, 3);
 });
 if (ex.length) { y += 60; c.fillStyle = '#1d1a18'; c.font = `700 44px ${FONT}`; c.fillText('Також:', 60, y); y += 50; c.font = `34px ${FONT}`; ex.forEach(l => { c.fillText(l, 60, y); y += 50; }); }
 return jpg(cv);
}
async function offer() {
 const rows = [['Робота', p.kw], ['Матеріали, приблизно', p.kmt], ['Дорога', p.krd]].filter(r => r[1] > 0), [cv, c] = sheet(230 + rows.length * 110 + 420, 'Кошторис'); let y = 300;
 c.fillStyle = '#1d1a18';
 for (const [n, v] of rows) { c.font = `500 44px ${FONT}`; c.textAlign = 'left'; c.fillText(n, 60, y); c.font = `700 48px ${FONT}`; c.textAlign = 'right'; c.fillText(n1(v) + ' грн', 1020, y); c.fillStyle = '#e6dfd9'; c.fillRect(60, y + 32, 960, 3); c.fillStyle = '#1d1a18'; y += 110; }
 c.fillStyle = '#a8331b'; c.textAlign = 'left'; c.font = `800 54px ${FONT}`; c.fillText('Разом', 60, y + 20); c.textAlign = 'right'; c.font = `800 64px ${FONT}`; c.fillText(n1(rows.reduce((a, r) => a + r[1], 0)) + ' грн', 1020, y + 20);
 c.textAlign = 'left'; c.fillStyle = '#6b625c'; c.font = `34px ${FONT}`; c.fillText('Це орієнтовна ціна. Точну скажемо після заміру.', 60, y + 110);
 return jpg(cv);
}
async function drawOffer() { const n = p.seq = (p.seq || 0) + 1, bl = await offer(); if (n !== p.seq || p.mode !== 'k') return; p.blob = bl; URL.revokeObjectURL(p.url); p.url = URL.createObjectURL(bl); const e = $('pvi'); if (e) e.src = p.url; }
async function preview(mode) {
 p.mode = mode; p.step = 3; p.blob = null; p.txt = mode === 't' ? ptext() : '';
 if (mode === 'k') { const w = work(); p.kw = Math.round((w.lo + w.hi) / 2 / 500) * 500; p.kmt = Math.round(matSum() / 100) * 100; p.krd = w.r2; }
 render(); scrollTo(0, 0);
 if (mode === 'k') drawOffer();
 if (mode === 'p') { p.blob = await picture(); URL.revokeObjectURL(p.url); p.url = URL.createObjectURL(p.blob); const e = $('pvi'); if (e) e.src = p.url; }
}
const inp = (l, attr, v, more = '') => `<label class="f">${l}<input ${attr} value="${esc(v)}" ${more}></label>`;
function vProekt() {
 if (p.step === 1) return `<p class="hint">Що хочуть люди? Вибери, і зразу буде ціна й список матеріалів.</p>${MAIN.map((o, i) => `<button class="obj" data-main="${i}">${o[0]}</button>`).join('')}`;
 if (p.step === 3) {
  if (p.mode === 't') return `<p class="hint">Перевір і за потреби зміни. Потім натисни «Відправити».</p><div id="pv"><textarea id="pvt" aria-label="Текст">${esc(p.txt)}</textarea></div>`;
  return `<p class="hint">Ось що отримають люди.</p>${p.mode === 'k' ? `<div class="two">${inp('Робота, грн', 'data-kf="kw" inputmode="numeric"', p.kw)}${inp('Матеріали, грн', 'data-kf="kmt" inputmode="numeric"', p.kmt)}${inp('Дорога, грн', 'data-kf="krd" inputmode="numeric"', p.krd)}</div>` : ''}<div id="pv"><img id="pvi" alt="Картинка для відправки"${p.url && p.blob ? ` src="${p.url}"` : ''}></div>`;
 }
 const w = work();
 return `<div class="sum" id="sum">${sumBox()}</div>
 <details class="box" data-k="p-f"><summary>Розшивка: ${F[w.f].split(/[(,]/)[0].trim().toLowerCase()}</summary><div class="grid g1">${pick(F.map((t, i) => [i, t]), 'pf', w.f)}</div></details>
 <details class="box" data-k="p-km"><summary>Дорога: ${p.km ? p.km + ' км в один бік' : 'без дороги'}</summary><div class="grid">${pick([0, 10, 20, 30, 40, 60, 80, 100].map(k => [k, k]), 'pkm', p.km)}</div></details>
 <details class="box" data-k="p-g"><summary>Додати або прибрати частину</summary><div class="chips">${Object.keys(G).map(g => `<button class="chip" data-pg="${g}" aria-pressed="${p.sel.includes(g)}">${G[g][0]}</button>`).join('')}</div></details>
 <div class="kom"><span class="l">Комин</span><button data-dm="-1" aria-label="менше">−</button><b>${p.m ? p.m + ' м' : 'без'}</b><button data-dm="1" aria-label="більше">+</button>${p.m ? `<div class="chs">${[1, 2, 3].map(c => `<button data-ch="${c}" aria-pressed="${c === p.ch}">${c} ${c === 1 ? 'канал' : 'канали'}</button>`).join('')}</div>` : ''}</div>
 <h2>Матеріали</h2><p class="hint">Цифри можна міняти. ✕ прибирає, якщо в людей вже є.</p>${p.items.map(matRow).join('')}
 <h2>Також</h2><textarea id="extra" aria-label="Також купити">${esc(p.extra)}</textarea>
 <details class="box" data-k="p-pr" style="margin-top:18px"><summary>Ціни матеріалів, грн</summary>${role() === 'work' ? '' : '<p class="hint">Зміни ціну, і вона буде всюди.</p>'}<div class="pr">${M.map(([k, n, u]) => `<span>${n}, ${u.replace('мішків', 'мішок')}</span><input data-price="${k}" inputmode="decimal" value="${num(price1(k))}" aria-label="Ціна: ${n}"${role() === 'work' ? ' disabled' : ''}>`).join('')}</div></details>`;
}
const pbar = () => p.step === 2 ? '<button class="sec" data-pv="t">Список</button><button class="sec" data-pv="p">З фото</button><button class="go" data-pv="k">Кошторис</button>' : p.step === 3 ? '<button class="go" data-send="1">Відправити</button>' : '';

/* ---------- завтра, інструменти, фото ---------- */
const map = a => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a), tel = t => 'tel:' + String(t).replace(/[^\d+]/g, '').replace(/^380/, '+380');
const ck = (k, id, on, l) => `<button class="ck" role="checkbox" aria-checked="${!!on}" aria-label="${esc(l)}" data-${k}="${esc(id)}"><i></i></button>`;
const addF = (k, ph, x = '') => `<form class="add" data-f="${k}" ${x}><input placeholder="${ph}" aria-label="${ph}" enterkeyhint="done"><button aria-label="Додати">+</button></form>`;
const oname = o => o.n || o.who || o.adr || 'Обʼєкт';
const goCard = o => `<div class="card"><b>${esc(oname(o))}</b><span>${esc([o.who !== oname(o) && o.who, o.adr !== oname(o) && o.adr].filter(Boolean).join(', '))}</span><div class="btns">${o.tel ? `<a class="btn y" href="${esc(tel(o.tel))}">Подзвонити</a>` : ''}${o.adr ? `<a class="btn" href="${esc(map(o.adr))}" target="_blank" rel="noopener">Карта</a>` : ''}${role() === 'work' ? '' : `<button class="btn" data-oo="${esc(o.id)}">Відкрити</button><button class="btn" data-ot="${esc(o.id)}">Прибрати</button>`}</div></div>`;
function vZavtra() {
 const go = S.obj.filter(o => o.tom), tk = S.tools.filter(t => t.take), left = tk.filter(t => !t.packed).length, z = S.tasks.filter(t => t.tom && !t.done);
 return `<h2>Куди їдемо</h2>${go.map(goCard).join('') || '<div class="empty">Ще не записано.</div>'}${role() === 'work' ? '' : addF('go', 'Дописати, куди їдемо')}
 <h2>Взяти з собою</h2>${tk.length ? `<p class="sub">${left ? `Лишилось покласти в машину: ${left} з ${tk.length}` : 'Усе в машині, можна їхати.'}</p>` : ''}
 ${addF('take', 'Дописати, що взяти')}
 ${tk.map(t => `<div class="it${t.packed ? ' done' : ''}">${ck('tp', t.id, t.packed, t.n)}<button class="nm2" data-to="${esc(t.id)}" aria-expanded="${S.open === t.id}">${esc(t.n)}${t.m ? `<span class="cm">${esc(t.m)}</span>` : ''}</button><span></span>${S.open === t.id ? `<div class="act"><input class="eT" value="${esc(t.m || '')}" placeholder="Коментар: скільки, які" aria-label="Коментар"><button class="btn y" data-tm="${esc(t.id)}">Зберегти</button><button class="btn" data-tx="${esc(t.id)}">Прибрати</button></div>` : ''}</div>`).join('')}
 <div class="act" style="padding-top:14px"><button class="btn y" data-nav="instr">Вибрати інструменти</button>${tk.length ? '<button class="btn" data-clr="1">Приїхали, очистити</button>' : ''}</div>
 ${z.length ? `<h2>Не забути зробити</h2>${z.map(task).join('')}` : ''}`;
}
function vInstr() {
 const T = S.tools.filter(t => !t.once);
 return `<p class="hint">Постав галочку, що треба взяти. Воно зʼявиться у «Завтра».</p><button class="btn" data-all="1">Позначити все</button>${[...new Set(T.map(t => t.g))].map(g => `<h2>${esc(g)}</h2>` + T.filter(t => t.g === g).map(t => `<div class="it">${ck('tk', t.id, t.take, t.n)}<button class="nm2" data-tk="${esc(t.id)}">${esc(t.n)}</button>${t.my ? `<button class="btn" data-rt="${esc(t.id)}" aria-label="Видалити ${esc(t.n)}">✕</button>` : '<span></span>'}</div>`).join('')).join('')}<h2>Дописати свій інструмент</h2>${addF('tool', 'Назва інструмента')}`;
}
function vFoto() {
 if (S.sub === '') return `<div class="tiles">${FOTO.map((f, i) => `<button data-fo="${i}"><img src="/foto/m-${f[1]}-1.jpg" alt="" width="360" height="270">${f[0]}</button>`).join('')}</div>`;
 const f = FOTO[S.sub]; return `<p class="hint">Натисни на фото, щоб збільшити або переслати.</p><div class="ph">${Array.from({ length: f[2] }, (_, k) => `<button data-ph="${k + 1}" aria-label="${f[0]}, фото ${k + 1}"><img src="/foto/m-${f[1]}-${k + 1}.jpg" alt="" loading="lazy" decoding="async" width="360" height="360"></button>`).join('')}</div>`;
}
const psrc = () => S.vl[S.vk];
function viewL(list, title, k) { const m = list.length; k = (k + m) % m; S.vl = list; S.vt = title; S.vk = k; $('vi').src = psrc(); $('vi').alt = `${title}, фото ${k + 1}`; $('vt').textContent = `${title}, ${k + 1} з ${m}`; $('vl').hidden = $('vr').hidden = m < 2; if ($('vw').hidden) { $('vw').hidden = false; document.documentElement.style.overflow = 'hidden'; $('vx').focus(); } }
const step = n => viewL(S.vl, S.vt, S.vk + n);
const view = (c, k) => viewL(Array.from({ length: FOTO[c][2] }, (_, i) => `/foto/${FOTO[c][1]}-${i + 1}.jpg`), FOTO[c][0], k - 1);
const vclose = () => { $('vw').hidden = true; document.documentElement.style.overflow = ''; };
let tx = 0;
$('vi').addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : 0; }, { passive: true });
$('vi').addEventListener('touchend', e => { if (!tx) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });

/* ---------- обʼєкти ---------- */
const profit = o => { const s = money(o.price), d = val(o.days); return s && d ? (s - val(o.mat) - val(o.road)) / d : 0; };
const SENT = [['f', 'gotove', 'Фото роботи'], ['p', 'pamyat', 'Памʼятку'], ['v', 'vidguk', 'Прохання про відгук']];
const unsent = () => S.obj.filter(o => o.st === 'done' && o.ask && SENT.some(s => !o.sent?.[s[0]]));
// питання, на які Andre найчастіше відповідає в коментарях
const USED = [['v', 'Вогнетривка, шт', 'вогн.'], ['c', 'Червона, шт', 'черв.'], ['m', 'Мертель, мішків', 'мертель'], ['z', 'Цемент, мішків', 'цемент'], ['k', 'Клей, мішків', 'клей'], ['u', 'Кутник, м', 'кутник']];
const ASK = ['Що врахувати іншим разом', 'Чого забракло', 'За що треба було взяти більше', 'Які дверки, топка, комин'];
const used = o => [o.siz && 'розмір ' + o.siz, ...USED.filter(u => o.sp?.[u[0]]).map(u => `${u[2]} ${o.sp[u[0]]}`)].filter(Boolean).join(', ');
const fsrc = (x, small) => `/api/foto/${x}${small ? '-s' : ''}`;
const ocard = o => { const g = profit(o), f = (o.ph || [])[0]; return `<button class="card oc" data-oo="${esc(o.id)}">${f ? `<img src="${esc(fsrc(f, 1))}" alt="" loading="lazy" decoding="async" width="120" height="160">` : `<i class="nof">${svg('foto')}</i>`}<div><b>${esc(oname(o))}</b>${o.who || o.tel ? `<span class="wh">${esc([o.who, o.tel].filter(Boolean).join(', '))}</span>` : ''}${o.adr ? `<span>${esc(o.adr)}</span>` : ''}${o.price ? `<span class="pr1">${esc(o.price)}</span>` : ''}<span>${esc([dmy(o.date), o.days && `${o.days} ${days(+o.days || 5)}`, g ? `за день ${n1(g / RATE)} $` : ''].filter(Boolean).join(' · '))}</span>${used(o) || o.note ? `<span class="nt">${esc([used(o), o.note].filter(Boolean).join('\n'))}</span>` : ''}${o.rev ? '<span class="wh">★ Є відгук</span>' : ''}</div></button>`; };
const shrink = (im, max, q) => new Promise((ok, no) => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(b => b ? ok(b) : no(new Error('jpg')), 'image/jpeg', q); });
const sendF = async (id, b) => { const r = await fetch('/api/foto/' + id, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: b }); if (!r.ok) throw new Error(r.status); };
async function addFoto(oid, files) {
 let n = 0; busy++;
 for (const f of files) {
  toast(`Додаю фото ${n + 1} з ${files.length}…`);
  const u = URL.createObjectURL(f);
  try {
   const im = new Image(); im.src = u; await im.decode();
   const id = nid() + Math.random().toString(36).slice(2, 10);
   await sendF(id, await shrink(im, 1400, .8)); await sendF(id + '-s', await shrink(im, 480, .75));
   const o = O(oid); if (!o) break; await put('obj', { ...o, ph: [...(o.ph || []), id] }); n++;
  } catch (e) { console.error(e); }
  URL.revokeObjectURL(u);
 }
 busy--; toast(n === files.length ? 'Фото додано' : `Додано ${n} з ${files.length}. Решту спробуй ще раз.`);
}
function vObj() {
 const o = S.sub && S.obj.find(x => x.id === S.sub);
 if (o) return vOne(o);
 return `<button class="btn y wide" data-on="1">+ Новий обʼєкт</button><input class="srch" id="q" placeholder="Знайти: імʼя, село, що робили" aria-label="Знайти" value="${esc(S.q)}"><div id="ol">${olist()}</div>${admin() ? '<details class="box" data-k="o-sh"><summary>Таблиця</summary><p class="hint">Уся база одним файлом для Excel або Google таблиць.</p><a class="btn y wide" href="/api/export.csv" download="obiekty.csv">Завантажити таблицю</a><p class="hint">Або формула для Google таблиці: встав у A1 порожнього листа, і все, що впишеш тут, саме зʼявлятиметься там разом із фото, приблизно раз на годину. У формулі ключ до бази, показуй лише своїм.</p><button class="btn" data-sheet="1">Скопіювати формулу</button></details>' : ''}`;
}
function olist() {
 const q = S.q.trim().toLowerCase(), a = S.obj.filter(o => !q || [o.n, o.who, o.tel, o.adr, o.note, o.rev, o.price].join(' ').toLowerCase().includes(q));
 const pl = a.filter(o => o.st !== 'done').sort(by), dn = a.filter(o => o.st === 'done').sort((x, y) => (y.date || '').localeCompare(x.date || ''));
 return `<h2>Заплановані: ${pl.length}</h2>${pl.map(ocard).join('')}<h2>Зроблені: ${dn.length}</h2>${dn.map(ocard).join('')}`;
}
function vOne(o) {
 const g = profit(o), s = money(o.price), id = esc(o.id), f = (l, k, more = '') => inp(l, `data-of="${k}"`, o[k] ?? '', more);
 return `<div class="card${g && g / RATE < 200 ? ' hot' : ''}"><b>${esc(oname(o))}</b><span id="og">${gain(o)}</span><div class="btns">${o.tel ? `<a class="btn y" href="${esc(tel(o.tel))}">Подзвонити</a>` : ''}${o.adr ? `<a class="btn" href="${esc(map(o.adr))}" target="_blank" rel="noopener">Карта</a>` : ''}<button class="btn" data-ot="${id}">${o.tom ? 'Не їдемо завтра' : 'Їдемо завтра'}</button></div></div>
 ${o.st === 'done' ? !o.ask ? '' : `<h2>Скинути господарю</h2>${SENT.map(([k, t, n]) => `<div class="it">${ck('os', k, o.sent?.[k], n)}<span class="nm2" style="display:grid;align-items:center">${n}</span><button class="btn y" data-sn="${t}" data-k2="${k}">${k === 'f' ? 'Текст до фото' : 'Переслати'}</button></div>`).join('')}` : `<button class="btn y wide" data-od="${id}">Обʼєкт готовий</button>`}
 <h2>Фото</h2><div class="ph">${(o.ph || []).map((x, i) => `<div><button data-ov="${i}" aria-label="Фото ${i + 1}"><img src="${esc(fsrc(x, 1))}" alt="" width="360" height="360"></button><button class="x" data-oxf="${esc(x)}" aria-label="Прибрати фото ${i + 1}">✕</button></div>`).join('')}<label class="addf">${svg('foto')}Додати фото<input type="file" accept="image/*" multiple data-af="${id}"></label></div>
 <h2>Дані</h2>${f('Що робимо', 'n')}<div class="two">${f('Імʼя', 'who')}${f('Телефон', 'tel', 'type="tel"')}</div>${f('Адреса', 'adr')}${f('Ціна (1000$ або 21000)', 'price')}<div class="two">${f('Дата', 'date', 'type="date"')}${f('Скільки днів', 'days', 'inputmode="decimal"')}${f('Дорога, грн', 'road', 'inputmode="numeric"')}${f('Матеріали, грн', 'mat', 'inputmode="numeric"')}</div>
 <h2>Скільки пішло</h2><div class="two">${USED.map(([k, n]) => inp(n, `data-osp="${k}"`, o.sp?.[k] ?? '', 'inputmode="decimal"')).join('')}</div>${f('Розмір, см', 'siz', 'placeholder="115 × 52 × 210"')}
 <h2>Коментар</h2><p class="hint">Натисни питання і допиши відповідь.</p><div class="chs asks">${ASK.map((q, i) => `<button data-oq="${i}">${q}?</button>`).join('')}</div><label class="f"><textarea data-of="note" aria-label="Коментар">${esc(o.note ?? '')}</textarea></label><label class="f">Відгук господаря<textarea data-of="rev">${esc(o.rev ?? '')}</textarea></label><p class="hint">Зберігається само.</p>
 <div class="act">${o.st === 'done' ? `<button class="btn" data-od="${id}">Повернути в заплановані</button>` : ''}<button class="btn" data-ox="${id}">Видалити</button></div>`;
}
const gain = o => { const g = profit(o), s = money(o.price); return !s ? 'Впиши ціну і дні, і побачиш, скільки вийшло за день.' : `≈ ${n1(s)} грн` + (g ? `. За день після матеріалів і дороги: ${n1(g)} грн, це ${n1(g / RATE)} $. Ціль 250 $.` : '. Впиши дні, щоб побачити заробіток за день.'); };

/* ---------- справи, ідеї ---------- */
const slots = [];
for (let r = 0; r < 6; r++) { const y = 150 - r * 22; if (r === 5) { slots.push([152, y, 40]); continue; } const xs = r % 2 ? [[0, 20], [20, 40], [60, 40], [100, 40], [140, 40], [180, 40], [220, 20]] : [0, 40, 80, 120, 160, 200].map(x => [x, 40]); for (let [x, w] of xs) { if (r === 1 || r === 2) { if (x >= 80 && x + w <= 160) continue; if (x < 80 && x + w > 80) w = 80 - x; if (x < 160 && x + w > 160) { w = x + w - 160; x = 160; } } slots.push([x, y, w]); } }
slots.push([152, 18, 40]);
function stove(n, anim) {
 const c = ['#ffd9a8', '#f7b98a', '#ffcf95', '#f2a878'], full = n === slots.length, lit = n / slots.length;
 return `<svg id="stove" viewBox="0 0 244 178" role="img" aria-label="Груба, де кожна цеглина це виконана справа"><rect x="80" y="108" width="80" height="42" fill="#2a120b"/><path d="M96 150c-6-16 8-20 8-34 12 8 10 16 16 12 6-3 3-8 4-12 14 12 18 22 12 34z" fill="#ffb800" opacity="${full ? 1 : 0.25 + lit * 0.6}"/><path d="M110 150c-3-9 6-12 8-20 9 8 11 14 7 20z" fill="#fff1b8" opacity="${full ? 1 : 0.2 + lit * 0.6}"/>${slots.map(([x, y, w], i) => `<rect x="${x + 3}" y="${y}" width="${w - 3}" height="19" rx="2" ${i < n ? `fill="${c[i * 7 % 4]}"${anim && i === n - 1 ? ' class="new"' : ''}` : 'fill="none" stroke="#fff" stroke-opacity=".38" stroke-dasharray="4 4"'}/>`).join('')}<rect x="0" y="172" width="244" height="6" fill="#6f1d0d"/></svg>`;
}
function task(t) {
 const o = S.open === t.id, e = S.edit === t.id, id = esc(t.id);
 return `<div class="it${t.done ? ' done' : ''}">${ck('d', t.id, t.done, t.t)}<button class="nm2" data-o="${id}" aria-expanded="${o}">${esc(t.t)}</button><span class="tag${t.tom && !t.done ? ' z' : ''}">${t.done ? dm(t.at) : t.tom ? 'завтра' : ''}</span>${o ? `<div class="act">${e ? `<input class="eT" value="${esc(t.t)}" aria-label="Текст"><button class="btn y" data-sv="${id}">Зберегти</button>` : `${t.done ? '' : `<button class="btn y" data-tt="${id}">${t.tom ? 'Не завтра' : 'На завтра'}</button>`}<button class="btn" data-ed="${id}">Змінити</button><button class="btn" data-rm="${id}">Видалити</button>`}</div>` : ''}</div>`;
}
const due = q => (q.last ? ago(q.last) : 99) >= q.every;
function vSpravy() {
 const dn = S.tasks.filter(t => t.done).sort((a, c) => (c.at || '').localeCompare(a.at || '')), op = S.tasks.filter(t => !t.done).sort(by), N = slots.length, c0 = dn.length + S.obj.filter(o => o.st === 'done' && o.ask).length;
 const L = Math.floor(c0 / N), n = c0 && c0 % N === 0 ? N : c0 % N, anim = S.built >= 0 && c0 > S.built; S.built = c0;
 return `<div class="stv"><p><b>${n === N ? `Груба ${L} готова` : `${n} з ${N} цеглин`}</b>${n === N ? 'Наступна справа почне нову.' : 'Зробив справу, поклав цеглину.'}</p>${stove(n, anim)}</div>
 ${unsent().length ? `<h2>Скинути господарю</h2>${unsent().map(o => `<button class="card hot" data-oo="${esc(o.id)}"><b>${esc(oname(o))}</b><span>Лишилось: ${SENT.filter(s => !o.sent?.[s[0]]).map(s => s[2].toLowerCase()).join(', ')}</span></button>`).join('')}` : ''}
 <h2>Пора виставити відео</h2>${[...S.posts].sort(by).map(q => { const a = q.last ? ago(q.last) : 99, now = due(q); return `<div class="post${now ? ' now' : ''}"><div><b>${esc(q.n)}</b><span>${q.last ? (a ? `Останнє ${a} ${days(a)} тому` : 'Виставлено сьогодні') : 'Ще не було'}${now ? ', пора' : `, наступне через ${q.every - a} ${days(q.every - a)}`}</span></div><button class="btn${now ? ' y' : ''}" data-ps="${esc(q.id)}">Виставив</button></div>`; }).join('')}
 ${[...new Set([...CATS, ...op.map(t => t.c)])].map(c => `<h2>${esc(CN[c] || c)}</h2>${op.filter(t => t.c === c).map(task).join('')}${addF('task', 'Дописати', `data-c="${esc(c)}"`)}`).join('')}
 <details class="dn" data-k="dn"><summary>Зроблено: ${dn.length}</summary>${dn.map(task).join('')}</details>`;
}
function vIdei() {
 if (S.items) return `<p class="hint">${S.ai ? 'Перевір, чи все правильно.' : 'Розумний помічник зараз не відповів, тому розклав просто по словах. Перевір розділи.'}</p>${S.items.map((x, i) => `<div class="id"><input data-it="${i}" value="${esc(x.t)}" aria-label="Справа"><button class="x" data-ix="${i}" aria-label="Прибрати">✕</button><select data-ic="${i}" aria-label="Розділ">${CATS.map(c => `<option value="${c}"${c === x.c ? ' selected' : ''}>${CN[c] || c}</option>`).join('')}</select></div>`).join('')}<button class="btn y wide" data-iadd="1">Додати все у Справи</button><button class="btn wide" data-iback="1">Назад до тексту</button>`;
 const v = S.tasks.filter(t => t.c === 'Відео' && !t.done).sort(by);
 return `<p class="hint">Пиши або диктуй усе підряд, як у нотатках. Програма розділить на справи і розкладе по розділах.</p><textarea id="idea" aria-label="Ідеї" style="min-height:220px" placeholder="Зняти як кладемо комин, купити круг на станок, поклеїти оголошення в Іваничах…">${esc(S.idea)}</textarea><button class="btn y wide" data-igo="1"${S.wait ? ' disabled' : ''}>${S.wait ? 'Розкладаю…' : 'Розкласти'}</button><h2>План відео</h2>${v.map(task).join('') || '<div class="empty">Ще порожньо.</div>'}${addF('task', 'Дописати відео', 'data-c="Відео"')}`;
}

/* ---------- цифри ---------- */
function line(el, pts, goal) {
 const W = el.clientWidth; if (!W || pts.length < 2) return; const H = 210, l = 8, r = 46, t = 26, bt = 26, d = pts.map(q => +new Date(q[0] + 'T12:00')), v = pts.map(q => q[1]);
 const hi = Math.max(...v, goal || 0), lo = Math.min(...v), pd = (hi - lo || 1) * 0.08, X = x => l + (x - d[0]) / (d[d.length - 1] - d[0]) * (W - l - r), Y = y => H - bt - (y - lo + pd) / (hi - lo + 2 * pd) * (H - t - bt), Q = pts.map((q, i) => [X(d[i]), Y(q[1])]), z = Q[Q.length - 1];
 el.innerHTML = (goal ? `<line x1="${l}" x2="${W - r}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="#ffb800" stroke-width="3" stroke-dasharray="6 5"/><text x="${l}" y="${Y(goal) - 7}">ціль ${n1(goal)}</text>` : '') + `<polyline points="${Q.map(q => q.join()).join(' ')}" fill="none" stroke="var(--txt)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${z[0]}" cy="${z[1]}" r="6" fill="var(--txt)"/><text class="v" x="${z[0] + 10}" y="${z[1] + 5}">${n1(v[v.length - 1])}</text><text x="${l}" y="${H - 6}">${dm(pts[0][0])}</text><text x="${W - r}" y="${H - 6}" text-anchor="end">${dm(pts[pts.length - 1][0])}</text>`;
}
function bars(el, pts) {
 const W = el.clientWidth; if (!W || !pts.length) return; const H = 210, t = 26, bt = 26, m = Math.max(...pts.map(q => q[1])) || 1, w = W / pts.length, k = pts.findIndex(q => q[1] === m), x = k * w + w / 2;
 el.innerHTML = pts.map((q, i) => { const h = q[1] / m * (H - t - bt); return `<rect x="${i * w + 1}" y="${H - bt - h}" width="${Math.max(1, w - 2)}" height="${h}" rx="2" fill="${i === k ? '#ffb800' : 'var(--txt)'}"/>`; }).join('') + `<text class="v" x="${Math.min(W - 70, Math.max(70, x))}" y="17" text-anchor="middle">${dm(pts[k][0])}: ${n1(m)}</text><text x="0" y="${H - 6}">${dm(pts[0][0])}</text><text x="${W}" y="${H - 6}" text-anchor="end">${dm(pts[pts.length - 1][0])}</text>`;
}
function charts() { const s = S.stats; if (S.tab !== 'cyfry') return; if ($('sb')) bars($('sb'), S.site.days.slice(-35).map(q => [q.d, q.v])); if (!s) return; s.lines.forEach((l, i) => $('ln' + i) && line($('ln' + i), l.pts.map(q => [q.d, q.v]), l.goal)); $('vb') && bars($('vb'), s.views.map(q => [q.d, q.v])); }
new ResizeObserver(charts).observe($('main'));
function vSite() {
 const y = S.site?.days || [], l = y[y.length - 1], w = y.slice(-7).reduce((q, x) => q + x.v, 0), m = y.slice(-7).reduce((q, x) => q + x.m, 0);
 return (l ? `<h2>Татів сайт</h2><p class="sub">Оновлюється саме щодня. Останні цифри за ${dm(l.d)}.</p><div class="goal"><div>Заходів за добу<span>${n1(l.v)}</span></div><small>За останні ${y.slice(-7).length} ${days(y.slice(-7).length)}: ${n1(w)}${w ? `, з телефону ${Math.round(m / w * 100)}%` : ''}</small></div>${y.length > 1 ? '<svg class="ch" id="sb" role="img" aria-label="Заходи на сайт по днях"></svg>' : ''}` : '')
 + (!admin() ? '' : l ? '<button class="btn wide" data-site="1">Оновити цифри сайту зараз</button>' : '<h2>Татів сайт</h2><p class="hint">Щоб заходи на сайт показувались тут самі, встав ключ із Clarity: Settings → Data Export → Generate new API token.</p><input id="clk" type="password" autocomplete="off" class="srch" placeholder="Ключ із Clarity" aria-label="Ключ із Clarity"><button class="btn y wide" data-site="1">Підключити</button>');
}
function vCyfry() {
 const s = S.stats, out = admin() ? `<h2>Уся статистика</h2><p class="sub">Кнопка відкриває сторінку зі свіжими цифрами.</p>${LIVE.map(([n, h, u]) => `<a class="btn wide" style="margin-bottom:10px" href="${u}" target="_blank" rel="noopener">${n}</a><p class="hint">${h}</p>`).join('')}` : '';
 if (!s) return '<div class="empty">Цифр ще немає.</div>' + vSite() + out;
 return `<h2>Наші цілі</h2><p class="sub">Цифри на ${dm(s.date)}. Оновлюються щосереди.</p>` + s.goals.map(g => `<div class="goal"><div>${esc(g.n)}<span>${n1(g.v)}</span></div><div class="track"><i style="width:${Math.min(100, g.v / g.goal * 100)}%"></i></div><small>${g.v >= g.goal ? 'Ціль досягнуто' : `До ${n1(g.goal)} лишилось ${n1(g.goal - g.v)}`}${g.w != null ? `, за тиждень +${n1(g.w)}` : ''}</small></div>`).join('')
 + vSite()
 + s.lines.map((l, i) => `<h2>${esc(l.n)}</h2><svg class="ch" id="ln${i}" role="img" aria-label="${esc(l.n)}"></svg>`).join('') + '<h2>Перегляди на YouTube по днях</h2><svg class="ch" id="vb" role="img" aria-label="Перегляди по днях"></svg>'
 + s.lists.map(l => { const m = Math.max(...l.rows.map(r => r.v)) || 1; return `<h2>${esc(l.n)}</h2><p class="sub">${esc(l.s)}</p>` + l.rows.map(r => `<div class="hb"><span>${esc(r.n)}</span><b>${String(r.v).replace('.', ',')}${esc(l.u || '')}</b><div class="track"><i style="width:${r.v / m * 100}%"></i></div></div>`).join(''); }).join('') + out;
}

/* ---------- шпаргалка, відповіді, працівник ---------- */
const vShp = () => SHP.map(([n, a], i) => `<details class="box" data-k="sh${i}"><summary>${n}</summary>${a.map(([h, l]) => `<h3>${h}</h3><ul>${l.map(t => t[0] === '!' ? `<li class="w">${esc(t.slice(2))}</li>` : `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</details>`).join('');
const txt = k => S.texts.find(x => x.id === k)?.t ?? TXT.find(x => x[0] === k)[2];
const vVidp = () => `<p class="hint">Відкрий, за потреби зміни і натисни «Переслати».</p>${TXT.map(([k, n]) => `<details class="box" data-k="tx-${k}"><summary>${n}</summary><textarea data-tx2="${k}" aria-label="${n}" style="min-height:220px"${role() === 'work' ? ' readonly' : ''}>${esc(txt(k))}</textarea><button class="btn y wide" data-sn="${k}">Переслати</button></details>`).join('')}`;
const rates = () => ({ rate: 100, pct: 15, ...strip(cfg('pay')) });
function payOf() { const c = S.calc, r = rates(); return Math.max(0, Math.round(r.rate * val(c.h) + r.pct / 100 * Math.max(0, val(c.sum) - val(c.road) - val(c.mat)))); }
function vPrac() {
 const h = [...S.work].sort((a, c) => (c.date || '').localeCompare(a.date || '')), py = [...S.pay].sort((a, c) => (c.date || '').localeCompare(a.date || ''));
 const list = `<h2>Години</h2>${h.map(w => `<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><span class="nm2">${dm(w.date)}, ${num(w.h)} год${admin() ? ', ' + esc(w.who) : ''}<span class="cm">${esc([w.place, w.note].filter(Boolean).join('. '))}</span></span><button class="btn" data-wx="${esc(w.id)}" aria-label="Видалити">✕</button></div>`).join('') || '<div class="empty">Ще не записано.</div>'}<h2>Виплати</h2>${py.map(w => `<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><span class="nm2">${n1(w.pay)} грн${admin() ? ', ' + esc(w.who) : ''}<span class="cm">${esc([dm(w.date), w.place].filter(Boolean).join(', '))}</span></span>${admin() ? `<button class="btn" data-px="${esc(w.id)}" aria-label="Видалити">✕</button>` : '<span></span>'}</div>`).join('') || '<div class="empty">Ще не було.</div>'}`;
 if (!admin()) return `<form id="wf"><h2>Записати години</h2><label class="f">Де працював<input name="place" list="pl" required></label><datalist id="pl">${S.obj.map(o => `<option value="${esc([o.n, o.adr].filter(Boolean).join(', '))}">`).join('')}</datalist><div class="two"><label class="f">Дата<input name="date" type="date" value="${today()}" required></label><label class="f">Годин<input name="h" inputmode="decimal" required></label></div><label class="f">Що робив<input name="note"></label><button class="btn y wide">Записати</button></form>${list}`;
 const c = S.calc, r = rates();
 return `<p class="hint">Працівник входить своїм кодом. Він бачить «Завтра», «Проєкт», інструменти, фото, шпаргалку й готові відповіді. Клієнтів, справи і цифри не бачить.</p>
 <h2>Хто працює</h2>${S.users.map(u => `<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><span class="nm2">${esc(u.name)}</span><button class="btn" data-ux="${esc(u.name)}">Прибрати</button></div>`).join('') || '<div class="empty">Поки нікого.</div>'}
 <form id="uf" autocomplete="off"><div class="two" style="margin-top:12px"><label class="f">Імʼя<input name="name" maxlength="40" required></label><label class="f">Код, від 6 знаків<input name="code" minlength="6" maxlength="64" required></label></div><button class="btn y wide">Додати працівника</button></form>
 <h2>Скільки заплатити</h2><label class="f">Обʼєкт<select data-cf="obj"><option value="">Вибери або впиши суму нижче</option>${[...S.obj].filter(o => o.price).sort((a, d) => (d.date || '').localeCompare(a.date || '')).map(o => `<option value="${esc(o.id)}"${c.obj === o.id ? ' selected' : ''}>${esc([oname(o), o.adr, dm(o.date)].filter(Boolean).join(', '))}</option>`).join('')}</select></label>
 <div class="two">${inp('Сума, грн', 'data-cf="sum" inputmode="numeric"', c.sum ?? '')}${inp('Годин', 'data-cf="h" inputmode="decimal"', c.h ?? '')}${inp('Дорога, грн', 'data-cf="road" inputmode="numeric"', c.road ?? '')}${inp('Матеріали, грн', 'data-cf="mat" inputmode="numeric"', c.mat ?? '')}${inp('Грн за годину', 'data-cr="rate" inputmode="numeric"', r.rate)}${inp('Відсоток', 'data-cr="pct" inputmode="decimal"', r.pct)}</div>
 <div class="sum"><div class="tot" style="border:0;margin:0"><span>Працівнику</span><b id="pay">${n1(payOf())} грн</b></div><p>Відсоток рахується від суми без дороги й матеріалів.</p></div>
 ${S.users.length ? `<label class="f">Кому<select data-cf="who">${S.users.map(u => `<option${c.who === u.name ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label><button class="btn y wide" data-pay="1">Записати виплату</button>` : ''}${list}`;
}

/* ---------- екран ---------- */
const V = { zavtra: vZavtra, proekt: vProekt, instr: vInstr, foto: vFoto, obj: vObj, spravy: vSpravy, idei: vIdei, cyfry: vCyfry, shp: vShp, vidp: vVidp, prac: vPrac };
let shown = '';
function render() {
 if (!S.me) return;
 const main = $('main'), f = document.activeElement, inMain = main.contains(f), keyOf = e => [...e.attributes].filter(a => a.name.startsWith('data-') || a.name === 'id').map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
 const fkey = inMain ? (f.tagName === 'INPUT' && f.closest('form.add') ? 'form' + keyOf(f.closest('form')) + ' input' : keyOf(f)) : '', where = S.tab + '|' + S.sub + '|' + p.step;
 const same = where === shown, op = same ? [...main.querySelectorAll('details[open][data-k]')].map(d => d.dataset.k) : [];
 const drafts = same ? [...main.querySelectorAll('form')].map(fm => [...fm.elements].map(e => e.value)) : [];
 main.innerHTML = V[S.tab](); shown = where;
 for (const k of op) main.querySelector(`details[data-k="${k}"]`)?.setAttribute('open', '');
 if (same) { const fs = [...main.querySelectorAll('form')]; if (fs.length === drafts.length) fs.forEach((fm, i) => [...fm.elements].forEach((e, j) => { if (e.tagName === 'INPUT' && drafts[i][j]) e.value = drafts[i][j]; })); if (fkey) main.querySelector(fkey)?.focus({ preventScroll: true }); }
 const deep = (S.tab === 'proekt' && p.step > 1) || (['foto', 'obj'].includes(S.tab) && S.sub !== '');
 $('back').hidden = !deep; $('burger').hidden = deep;
 $('hd').textContent = S.tab === 'proekt' ? (p.step === 1 ? 'Проєкт' : p.step === 2 ? pname() : 'Перед відправкою') : S.tab === 'foto' && S.sub !== '' ? FOTO[S.sub][0] : S.tab === 'obj' && S.sub ? 'Обʼєкт' : S.tab === 'prac' && !admin() ? 'Мої години' : PAGES[S.tab];
 const bb = S.tab === 'proekt' ? pbar() : ''; $('bar').innerHTML = bb; $('bar').hidden = !bb; $('bar').classList.toggle('b3', p.step === 2);
 const n = admin() ? S.posts.filter(due).length + unsent().length : 0; $('burger').innerHTML = '☰ Меню' + (n ? `<i aria-label="нагадувань: ${n}">${n}</i>` : '');
 $('nav').innerHTML = NAV.map(k => `<button data-nav="${k}"${S.tab === k ? ' aria-selected="true" aria-current="page"' : ''}>${svg(k)}${k === 'foto' ? 'Фото' : PAGES[k]}</button>`).join('');
 charts();
}
function go(t) { S.tab = t; S.sub = ''; S.open = S.edit = ''; if (t === 'proekt') p.step = 1; render(); scrollTo(0, 0); }
function drawer(o) {
 if (o) $('drw').innerHTML = `<button class="cl" data-close="1">✕ Закрити</button>${MENU[role()].map(k => `<button data-nav="${k}" aria-current="${S.tab === k}">${svg(k)}${k === 'prac' && !admin() ? 'Мої години' : PAGES[k]}</button>`).join('')}${role() === 'work' ? '' : `<a class="gr" href="/grubka/?z=1">${svg('proekt')}Грубка 3D</a>`}<p>Наші сторінки</p>${LINKS.map(([n, u, i], j) => `<div class="lk"><div>${svg(i)}${n}</div><div class="two"><a href="${u}" target="_blank" rel="noopener">Подивитись</a><button data-ls="${j}">Переслати</button></div></div>`).join('')}<button data-out="1">${svg('out')}Вийти</button>`;
 $('dr').hidden = !o; if (o) $('drw').firstChild.focus(); else $('burger').focus({ preventScroll: true });
}
const sure = (e, t) => { if (e.dataset.sure) return true; e.dataset.sure = 1; e.textContent = t; setTimeout(() => { if (e.isConnected) render(); }, 4000); return false; };
const O = i => S.obj.find(x => x.id === i), T = i => S.tasks.find(x => x.id === i), L = i => S.tools.find(x => x.id === i);
async function each(a, fn) { for (const x of a) await fn(x); }

document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('dr').hidden) drawer(false); if (!$('vw').hidden) vclose(); } if (!$('vw').hidden && /^Arrow(Left|Right)$/.test(e.key)) step(e.key === 'ArrowRight' ? 1 : -1); });
document.addEventListener('click', async ev => {
 if (ev.target === $('dr')) return drawer(false);
 const e = ev.target.closest('button'); if (!e) return; const d = e.dataset;
 if (d.nav) { if (!$('dr').hidden) drawer(false); go(d.nav); }
 else if (e.id === 'burger') drawer(true);
 else if (d.close) drawer(false);
 else if (d.site) {
  const key = $('clk')?.value.trim(); if ($('clk') && !key) return toast('Спершу встав ключ'); e.disabled = true; toast('Беру цифри…');
  api('POST', '/api/site', { key: key || '' }).then(r => { S.site = r.site; render(); toast('Готово'); }, x => { e.disabled = false; toast({ key: 'Clarity не прийняв ключ', limit: 'На сьогодні досить, спробуй завтра', nokey: 'Спершу встав ключ' }[x.why] || 'Не вдалось, спробуй пізніше'); });
 } else if (d.ls) { const l = LINKS[d.ls]; share({ title: l[0], url: l[1] }); }
 else if (d.out) { if (sure(e, Object.keys(que()).length ? 'Є невідправлені зміни, вони пропадуть. Вийти?' : 'Точно вийти?')) { try { await api('POST', '/api/logout'); } catch (x) { if (noNet(x)) return toast('Для виходу треба інтернет'); } LS.set('snap', null); LS.set('que', null); location.reload(); } }
 else if (e.id === 'back') { if (S.tab === 'proekt') { p.step--; p.mode = ''; } else S.sub = ''; render(); scrollTo(0, 0); }
 // проєкт
 else if (d.main) { p.sel = [...MAIN[d.main][1]]; p.ch = Math.max(0, ...p.sel.map(g => G[g][2])) || 1; p.m = !p.sel.length || p.sel.some(g => G[g][2]) ? 5 : 0; p.f = -1; calc(); p.step = 2; render(); scrollTo(0, 0); }
 else if (d.pg) { p.sel = p.sel.includes(d.pg) ? p.sel.filter(x => x !== d.pg) : [...p.sel, d.pg]; p.ch = Math.max(p.ch, ...p.sel.map(g => G[g][2])); calc(); render(); }
 else if (d.pf) { p.f = +d.pf; calc(true); render(); }
 else if (d.pkm) { p.km = +d.pkm; render(); }
 else if (d.dm) { p.m = Math.min(12, Math.max(0, p.m + +d.dm)); calc(); render(); }
 else if (d.ch) { p.ch = +d.ch; calc(); render(); }
 else if (d.qx) { const it = p.items[d.qx]; it.on = !it.on; render(); }
 else if (d.pv) preview(d.pv);
 else if (d.send) { if (p.mode === 't') share({ text: p.txt }); else if (p.blob) shareFile(p.blob, p.mode === 'k' ? 'koshtorys.jpg' : 'materialy.jpg'); else toast('Ще готую картинку…'); }
 // завтра та інструменти
 else if (d.tp) { const t = L(d.tp); put('tools', { ...t, packed: !t.packed }); }
 else if (d.to) { S.open = S.open === d.to ? '' : d.to; render(); }
 else if (d.tm) { const v = e.parentNode.querySelector('.eT').value.trim(); S.open = ''; put('tools', { ...L(d.tm), m: v }); }
 else if (d.tx) { const t = L(d.tx); S.open = ''; t.once ? del('tools', t.id) : put('tools', { ...t, take: false, packed: false }); }
 else if (d.tk) { const t = L(d.tk); put('tools', { ...t, take: !t.take, packed: false }); }
 else if (d.rt) { if (sure(e, 'Точно?')) del('tools', d.rt); }
 else if (d.all) each(S.tools.filter(t => !t.take), t => put('tools', { ...t, take: true, packed: false }));
 else if (d.clr) { if (sure(e, 'Точно очистити?')) { if (role() !== 'work') each(S.obj.filter(o => o.tom), o => put('obj', { ...o, tom: false })); each(S.tools.filter(t => t.take), t => t.once ? del('tools', t.id) : put('tools', { ...t, take: false, packed: false, m: '' })); } }
 // фото
 else if (d.fo) { S.sub = +d.fo; render(); scrollTo(0, 0); }
 else if (d.ph) view(S.sub, +d.ph);
 else if (e.id === 'vx') vclose();
 else if (e.id === 'vl') step(-1);
 else if (e.id === 'vr') step(1);
 else if (e.id === 'vs') { try { shareFile(await (await fetch(psrc())).blob(), 'robota.jpg'); } catch { toast('Немає інтернету'); } }
 // обʼєкти
 else if (d.on) { const o = { id: nid(), n: '', st: 'plan', o: -Date.now() }; S.sub = o.id; put('obj', o); scrollTo(0, 0); document.querySelector('[data-of=n]')?.focus(); }
 else if (d.oo) { S.tab = 'obj'; S.sub = d.oo; render(); scrollTo(0, 0); }
 else if (d.ot) { const o = O(d.ot); put('obj', { ...o, tom: !o.tom }); toast(o.tom ? 'Прибрано із «Завтра»' : 'Записано у «Завтра»'); }
 else if (d.od) { const o = O(d.od), dn = o.st !== 'done'; put('obj', { ...o, st: dn ? 'done' : 'plan', ask: dn, tom: dn ? false : o.tom, date: dn ? o.date || today() : o.date }); scrollTo(0, 0); }
 else if (d.ov) { const o = O(S.sub); viewL(o.ph.map(x => fsrc(x)), oname(o), +d.ov); }
 else if (d.oq) { const x = document.querySelector('[data-of=note]'), v = x.value.replace(/\s+$/, ''); x.value = (v ? v + '\n' : '') + ASK[d.oq] + ': '; x.focus(); x.setSelectionRange(x.value.length, x.value.length); x.dispatchEvent(new Event('change', { bubbles: true })); }
 else if (d.oxf) { if (sure(e, 'Точно?')) { const o = O(S.sub); put('obj', { ...o, ph: o.ph.filter(x => x !== d.oxf) }); fetch('/api/foto/' + d.oxf, { method: 'DELETE' }).catch(() => {}); } }
 else if (d.ox) { if (sure(e, 'Точно видалити?')) { const o = O(d.ox); S.sub = ''; del('obj', d.ox); (o?.ph || []).forEach(x => fetch('/api/foto/' + x, { method: 'DELETE' }).catch(() => {})); } }
 else if (d.os) { const o = O(S.sub); put('obj', { ...o, sent: { ...o.sent, [d.os]: !o.sent?.[d.os] } }); }
 else if (d.sn) { const ok = await share({ text: txt(d.sn) }), o = d.k2 && O(S.sub); if (ok && o) put('obj', { ...o, sent: { ...o.sent, [d.k2]: true } }); }
 else if (d.sheet) { try { const r = await api('GET', '/api/sheet'); await navigator.clipboard.writeText(r.f); toast('Скопійовано. Встав у клітинку A1.'); } catch { toast('Не вдалось скопіювати'); } }
 // справи та ідеї
 else if (d.ps) { put('posts', { ...S.posts.find(x => x.id === d.ps), last: today() }); toast('Записав'); }
 else if (d.d) { const t = T(d.d); put('tasks', { ...t, done: !t.done, at: t.done ? '' : today(), tom: false }); }
 else if (d.o) { S.edit = ''; S.open = S.open === d.o ? '' : d.o; render(); }
 else if (d.tt) { const t = T(d.tt); S.open = ''; put('tasks', { ...t, tom: !t.tom }); }
 else if (d.ed) { S.edit = d.ed; render(); document.querySelector('main .eT')?.focus(); }
 else if (d.sv) { const v = e.parentNode.querySelector('.eT').value.trim(); S.edit = S.open = ''; v ? put('tasks', { ...T(d.sv), t: v }) : render(); }
 else if (d.rm) { if (sure(e, 'Точно видалити?')) { S.open = ''; del('tasks', d.rm); } }
 else if (d.igo) {
  if (!S.idea.trim()) return toast('Спершу напиши ідеї'); S.wait = true; render();
  try { const r = await api('POST', '/api/ideas', { text: S.idea }); S.items = r.items; S.ai = r.ai; } catch { toast('Немає звʼязку, текст лишився'); }
  S.wait = false; render(); scrollTo(0, 0);
 }
 else if (d.ix) { S.items.splice(+d.ix, 1); if (!S.items.length) S.items = null; render(); }
 else if (d.iback) { S.items = null; render(); }
 else if (d.iadd) { const a = S.items.filter(x => x.t.trim()), t0 = Date.now(); e.disabled = true; let ok = true; for (let i = 0; i < a.length; i++) ok = await put('tasks', { id: nid(), t: a[i].t.trim(), c: a[i].c, done: false, tom: false, at: '', o: t0 + i }) && ok; if (ok) { S.items = null; S.idea = ''; keep(); toast(`Додано: ${a.length}`); } render(); }
 // працівник
 else if (d.wx) { if (sure(e, 'Точно?')) del('work', d.wx); }
 else if (d.px) { if (sure(e, 'Точно?')) del('pay', d.px); }
 else if (d.ux) { if (sure(e, 'Точно?')) { await api('DELETE', '/api/users', { name: d.ux }).catch(() => toast('Не вийшло')); S.users = await api('GET', '/api/users'); render(); } }
 else if (d.pay) { const c = S.calc, v = payOf(); if (!v) return toast('Впиши суму й години'); const o = O(c.obj); put('pay', { id: nid(), who: c.who || S.users[0].name, place: o ? [oname(o), o.adr].filter(Boolean).join(', ') : '', date: today(), pay: v }); S.calc = {}; render(); toast('Записано'); }
});
const keep = () => { try { S.idea ? localStorage.setItem('idea', S.idea) : localStorage.removeItem('idea'); } catch {} };
try { S.idea = localStorage.getItem('idea') || ''; } catch {}
document.addEventListener('input', e => {
 const t = e.target, d = t.dataset;
 if (d.qi) { const it = p.items[d.qi]; it.v = val(t.value); $('u' + d.qi).textContent = unit(it); $('sum').innerHTML = sumBox(); }
 else if (t.id === 'extra') p.extra = t.value;
 else if (t.id === 'pvt') p.txt = t.value;
 else if (d.kf) { p[d.kf] = val(t.value); drawOffer(); }
 else if (t.id === 'q') { S.q = t.value; $('ol').innerHTML = olist(); }
 else if (t.id === 'idea') { S.idea = t.value; keep(); }
 else if (d.it) S.items[d.it].t = t.value;
 else if (d.cf && d.cf !== 'obj') { S.calc[d.cf] = t.value; $('pay').textContent = n1(payOf()) + ' грн'; }
});
document.addEventListener('change', e => {
 if (e.target.dataset?.af) { const fs = [...e.target.files]; const id = e.target.dataset.af; e.target.value = ''; if (fs.length) addFoto(id, fs); return; }
 const t = e.target, d = t.dataset;
 if (d.price) { const v = val(t.value); if (v > 0) { const c = { ...strip(cfg('prices')), [d.price]: v }; put('cfg', { ...c, id: 'prices' }); } }
 else if (d.osp) { const o = O(S.sub); if (o) { const n = { ...o, sp: { ...o.sp, [d.osp]: t.value.trim() } }; S.obj[S.obj.indexOf(o)] = n; save('obj', n.id, strip(n)); } }
 else if (d.of) { const o = O(S.sub); if (!o) return; const n = { ...o, [d.of]: t.value.trim() }; S.obj[S.obj.indexOf(o)] = n; $('og').textContent = gain(n); save('obj', n.id, strip(n)); }
 else if (d.tx2) { const v = t.value.trim(), i = S.texts.findIndex(x => x.id === d.tx2), n = { id: d.tx2, t: v }; if (!v) return; if (i < 0) S.texts.push(n); else S.texts[i] = n; save('texts', d.tx2, { t: v }); }
 else if (d.ic) S.items[d.ic].c = t.value;
 else if (d.cf === 'obj') { const o = O(t.value); S.calc = o ? { ...S.calc, obj: o.id, sum: money(o.price), road: val(o.road), mat: val(o.mat) } : { ...S.calc, obj: '' }; render(); }
 else if (d.cr) { const v = val(t.value); put('cfg', { ...rates(), [d.cr]: v, id: 'pay' }); }
});
// кілька рядків із нотаток вставляються як кілька пунктів
document.addEventListener('paste', e => { const f = e.target.closest?.('form.add'), t = e.clipboardData?.getData('text') || ''; if (!f || !/\n/.test(t.trim())) return; e.preventDefault(); each(t.split('\n').map(s => s.replace(/^\s*(?:[•*\-–]|\d+[.)](?=\s))\s*/, '').trim()).filter(Boolean), s => add(f, s)); });
let ord = 0;
function add(f, v) {
 const o = Date.now() + ord++, k = f.dataset.f;
 if (k === 'take') return put('tools', { id: nid(), n: v, g: 'Дописане', my: true, once: true, take: true, packed: false, o });
 if (k === 'tool') return put('tools', { id: nid(), n: v, g: 'Дописане', my: true, take: true, packed: false, o });
 if (k === 'go') { const o1 = S.obj.find(x => x.st !== 'done' && [x.n, x.who, x.adr].some(s => s && s.toLowerCase() === v.toLowerCase())); return put('obj', o1 ? { ...o1, tom: true } : { id: nid(), n: v, st: 'plan', tom: true, o }); }
 return put('tasks', { id: nid(), t: v, c: f.dataset.c, done: false, tom: false, at: '', o });
}
document.addEventListener('submit', async e => {
 const f = e.target; if (f.id === 'lf') return; e.preventDefault();
 if (f.classList.contains('add')) { const i = f.querySelector('input'), v = i.value.trim(); if (!v) return; i.value = ''; i.focus(); add(f, v); }
 else if (f.id === 'wf') { const x = Object.fromEntries(new FormData(f)), h = val(x.h); if (!h) return toast('Скільки годин?'); f.reset(); document.activeElement.blur(); put('work', { id: nid(), who: S.me.name, place: x.place.trim(), date: x.date, h, note: x.note.trim() }); toast('Записано'); }
 else if (f.id === 'uf') { const x = Object.fromEntries(new FormData(f)); try { await api('POST', '/api/users', x); f.reset(); S.users = await api('GET', '/api/users'); toast('Додано'); render(); } catch (er) { toast(er.s === 409 ? 'Таке імʼя або код вже є, вибери інше' : 'Не вийшло, перевір код'); } }
});
start();
navigator.serviceWorker?.register('/sw.js').catch(() => {});
