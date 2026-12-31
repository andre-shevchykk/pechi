import { SHP, TXT } from './texts.js';
import { pic, guess } from './pics.js';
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
const FOTO = [['Груби', 'grub', 7, ['hr']], ['Каміногрубки', 'kamgr', 5, ['kg']], ['Каміни вклади', 'vklad', 3, ['vst']], ['Барбекю', 'bbq', 6, ['bbq']], ['Печі', 'pich', 5, ['pich', 'pl']], ['Димоходи', 'komin', 5, []]];
const LIVE = { yt: 'https://studio.youtube.com', fb: 'https://www.facebook.com/groups/1368715827435095/insights', tt: 'https://www.tiktok.com/tiktokstudio/analytics', st: 'https://clarity.microsoft.com/projects/view/zwyjpzcraw/dashboard' };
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
 g3: '<path d="M12 2l8 4.5v11L12 22l-8-4.5v-11zM4 6.5l8 4.5 8-4.5M12 11v11"/>',
 out: '<path d="M14 4h6v16h-6M3 12h12M11 8l4 4-4 4"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[k]}</svg>`;
const PAGES = { zavtra: 'План', proekt: 'Проєкт', instr: 'Інструменти', foto: 'Наші роботи', obj: 'Обʼєкти', spravy: 'Справи', idei: 'Ідеї', cyfry: 'Цифри', shp: 'Шпаргалка', vidp: 'Готові відповіді', prac: 'Працівник' };
const NAV = ['zavtra', 'proekt', 'instr', 'foto'];
const MENU = { admin: ['obj', 'spravy', 'idei', 'cyfry', 'shp', 'vidp', 'prac'], work: ['prac', 'shp', 'vidp'] };

const S = { me: null, tab: 'zavtra', sub: '', open: '', edit: '', q: '', tasks: [], tools: [...BASE], posts: [], obj: [], texts: [], cfg: [], work: [], pay: [], ot: 'done', norev: false, ed: false, cat: 'Купити', ct: 'all', more: false, ta: '', wa: '', stats: null, users: [], built: -1, ph: [0, 1], idea: '', items: null, calc: {} };
const role = () => S.me?.role || 'work', admin = () => role() !== 'work';

/* ---------- дрібниці ---------- */
const say = t => { $('msg').textContent = t || ''; $('msg').hidden = !t; };
let undo = null;
function toast(t, back) { const e = $('toast'); e.textContent = t; undo = back || null; if (back) e.insertAdjacentHTML('beforeend', '<button data-undo="1">Повернути</button>'); e.classList.toggle('act1', !!back); e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => { e.classList.remove('on', 'act1'); undo = null; }, back ? 6000 : 2400); }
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
  else if (c === 'tools') S.tools = [...BASE.map(b => { const d = a.find(y => y.id === b.id); return d ? { ...b, take: d.take, packed: d.packed, m: d.m, hid: d.hid, g: d.g || b.g, o: d.o ?? b.o } : b; }), ...a.filter(y => y.my)];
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
// проєкт 3D-грубки повертається зі сторінки /grubka/ через памʼять телефона
function takeG3() { const x = LS.get('g3save'); LS.set('g3save', null); const o = x && role() !== 'work' && O(x.id); if (o && JSON.stringify(o.g3) !== JSON.stringify(x.g3)) put('obj', { ...o, g3: x.g3 }); }
async function start() {
 try { await pull(true); off ? offSay() : say(''); takeG3(); $('nav').hidden = false; go(S.tab); } catch (e) { if (e.message !== '401') { say('Немає звʼязку. Перевір інтернет.'); setTimeout(start, 8000); } return; }
 clearInterval(timer); timer = setInterval(() => { if (!document.hidden && S.me) pull().catch(() => {}); }, 20000);
}
// після довгої перерви відкриваємо програму наново, щоб підтягнулась нова версія
let hid = 0;
document.addEventListener('visibilitychange', () => {
 if (document.hidden) { hid = Date.now(); return; }
 if (hid && Date.now() - hid > 6 * 36e5 && navigator.onLine && !busy && !typing() && S.tab !== 'proekt') return location.reload();
 if (S.me) pull().catch(() => {});
});
window.addEventListener('pageshow', e => { if (e.persisted && S.me) takeG3(); });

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
const MAIN = [['Груба', ['hr']], ['Груба + плита', ['hr', 'pl']], ['Каміногрубка', ['kg']], ['Камін-вклад', ['vst']], ['Барбекю', ['bbq'], 1], ['Піч + плита', ['pich', 'pl']], ['Плита', ['pl']], ['Тільки комин', []]];
const BBQ = [['Тільки барбекю', ['bbq']], ['+ стільниця', ['bbq', 'st']], ['+ плита', ['bbq', 'pl']], ['+ піч', ['bbq', 'pich']], ['+ піч і плита', ['bbq', 'pich', 'pl', 'st']], ['+ коптильня', ['bbq', 'kop']], ['+ піч, плита, коптильня', ['bbq', 'pich', 'pl', 'kop']], ['+ сушка', ['bbq', 'su']]];
// ЦІНИ РОБОТИ, грн: [від, до, днів від, днів до, h груба/плита | b барбекю/камін]. b записані без розшивки
const B = RATE / 1.3, b = (lo, hi, d1, d2) => [lo * B, hi * B, d1, d2, 'b'];
const P = { kg: b(800, 1000, 3, 4), bbq: b(600, 1000, 3, 4), 'bbq,pl': b(700, 1100, 3, 4), 'bbq,pich,pl': b(1100, 1400, 5, 6), 'bbq,kop,pich,pl': b(1200, 1500, 6, 7), 'bbq,pich,pl,su': b(1150, 1450, 5, 6), vst: b(800, 1000, 4, 4), 'pich,pl': [18000, 24000, 2, 3, 'h'], 'hr,pl': [12000, 16000, 1, 2, 'h'], hr: [10000, 15000, 1, 2, 'h'], pl: [4000, 6000, 1, 1, 'h'], pich: [14000, 18000, 2, 2, 'h'], '': [0, 0, 1, 1, 'h'] };
// чого немає в списку вище, додаємо до найближчого: [від, до, днів]
const ADD = { bbq: [21000, 35000, 3], pl: [3000, 5000, 1], pich: [12000, 16000, 2], kop: [3500, 4500, 1], su: [1800, 2500, 0.5], hr: [9000, 14000, 2], kg: [28000, 35000, 3], vst: [28000, 35000, 4], st: [1500, 3000, 0.5] };
const F = ['Без розшивки (під шпаклівку, плитку)', 'Стягнути клеєм', 'Проста розшивка, +30%', 'Розшивка під прутик, +50%'];
const p = { step: 1, var: false, oid: '', sel: [], m: 5, ch: 1, f: -1, km: 20, items: [], extra: '', mode: '', txt: '', blob: null, url: '', kw: 0, km2: 0 };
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
// проєкт живе в обʼєкті: що вибрали, комин, дорога, матеріали
let pjT = 0;
const pjOf = () => ({ sel: p.sel, m: p.m, ch: p.ch, f: p.f, km: p.km, it: p.items.map(i => [i.k, i.v, i.on ? 1 : 0]), ex: p.extra });
function savePj() {
 const o = p.oid && O(p.oid); if (!o || p.step < 2) return; const pj = pjOf(); if (JSON.stringify(pj) === JSON.stringify(o.pj)) return;
 const n = { ...o, pj, n: o.n || pname() }; S.obj[S.obj.indexOf(o)] = n; clearTimeout(pjT); pjT = setTimeout(() => save('obj', n.id, strip(O(n.id) || n)), 500);
}
function openPj(o) {
 S.tab = 'proekt'; S.sub = ''; p.oid = o.id; p.var = false; p.mode = '';
 if (!o.pj) { p.step = 1; return; }
 Object.assign(p, { sel: [...o.pj.sel], m: o.pj.m, ch: o.pj.ch, f: o.pj.f, km: o.pj.km, step: 2 }); calc();
 p.items = p.items.map(i => { const q = o.pj.it?.find(x => x[0] === i.k); return q ? { ...i, v: q[1], on: !!q[2] } : i; }); p.extra = o.pj.ex ?? p.extra;
}
const pjSum = pj => { const keep = { ...p }; Object.assign(p, { sel: pj.sel, m: pj.m, ch: pj.ch, f: pj.f, km: pj.km }); const w = work(); Object.assign(p, keep); return w; };
const inp = (l, attr, v, more = '') => `<label class="f">${l}<input ${attr} value="${esc(v)}" ${more}></label>`;
function vProekt() {
 const po = p.oid && O(p.oid);
 if (p.step === 1) return `${po ? `<p class="hint">Проєкт для: <b>${esc(oname(po))}</b></p>` : ''}<div class="tiles">${(p.var ? BBQ : MAIN).map((o, i) => `<button data-${p.var ? 'bq' : 'main'}="${i}">${pic(o[1])}${o[0]}</button>`).join('')}</div>`;
 if (p.step === 3) {
  if (p.mode === 't') return `<p class="hint">Перевір і за потреби зміни. Потім натисни «Відправити».</p><div id="pv"><textarea id="pvt" aria-label="Текст">${esc(p.txt)}</textarea></div>`;
  return `<p class="hint">Ось що отримають люди.</p>${p.mode === 'k' ? `<div class="two">${inp('Робота, грн', 'data-kf="kw" inputmode="numeric"', p.kw)}${inp('Матеріали, грн', 'data-kf="kmt" inputmode="numeric"', p.kmt)}${inp('Дорога, грн', 'data-kf="krd" inputmode="numeric"', p.krd)}</div>` : ''}<div id="pv"><img id="pvi" alt="Картинка для відправки"${p.url && p.blob ? ` src="${p.url}"` : ''}></div>`;
 }
 const w = work();
 return `<div class="hero">${pic(p.sel)}</div><div class="act">${po ? `<button class="btn" data-oo="${esc(po.id)}">‹ ${esc(cut(oname(po)))}</button><button class="btn" data-ptype="1">Змінити тип</button>` : role() === 'work' ? '' : '<button class="btn" data-pnew="1">Зберегти як запланований</button>'}${p.sel.includes('hr') ? `<a class="btn" data-g3="${esc(po?.id || '')}" href="/grubka/?z=1${po ? '&o=' + esc(po.id) : ''}">Грубка 3D${po?.g3 ? ' ✓' : ''}</a>` : ''}</div>
 <div class="sum" id="sum">${sumBox()}</div>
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
// провів вліво, і зʼявляється «Видалити»; далі половини екрана видаляє зразу
const swr = (attr, id, body, more = '') => `<div class="sw" ${more}><button class="swx" data-${attr}="${esc(id)}" tabindex="-1">Видалити</button><div class="swc">${body}</div></div>`;
const cut = s => { const t = String(s || '').replace(/\([^)]*\)?/g, '').replace(/\s+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
const opic = o => { const g = o.pj ? o.pj.sel : guess(o.n); return g ? pic(g) : `<i>${svg('proekt')}</i>`; };
const sub1 = o => [o.who, o.adr].filter(x => x && x !== oname(o)).join(', ');
const plrow = o => `<button class="pl sm" data-oo="${esc(o.id)}"><span class="pt"><b>${esc(cut(oname(o)))}</b>${sub1(o) || o.note ? `<span>${esc([sub1(o), o.note].filter(Boolean).join(' · ').replace(/\s+/g, ' '))}</span>` : ''}</span><i aria-hidden="true">›</i></button>`;
const plans = () => S.obj.filter(o => o.st !== 'done').sort(by);
function sugg(v) {
 const w = v.split(/[,;]/).pop().trim().toLowerCase(); if (w.length < 2) return '';
 return S.tools.filter(t => !t.take && !t.hid && !t.once && t.n.toLowerCase().includes(w)).slice(0, 4).map(t => `<button type="button" class="chip" data-sg="${esc(t.id)}">${esc(t.n)}</button>`).join('');
}
function vZavtra() {
 const tk = S.tools.filter(t => t.take), left = tk.filter(t => !t.packed).length, a = plans(), wk = role() === 'work';
 return `${wk ? '' : `<h2 class="hh">Заплановані <button class="btn" data-on="1">+ Новий</button></h2>${(S.more ? a : a.slice(0, 5)).map(plrow).join('') || '<div class="empty">Поки нічого не заплановано.</div>'}${a.length > 5 ? `<button class="lnk" data-more="1">${S.more ? 'Згорнути' : `Показати всі ${a.length}`}</button>` : ''}`}
 <h2>Взяти з собою</h2>${addF('take', 'Шуруповерт, міксер…')}<div class="chips" id="sg"></div>
 ${tk.map(t => swr('tx', t.id, `<div class="it${t.packed ? ' done' : ''}">${ck('tp', t.id, t.packed, t.n)}<button class="nm2" data-to="${esc(t.id)}" aria-expanded="${S.open === t.id}">${esc(t.n)}${t.m ? `<span class="cm">${esc(t.m)}</span>` : ''}</button><span></span>${S.open === t.id ? `<div class="act"><input class="eT" value="${esc(t.m || '')}" placeholder="Скільки, які" aria-label="Коментар"><button class="btn y" data-tm="${esc(t.id)}">Зберегти</button></div>` : ''}</div>`)).join('')}
 <div class="lks">${tk.length ? `<span>${left ? `Лишилось: ${left} з ${tk.length}` : 'Усе в машині'}</span><button class="lnk" data-clr="1">Очистити</button>` : ''}<button class="lnk" data-nav="instr">Весь список</button></div>`;
}
function vInstr() {
 const T = S.tools.filter(t => !t.once && !t.hid).sort(by), hid = S.tools.filter(t => t.hid).length, gs = [...new Set(['Дописане', ...BASE.map(t => t.g), ...T.map(t => t.g)])].filter(g => g !== 'Дописане' || T.some(t => t.g === g));
 return `${addF('tool', 'Дописати інструмент')}<p class="hint" style="margin-top:10px">Галочка: взяти з собою. Вліво: видалити. За ≡ тягни, щоб перенести.</p>${gs.map(g => `<h2 class="hh">${esc(g)} <button class="btn" data-ta="${esc(g)}" aria-label="Дописати в ${esc(g)}">+</button></h2>${S.ta === g ? addF('tool', 'Назва', `data-g="${esc(g)}"`) : ''}<div class="tg" data-g="${esc(g)}">${T.filter(t => t.g === g).map(t => swr('rt', t.id, `<div class="it">${ck('tk', t.id, t.take, t.n)}<button class="nm2" data-tk="${esc(t.id)}">${esc(t.n)}</button><span class="hd" data-drag="1" aria-hidden="true">≡</span></div>`, `data-tid="${esc(t.id)}"`)).join('')}</div>`).join('')}<div class="lks"><button class="lnk" data-all="1">Позначити все</button>${hid ? `<button class="lnk" data-unh="1">Повернути видалені: ${hid}</button>` : ''}</div>`;
}
function vFoto() {
 if (S.sub === '') return `<div class="tiles">${FOTO.map((f, i) => `<button data-fo="${i}">${pic(f[3])}${f[0]}</button>`).join('')}</div>`;
 const f = FOTO[S.sub]; return `<div class="ph">${Array.from({ length: f[2] }, (_, k) => `<button data-ph="${k + 1}" aria-label="${f[0]}, фото ${k + 1}"><img src="/foto/m-${f[1]}-${k + 1}.jpg" alt="" loading="lazy" decoding="async" width="360" height="360"></button>`).join('')}</div>`;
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
const roadOf = o => val(o.km) ? val(o.km) * 2 * KM * Math.max(1, Math.ceil(val(o.days))) : val(o.road);
const profit = o => { const s = money(o.price), d = val(o.days); return s && d ? (s - val(o.mat) - roadOf(o)) / d : 0; };
// відгук: 0 немає, 1 попросили, 2 є
const rvOf = o => o.rv ?? (o.rev ? 2 : o.sent?.v ? 1 : 0), RV = ['Немає', 'Попросили', 'Є'], RW = ['Facebook', 'list.in.ua', 'Google', 'YouTube', 'Viber', 'Усно'];
const SENT = [['f', 'gotove', 'Фото роботи'], ['p', 'pamyat', 'Памʼятку']];
const unsent = () => S.obj.filter(o => o.st === 'done' && o.ask && (SENT.some(s => !o.sent?.[s[0]]) || !rvOf(o)));
// питання, на які Andre найчастіше відповідає в коментарях
const USED = [['v', 'Вогнетривка, шт', 'вогн.'], ['c', 'Червона, шт', 'черв.'], ['m', 'Мертель, мішків', 'мертель'], ['z', 'Цемент, мішків', 'цемент'], ['k', 'Клей, мішків', 'клей'], ['u', 'Кутник, м', 'кутник']];
const ASK = ['Врахувати іншим разом', 'Чого забракло', 'За що взяти більше', 'Дверки, топка, комин'];
const used = o => [o.siz && 'розмір ' + o.siz, ...USED.filter(u => o.sp?.[u[0]]).map(u => `${u[2]} ${o.sp[u[0]]}`)].filter(Boolean).join(', ');
const fsrc = (x, small) => `/api/foto/${x}${small ? '-s' : ''}`;
const drow = o => { const v = rvOf(o); return `<button class="pl" data-oo="${esc(o.id)}"><span class="pp">${(o.ph || [])[0] ? `<img src="${esc(fsrc(o.ph[0], 1))}" alt="" loading="lazy" decoding="async">` : opic(o)}</span><span class="pt"><b>${esc(cut(oname(o)))}</b>${o.adr || o.who ? `<span>${esc(o.adr || o.who)}</span>` : ''}${o.price ? `<strong>${esc(cut(o.price))}</strong>` : ''}</span><span class="rv r${v}">${v === 2 ? '★' : '☆'}<small>${v === 2 ? esc((o.rw || [])[0] || 'є відгук') : v ? 'попросили' : 'відгук?'}</small></span></button>`; };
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
const seg = (a, k, cur) => `<div class="seg" role="group">${a.map(([v, t]) => `<button data-${k}="${esc(v)}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
function vObj() {
 const o = S.sub && O(S.sub);
 if (o) return S.ed ? vEdit(o) : vOne(o);
 const pl = plans().length;
 return `${seg([['done', `Зроблені ${S.obj.length - pl}`], ['plan', `Заплановані ${pl}`]], 'otab', S.ot)}<div class="find"><input class="srch" id="q" placeholder="Знайти: імʼя, село" aria-label="Знайти" value="${esc(S.q)}"><button class="btn y" data-on="1" aria-label="Новий обʼєкт">+</button></div><div id="ol">${olist()}</div>${admin() ? '<details class="box" data-k="o-sh" style="margin-top:24px"><summary>Таблиця</summary><a class="btn y wide" href="/api/export.csv" download="obiekty.csv">Завантажити таблицю</a><p class="hint">Формула для Google таблиці вже стоїть. Якщо зітреться, скопіюй і встав у клітинку A1 листа «з програми». У ній ключ до бази, показуй лише своїм.</p><button class="btn" data-sheet="1">Скопіювати формулу</button></details>' : ''}`;
}
const MON = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
function olist() {
 const q = S.q.trim().toLowerCase(), a = S.obj.filter(o => !q || [o.n, o.who, o.tel, o.adr, o.note, o.rev, o.price, ...Object.values(o.qa || {})].join(' ').toLowerCase().includes(q));
 if (S.ot === 'plan') return a.filter(o => o.st !== 'done').sort(by).map(plrow).join('') || '<div class="empty">Нічого немає.</div>';
 const dn = a.filter(o => o.st === 'done').sort((x, y) => (y.date || '').localeCompare(x.date || '')), no = dn.filter(o => rvOf(o) < 2); let m = null;
 return `<button class="chip" data-norev="1" aria-pressed="${S.norev}">Без відгуку: ${no.length}</button>${(S.norev ? no : dn).map(o => { const k = (o.date || '').slice(0, 7), h = k !== m ? `<h3 class="mon">${k ? `${MON[+k.slice(5) - 1]} ${k.slice(0, 4)}` : 'Без дати'}</h3>` : ''; m = k; return h + drow(o); }).join('') || '<div class="empty">Нічого немає.</div>'}`;
}
const fact = (n, v) => v ? `<div><small>${n}</small><b>${esc(v)}</b></div>` : '';
function vOne(o) {
 const g = profit(o), id = esc(o.id), dn = o.st === 'done', ph = o.ph || [], v = rvOf(o), w = !dn && o.pj ? pjSum(o.pj) : null, us = [o.siz && ['Розмір', o.siz + ' см'], ...USED.map(([k, n]) => o.sp?.[k] && [n.split(',')[0], o.sp[k] + (n.split(',')[1] || '')])].filter(Boolean);
 return `<div class="ohd"><h2>${esc(cut(oname(o)))}</h2>${sub1(o) ? `<p>${esc(sub1(o))}</p>` : ''}</div>
 <div class="act">${o.tel ? `<a class="btn y" href="${esc(tel(o.tel))}">Подзвонити</a>` : ''}${o.adr ? `<a class="btn" href="${esc(map(o.adr))}" target="_blank" rel="noopener">Карта</a>` : ''}<button class="btn" data-ed1="1">Змінити</button></div>
 ${dn || ph.length ? '' : `<button class="pjc" data-pj="${id}">${o.pj ? pic(o.pj.sel) : opic(o)}<span><b>${o.pj ? 'Відкрити проєкт' : 'Скласти проєкт'}</b>${w ? `<span>Робота ${rng(w.lo, w.hi)} грн, ${w.d} ${days(w.dn)}</span>` : '<span>Ціна і список матеріалів</span>'}</span></button>`}
 <div class="ph">${ph.map((x, i) => `<button data-ov="${i}" aria-label="Фото ${i + 1}"><img src="${esc(fsrc(x, 1))}" alt="" width="360" height="360"></button>`).join('')}<label class="addf${ph.length ? '' : ' low'}">${svg('foto')}Додати фото<input type="file" accept="image/*" multiple data-af="${id}"></label></div>
 ${!dn && ph.length ? `<button class="pjc" data-pj="${id}">${o.pj ? pic(o.pj.sel) : opic(o)}<span><b>${o.pj ? 'Відкрити проєкт' : 'Скласти проєкт'}</b></span></button>` : ''}
 <div class="facts">${fact('Ціна', o.price)}${fact('Дата', dmy(o.date))}${fact('Днів', o.days)}${fact('За день', g ? `${n1(g / RATE)} $` : '')}${fact('Дорога', roadOf(o) ? n1(roadOf(o)) + ' грн' : '')}${fact('Матеріали', val(o.mat) ? n1(val(o.mat)) + ' грн' : '')}</div>
 ${us.length ? `<h2>Скільки пішло</h2><div class="facts">${us.map(([n, x]) => fact(n, x)).join('')}</div>` : ''}
 <h2>Коментар</h2>${o.note ? `<p class="txt">${esc(o.note)}</p>` : ''}${addF('note', 'Дописати коментар')}
 ${dn ? `<div class="qa">${ASK.map((q, i) => `<label><span>${q}</span><textarea rows="1" data-qa="${i}" placeholder="…">${esc(o.qa?.[i] || '')}</textarea></label>`).join('')}</div>
 <h2>Відгук</h2>${seg(RV.map((t, i) => [i, t]), 'rv', v)}${v < 1 ? '<button class="btn y wide" data-sn="vidguk" data-k2="v">Попросити відгук</button>' : ''}${v === 2 ? `<div class="chips">${RW.map(x => `<button class="chip" data-rw="${x}" aria-pressed="${(o.rw || []).includes(x)}">${x}</button>`).join('')}</div><textarea data-of="rev" placeholder="Що написали" aria-label="Текст відгуку" style="min-height:80px;margin-top:10px">${esc(o.rev ?? '')}</textarea>` : ''}
 ${o.ask ? `<h2>Скинути господарю</h2>${SENT.map(([k, t, n]) => `<div class="it">${ck('os', k, o.sent?.[k], n)}<span class="nm2" style="display:grid;align-items:center">${n}</span><button class="btn" data-sn="${t}" data-k2="${k}">${k === 'f' ? 'Текст' : 'Переслати'}</button></div>`).join('')}` : ''}` : `<button class="btn y wide" data-od="${id}" style="margin-top:22px">Обʼєкт готовий</button>`}`;
}
const roadT = o => val(o.km) ? `Дорога туди й назад: ${Math.max(1, Math.ceil(val(o.days)))} ${days(Math.max(1, Math.ceil(val(o.days))))} × ${num(val(o.km) * 2)} км = ${n1(roadOf(o))} грн` : 'Впиши кілометри в один бік, дорогу порахую сам.';
function vEdit(o) {
 const id = esc(o.id), f = (l, k, more = '') => inp(l, `data-of="${k}"`, o[k] ?? '', more);
 return `${f('Що робимо', 'n', 'placeholder="Груба + плита"')}<div class="two">${f('Імʼя', 'who')}${f('Телефон', 'tel', 'type="tel"')}</div>${f('Адреса', 'adr')}${f('Ціна (1000$ або 21000)', 'price')}<div class="two">${f('Дата', 'date', 'type="date"')}${f('Скільки днів', 'days', 'inputmode="decimal"')}${f('Кілометрів в один бік', 'km', 'inputmode="decimal"')}${f('Наші матеріали, грн', 'mat', 'inputmode="numeric" placeholder="якщо купили ми"')}</div><p class="hint" id="rd">${roadT(o)}</p>
 <label class="f">Коментар<textarea data-of="note">${esc(o.note ?? '')}</textarea></label>
 <details class="box" data-k="o-sp"><summary>Скільки пішло</summary><div class="two">${USED.map(([k, n]) => inp(n, `data-osp="${k}"`, o.sp?.[k] ?? '', 'inputmode="decimal"')).join('')}</div>${f('Розмір, см', 'siz', 'placeholder="115 × 52 × 210"')}</details>
 ${(o.ph || []).length ? `<details class="box" data-k="o-ph"><summary>Прибрати фото</summary><div class="ph">${o.ph.map((x, i) => `<div><img src="${esc(fsrc(x, 1))}" alt="" width="360" height="360"><button class="x" data-oxf="${esc(x)}" aria-label="Прибрати фото ${i + 1}">✕</button></div>`).join('')}</div></details>` : ''}
 <button class="btn y wide" data-ed0="1">Готово</button><div class="lks">${o.st === 'done' ? `<button class="lnk" data-od="${id}">Повернути в заплановані</button>` : ''}<button class="lnk" data-ox="${id}">Видалити обʼєкт</button></div>`;
}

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
 return swr('rm2', t.id, `<div class="it${t.done ? ' done' : ''}">${ck('d', t.id, t.done, t.t)}<button class="nm2${o ? '' : ' clip'}" data-o="${id}" aria-expanded="${o}">${esc(t.t)}</button><span class="tag">${t.done ? dm(t.at) : t.tom ? '★' : ''}</span>${o ? `<div class="act">${e ? `<input class="eT" value="${esc(t.t)}" aria-label="Текст"><button class="btn y" data-sv="${id}">Зберегти</button>` : `${t.done ? '' : `<button class="btn" data-tt="${id}">${t.tom ? 'Не важливе' : '★ Важливе'}</button>`}<button class="btn" data-ed="${id}">Змінити</button>`}</div>` : ''}</div>`);
}
const due = q => (q.last ? ago(q.last) : 99) >= q.every;
function vSpravy() {
 const dn = S.tasks.filter(t => t.done).sort((a, c) => (c.at || '').localeCompare(a.at || '')), op = S.tasks.filter(t => !t.done).sort(by), N = slots.length, c0 = dn.length + S.obj.filter(o => o.st === 'done' && o.ask).length;
 const L = Math.floor(c0 / N), n = c0 && c0 % N === 0 ? N : c0 % N, anim = S.built >= 0 && c0 > S.built; S.built = c0;
 const cs = [...new Set([...CATS, ...op.map(t => t.c)])], cur = cs.includes(S.cat) ? S.cat : cs[0], st = op.filter(t => t.tom);
 return `<div class="stv"><p><b>${n === N ? `Груба ${L} готова` : `${n} з ${N} цеглин`}</b>${n === N ? 'Наступна справа почне нову.' : 'Справа = цеглина.'}</p>${stove(n, anim)}</div>
 <div class="posts">${[...S.posts].sort(by).map(q => { const now = due(q), a = q.last ? ago(q.last) : 99; return `<button class="${now ? 'now' : ''}" data-ps="${esc(q.id)}"><b>${esc(q.n)}</b><span>${now ? 'пора виставити' : `через ${q.every - a} ${days(q.every - a)}`}</span></button>`; }).join('')}${unsent().slice(0, 3).map(o => `<button class="now" data-oo="${esc(o.id)}"><b>${esc(cut(oname(o)))}</b><span>скинути господарю</span></button>`).join('')}</div>
 ${st.length ? `<h2>★ Важливе</h2>${st.map(task).join('')}` : ''}
 <div class="chips cats">${cs.map(c => { const k = op.filter(t => t.c === c).length; return `<button class="chip" data-cat="${esc(c)}" aria-pressed="${c === cur}">${esc(CN[c] || c)}${k ? ` ${k}` : ''}</button>`; }).join('')}</div>
 ${addF('task', 'Дописати', `data-c="${esc(cur)}"`)}${op.filter(t => t.c === cur && !t.tom).map(task).join('') || '<div class="empty">Тут порожньо.</div>'}
 <details class="dn" data-k="dn"><summary>Зроблено: ${dn.length}</summary>${dn.map(task).join('')}</details>`;
}
function vIdei() {
 if (S.items) return `<p class="hint">${S.ai ? 'Перевір, чи все правильно.' : 'Розумний помічник зараз не відповів, тому розклав просто по словах. Перевір розділи.'}</p>${S.items.map((x, i) => `<div class="id"><input data-it="${i}" value="${esc(x.t)}" aria-label="Справа"><button class="x" data-ix="${i}" aria-label="Прибрати">✕</button><select data-ic="${i}" aria-label="Розділ">${CATS.map(c => `<option value="${c}"${c === x.c ? ' selected' : ''}>${CN[c] || c}</option>`).join('')}</select></div>`).join('')}<button class="btn y wide" data-iadd="1">Додати все у Справи</button><button class="btn wide" data-iback="1">Назад до тексту</button>`;
 const v = S.tasks.filter(t => t.c === 'Відео' && !t.done).sort(by);
 return `<p class="hint">Диктуй усе підряд, програма сама розкладе.</p><textarea id="idea" aria-label="Ідеї" style="min-height:220px" placeholder="Зняти як кладемо комин, купити круг на станок, поклеїти оголошення в Іваничах…">${esc(S.idea)}</textarea><button class="btn y wide" data-igo="1"${S.wait ? ' disabled' : ''}>${S.wait ? 'Розкладаю…' : 'Розкласти'}</button><h2>План відео</h2>${v.map(task).join('')}${addF('task', 'Дописати відео', 'data-c="Відео"')}`;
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
const NET = { yt: ['YouTube', '#d6322e', /youtube/i], fb: ['Facebook', '#2a6fc4', /facebook/i], tt: ['TikTok', '#14805a', /tiktok/i], st: ['Сайт', '#b5651d'] };
const PAL = ['#a8331b', '#ffb800', '#2a6fc4', '#14805a', '#7a5ba8', '#8d837b', '#d98a5b'];
const goalOf = k => S.stats?.goals.find(g => NET[k][2]?.test(g.n)), lineOf = k => S.stats?.lines.find(l => NET[k][2]?.test(l.n)), listOf = re => S.stats?.lists.find(l => re.test(l.n) || re.test(l.s || ''));
const week = () => (S.site?.days || []).slice(-7);
// кружечок: скільки є з цілі
function ring(k, v, goal, big, small) {
 const C = 2 * Math.PI * 52, q = goal ? Math.min(1, v / goal) : 1;
 return `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="#f0e9e4"/><circle cx="60" cy="60" r="52" stroke="${k}" stroke-dasharray="${C * q} ${C}" transform="rotate(-90 60 60)"${q ? '' : ' opacity="0"'}/><text x="60" y="${small ? 62 : 70}" class="b">${big}</text>${small ? `<text x="60" y="82">${small}</text>` : ''}</svg>`;
}
function donut(l) {
 const sum = l.rows.reduce((a, r) => a + r.v, 0) || 1, C = 2 * Math.PI * 42; let at = 0;
 return `<div class="don"><svg viewBox="0 0 120 120" aria-hidden="true">${l.rows.map((r, i) => { const d = r.v / sum * C, x = `<circle cx="60" cy="60" r="42" fill="none" stroke="${PAL[i % 7]}" stroke-width="26" stroke-dasharray="${Math.max(0, d - 1.5)} ${C}" stroke-dashoffset="${-at}" transform="rotate(-90 60 60)"/>`; at += d; return x; }).join('')}</svg><ul>${l.rows.map((r, i) => `<li><i style="background:${PAL[i % 7]}"></i>${esc(r.n)}<b>${num(r.v)}${esc((l.u || '').trim())}</b></li>`).join('')}</ul></div>`;
}
// два списки в одному: спільні рядки, два кольори
function duo(a, b, ca, cb, na, nb) {
 const share = l => { const s = l.u ? 1 : l.rows.reduce((q, r) => q + r.v, 0) / 100 || 1; return Object.fromEntries(l.rows.map(r => [r.n, r.v / s])); };
 const A = share(a), Z = share(b), ks = [...new Set([...a.rows, ...b.rows].map(r => r.n))].sort(a.u ? (x, y) => parseInt(x) - parseInt(y) : (x, y) => (A[y] || 0) + (Z[y] || 0) - (A[x] || 0) - (Z[x] || 0)), m = Math.max(...Object.values(A), ...Object.values(Z));
 const t = (v, c) => `<div class="track"><i style="width:${(v || 0) / m * 100}%;background:${c}"></i></div>`;
 return `<p class="leg"><i style="background:${ca}"></i>${na}<i style="background:${cb}"></i>${nb}</p>${ks.map(k => `<div class="duo"><span>${esc(k)}</span><div>${t(A[k], ca)}${t(Z[k], cb)}</div></div>`).join('')}`;
}
const hbar = (l, c) => { const m = Math.max(...l.rows.map(r => r.v)) || 1; return l.rows.map(r => `<div class="hb"><span>${esc(r.n)}</span><b>${num(r.v)}${esc(l.u || '')}</b><div class="track"><i style="width:${r.v / m * 100}%;background:${c}"></i></div></div>`).join(''); };
const chart = (id, l, c) => `<svg class="ch" id="${id}" style="--txt:${c}" role="img" aria-label="${esc(l)}"></svg>`;
// усі мережі разом: скільки людей додалось від першого дня
function multi(el, ls) {
 const W = el.clientWidth; if (!W) return; const H = 210, all = ls.flatMap(l => l.pts.map(q => +new Date(q.d + 'T12:00'))), x0 = Math.min(...all), x1 = Math.max(...all), hi = Math.max(1, ...ls.flatMap(l => l.pts.map(q => q.v - l.pts[0].v))), X = d => 8 + (d - x0) / (x1 - x0 || 1) * (W - 66), Y = v => H - 28 - v / hi * (H - 54);
 el.innerHTML = ls.map(l => { const Q = l.pts.map(q => [X(+new Date(q.d + 'T12:00')), Y(q.v - l.pts[0].v)]), z = Q[Q.length - 1]; return `<polyline points="${Q.map(q => q.join()).join(' ')}" fill="none" stroke="${l.c}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${z[0]}" cy="${z[1]}" r="6" fill="${l.c}"/><text class="v" x="${z[0] + 10}" y="${z[1] + 5}">+${n1(l.pts[l.pts.length - 1].v - l.pts[0].v)}</text>`; }).join('') + `<text x="8" y="${H - 6}">${dm(new Date(x0).toLocaleDateString('sv-SE'))}</text><text x="${W - 58}" y="${H - 6}" text-anchor="end">${dm(new Date(x1).toLocaleDateString('sv-SE'))}</text>`;
}
function charts() {
 if (S.tab !== 'cyfry') return; const s = S.stats;
 if ($('sb')) bars($('sb'), S.site.days.slice(-35).map(q => [q.d, q.v]));
 if (!s) return;
 if ($('ml')) multi($('ml'), ['yt', 'fb'].map(k => ({ ...lineOf(k), c: NET[k][1] })).filter(l => l.pts?.length > 1));
 if ($('ln')) { const l = lineOf(S.ct); line($('ln'), l.pts.map(q => [q.d, q.v]), l.goal); }
 if ($('vb')) bars($('vb'), s.views.map(q => [q.d, q.v]));
}
new ResizeObserver(charts).observe($('main'));
const tile = (k, v, goal, w) => `<button class="rt" data-ct="${k}">${ring(NET[k][1], v, goal, n1(v), goal ? `з ${n1(goal)}` : 'за тиждень')}<b>${NET[k][0]}</b><span>${w}</span></button>`;
const upd = t => `<p class="leg">${t}</p>`, full = k => `<a class="lnk" href="${LIVE[k]}" target="_blank" rel="noopener">Відкрити ${NET[k][0]}</a>`;
function vNet(k) {
 const g = goalOf(k), l = lineOf(k), c = NET[k][1], s = S.stats; if (!g) return '<div class="empty">Цифр ще немає.</div>';
 const ag = s.lists.find(x => / %|%/.test(x.u || '') && NET[k][2].test(x.s || '')), ct = s.lists.find(x => !x.u && NET[k][2].test(x.s || ''));
 return `<div class="big1">${ring(c, g.v, g.goal, n1(g.v), `з ${n1(g.goal)}`)}<div><b>${g.v >= g.goal ? 'Ціль є!' : `Ще ${n1(g.goal - g.v)}`}</b><span>+${n1(g.w || 0)} за тиждень</span></div></div>
 ${l ? `<h2>Як росте</h2>${chart('ln', l.n, c)}` : ''}${k === 'yt' && s.views?.length ? `<h2>Перегляди по днях</h2>${chart('vb', 'Перегляди по днях', c)}` : ''}
 ${k === 'yt' && S.site?.yt?.length ? `<h2>Останні відео</h2>${hbar({ rows: S.site.yt.slice(0, 8).map(x => ({ n: x.t, v: x.v })) }, c)}` : ''}
 ${ag ? `<h2>Скільки їм років</h2>${donut(ag)}` : ''}${ct ? `<h2>Звідки вони</h2>${hbar(ct, c)}` : ''}${upd(`Цифри на ${dm(s.date)}, оновлюються щосереди.`)}${full(k)}`;
}
function vSite() {
 const y = week(), l = y[y.length - 1], c = NET.st[1], w = y.reduce((q, x) => q + x.v, 0), m = y.reduce((q, x) => q + x.m, 0), sc = y.filter(x => x.sc), tm = y.filter(x => x.tm), avg = (a, k) => a.length ? a.reduce((q, x) => q + x[k], 0) / a.length : 0, src = {};
 for (const d of y) for (const [n, v] of Object.entries(d.src || {})) src[n] = (src[n] || 0) + v;
 const ac = listOf(/що роблять/i), ct = listOf(/звідки люди на сайті/i), sr = Object.entries(src).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, v]) => ({ n, v }));
 if (!l) return '<h2>Підключити сайт</h2><p class="hint">Встав ключ із Clarity: Settings → Data Export → Generate new API token.</p><input id="clk" type="password" autocomplete="off" class="srch" placeholder="Ключ із Clarity" aria-label="Ключ із Clarity"><button class="btn y wide" data-site="1">Підключити</button>';
 return `<div class="rings">${ring(c, w, 0, n1(w), y.length < 7 ? `за ${y.length} ${days(y.length)}` : 'за тиждень')}${w ? ring('#2a6fc4', m, w, Math.round(m / w * 100) + '%', 'з телефону') : ''}${sc.length ? ring('#14805a', avg(sc, 'sc'), 100, Math.round(avg(sc, 'sc')) + '%', 'прогортали') : ''}${tm.length ? ring('#7a5ba8', 1, 0, Math.round(avg(tm, 'tm')) + ' с', 'на сайті') : ''}</div>
 ${S.site.days.length > 1 ? `<h2>Заходи по днях</h2>${chart('sb', 'Заходи по днях', c)}` : ''}${sr.length ? `<h2>Звідки зайшли</h2>${donut({ rows: sr })}` : ''}
 ${ac ? `<h2>Що там роблять</h2>${donut({ rows: ac.rows.filter(r => r.v) })}` : ''}${ct ? `<h2>З яких міст</h2>${hbar(ct, c)}` : ''}
 ${upd(`Заходи до ${dm(l.d)}, оновлюються самі щодня.${ac ? ` Натискання й міста на ${dm(S.stats.date)}, щосереди.` : ''}`)}<div class="lks"><button class="lnk" data-site="1">Оновити зараз</button>${full('st')}</div>`;
}
function vCyfry() {
 const s = S.stats, y = week(), t = seg([['all', 'Усе'], ...Object.entries(NET).map(([k, n]) => [k, n[0]])], 'ct', S.ct);
 if (S.ct === 'st') return t + vSite(); if (S.ct !== 'all') return t + vNet(S.ct);
 const g = ['yt', 'fb', 'tt'].map(k => [k, goalOf(k)]).filter(x => x[1]), pc = (s?.lists || []).filter(l => l.u), ag = [pc.find(l => /youtube/i.test(l.s)), pc.find(l => /facebook/i.test(l.s))], ct = [listOf(/звідки люди на сайті/i), listOf(/звідки люди в групі/i)];
 return `${t}<div class="rts">${g.map(([k, x]) => tile(k, x.v, x.goal, `+${n1(x.w || 0)} за тиждень`)).join('')}${y.length ? tile('st', y.reduce((q, x) => q + x.v, 0), 0, 'заходи') : ''}</div>
 ${s ? `<h2>Скільки людей додалось</h2><p class="leg"><i style="background:${NET.yt[1]}"></i>YouTube<i style="background:${NET.fb[1]}"></i>Facebook</p>${chart('ml', 'Ріст YouTube і Facebook', '#a8331b')}` : ''}
 ${ag[0] && ag[1] ? `<h2>Скільки років нашим людям</h2>${duo(ag[0], ag[1], NET.yt[1], NET.fb[1], 'YouTube', 'Facebook')}` : ''}${ct[0] && ct[1] ? `<h2>Звідки вони</h2>${duo(ct[0], ct[1], NET.st[1], NET.fb[1], 'Сайт', 'Facebook')}` : ''}`;
}

/* ---------- шпаргалка, відповіді, працівник ---------- */
const vShp = () => SHP.map(([n, a], i) => `<details class="box" data-k="sh${i}"><summary>${n}</summary>${a.map(([h, l]) => `<h3>${h}</h3><ul>${l.map(t => t[0] === '!' ? `<li class="w">${esc(t.slice(2))}</li>` : `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</details>`).join('');
const txt = k => S.texts.find(x => x.id === k)?.t ?? TXT.find(x => x[0] === k)[2];
const vVidp = () => `<p class="hint">Відкрий, за потреби зміни і натисни «Переслати».</p>${TXT.map(([k, n]) => `<details class="box" data-k="tx-${k}"><summary>${n}</summary><textarea data-tx2="${k}" aria-label="${n}" style="min-height:220px"${role() === 'work' ? ' readonly' : ''}>${esc(txt(k))}</textarea><button class="btn y wide" data-sn="${k}">Переслати</button></details>`).join('')}`;
const rates = () => ({ rate: 100, pct: 15, ...strip(cfg('pay')) });
const owed = n => S.work.filter(w => w.who === n && !w.pd), hrs = a => a.reduce((q, w) => q + val(w.h), 0);
function payOf() { const c = S.calc, r = rates(), o = O(c.obj); return Math.max(0, Math.round(r.rate * hrs(owed(S.wa.slice(2))) + (o ? r.pct / 100 * Math.max(0, money(o.price) - roadOf(o) - val(o.mat)) : 0))); }
const wform = who => `<form id="wf" data-who="${esc(who)}"><div class="two"><label class="f">Дата<input name="date" type="date" value="${today()}" required></label><label class="f">Годин<input name="h" inputmode="decimal" required></label></div><label class="f">Де і що робив<input name="place"></label><button class="btn y wide">Записати</button></form>`;
function hist(n) {
 const a = [...S.work.filter(w => w.who === n).map(w => ({ ...w, k: 'wx' })), ...S.pay.filter(w => w.who === n).map(w => ({ ...w, k: 'px' }))].sort((x, y) => (y.date || '').localeCompare(x.date || ''));
 return a.length ? `<details class="dn" data-k="wh-${esc(n)}"><summary>Історія</summary>${a.map(w => { const t = `<div class="wh1"><span>${dm(w.date)}</span><span>${esc(w.place || w.note || (w.k === 'px' ? 'виплата' : ''))}</span><b class="${w.k}">${w.k === 'px' ? n1(w.pay) + ' грн' : num(w.h) + ' год'}</b></div>`; return admin() || w.k === 'wx' ? swr(w.k, w.id, t) : t; }).join('')}</details>` : '';
}
function wcard(n) {
 const u = owed(n), h = hrs(u), r = rates(), m = today().slice(0, 7), pd = S.pay.filter(w => w.who === n && (w.date || '').startsWith(m)).reduce((q, w) => q + val(w.pay), 0), me = !admin();
 return `<div class="card"><b>${esc(n)}</b><div class="rings">${ring('#a8331b', h, 0, num(h), 'годин винні')}${ring('#14805a', pd, 0, n1(pd), 'грн місяць')}</div>
 ${me ? '' : `<div class="btns"><button class="btn" data-wa="h:${esc(n)}">Записати години</button><button class="btn y" data-wa="p:${esc(n)}">Заплатити${h ? ` ${n1(h * r.rate)}` : ''}</button></div>`}
 ${S.wa === 'h:' + n ? wform(n) : ''}${S.wa === 'p:' + n ? `<div style="margin-top:14px"><label class="f">Додати ${num(r.pct)}% від обʼєкта (не обовʼязково)<select data-cf="obj"><option value="">Тільки за години</option>${S.obj.filter(o => o.st === 'done' && o.price).sort((a, d) => (d.date || '').localeCompare(a.date || '')).slice(0, 15).map(o => `<option value="${esc(o.id)}"${S.calc.obj === o.id ? ' selected' : ''}>${esc([cut(oname(o)), o.adr].filter(Boolean).join(', '))}</option>`).join('')}</select></label>${inp('Скільки, грн', 'id="payv" inputmode="numeric"', payOf())}<button class="btn y wide" data-pay="${esc(n)}">Записати виплату</button></div>` : ''}${hist(n)}</div>`;
}
function vPrac() {
 if (!admin()) return wcard(S.me.name) + '<h2>Записати години</h2>' + wform(S.me.name);
 const r = rates();
 return `${S.users.map(u => wcard(u.name)).join('') || '<div class="empty">Поки нікого. Додай імʼя і код, і людина ввійде зі свого телефона.</div>'}
 <details class="box" data-k="w-add"><summary>Додати працівника</summary><form id="uf" autocomplete="off"><div class="two"><label class="f">Імʼя<input name="name" maxlength="40" required></label><label class="f">Код, від 6 знаків<input name="code" minlength="6" maxlength="64" required></label></div><button class="btn y wide">Додати</button></form><p class="hint">Бачить: інструменти, фото, розрахунок, шпаргалку, свої години. Клієнтів, справ і цифр не бачить.</p>${S.users.map(u => `<button class="lnk" data-ux="${esc(u.name)}">Прибрати: ${esc(u.name)}</button>`).join('')}</details>
 <details class="box" data-k="w-rate"><summary>Скільки платимо</summary><div class="two">${inp('Грн за годину', 'data-cr="rate" inputmode="numeric"', r.rate)}${inp('% від обʼєкта', 'data-cr="pct" inputmode="decimal"', r.pct)}</div></details>`;
}

/* ---------- екран ---------- */
const V = { zavtra: vZavtra, proekt: vProekt, instr: vInstr, foto: vFoto, obj: vObj, spravy: vSpravy, idei: vIdei, cyfry: vCyfry, shp: vShp, vidp: vVidp, prac: vPrac };
let shown = '';
function render() {
 if (!S.me) return;
 const main = $('main'), f = document.activeElement, inMain = main.contains(f), keyOf = e => [...e.attributes].filter(a => a.name.startsWith('data-') || a.name === 'id').map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
 const fkey = inMain ? (f.tagName === 'INPUT' && f.closest('form.add') ? 'form' + keyOf(f.closest('form')) + ' input' : keyOf(f)) : '', where = [S.tab, S.sub, p.step, p.var, S.ed, S.cat, S.ct, S.ot].join('|');
 const same = where === shown, op = same ? [...main.querySelectorAll('details[open][data-k]')].map(d => d.dataset.k) : [];
 const drafts = same ? [...main.querySelectorAll('form')].map(fm => [...fm.elements].map(e => e.value)) : [];
 main.innerHTML = V[S.tab](); shown = where;
 for (const k of op) main.querySelector(`details[data-k="${k}"]`)?.setAttribute('open', '');
 if (same) { const fs = [...main.querySelectorAll('form')]; if (fs.length === drafts.length) fs.forEach((fm, i) => [...fm.elements].forEach((e, j) => { if (e.tagName === 'INPUT' && drafts[i][j]) e.value = drafts[i][j]; })); if (fkey) main.querySelector(fkey)?.focus({ preventScroll: true }); }
 const deep = (S.tab === 'proekt' && (p.step > 1 || p.var || p.oid)) || (['foto', 'obj'].includes(S.tab) && S.sub !== '');
 $('back').hidden = !deep; $('burger').hidden = deep;
 $('hd').textContent = S.tab === 'proekt' ? (p.step === 1 ? (p.var ? 'Барбекю' : 'Проєкт') : p.step === 2 ? pname() : 'Перед відправкою') : S.tab === 'foto' && S.sub !== '' ? FOTO[S.sub][0] : S.tab === 'obj' && S.sub ? (S.ed ? 'Змінити' : 'Обʼєкт') : S.tab === 'prac' && !admin() ? 'Мої години' : PAGES[S.tab];
 const bb = S.tab === 'proekt' ? pbar() : ''; $('bar').innerHTML = bb; $('bar').hidden = !bb; $('bar').classList.toggle('b3', p.step === 2);
 const n = admin() ? S.posts.filter(due).length + unsent().length : 0; $('burger').innerHTML = '☰ Меню' + (n ? `<i aria-label="нагадувань: ${n}">${n}</i>` : '');
 $('nav').innerHTML = NAV.map(k => `<button data-nav="${k}"${S.tab === k ? ' aria-selected="true" aria-current="page"' : ''}>${svg(k)}${k === 'foto' ? 'Фото' : PAGES[k]}</button>${k === 'proekt' && admin() ? `<a href="/grubka/?z=1">${svg('g3')}Грубка 3D</a>` : ''}`).join('');
 document.querySelectorAll('.qa textarea').forEach(grow);
 charts(); if (S.tab === 'proekt') savePj();
}
const grow = e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + 4 + 'px'; };
function go(t) { S.tab = t; S.sub = ''; S.ed = false; S.open = S.edit = S.ta = S.wa = ''; if (t === 'proekt') { p.step = 1; p.var = false; p.oid = ''; } render(); scrollTo(0, 0); }
function drawer(o) {
 if (o) $('drw').innerHTML = `<button class="cl" data-close="1">✕ Закрити</button>${MENU[admin() ? 'admin' : 'work'].map(k => `<button data-nav="${k}" aria-current="${S.tab === k}">${svg(k)}${k === 'prac' && !admin() ? 'Мої години' : PAGES[k]}</button>`).join('')}<p>Наші сторінки</p>${LINKS.map(([n, u, i], j) => `<div class="lk"><div>${svg(i)}${n}</div><div class="two"><a href="${u}" target="_blank" rel="noopener">Подивитись</a><button data-ls="${j}">Переслати</button></div></div>`).join('')}<button data-out="1">${svg('out')}Вийти</button>${role() === 'admin' ? '<button data-dev="1" class="dvb">Змінити коди, хто зайшов</button><div id="dv" hidden></div>' : admin() ? '<button data-dev="1" class="dvb">Змінити свій код</button><div id="dv" hidden></div>' : ''}`;
 $('dr').hidden = !o; if (o) $('drw').firstChild.focus(); else $('burger').focus({ preventScroll: true });
}
// пристрої, з яких зайшли. Айфон моделі не каже, лише «iPhone»
const devN = u => !u ? 'пристрій ще невідомий' : (/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' + (/Android[^;)]*; ([^;)]{2,40}?)(?: Build|\))/.exec(u)?.[1] || '').replace(/^(?!$)/, ' ') : /Macintosh/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Інший пристрій') + ', ' + (/Edg/.test(u) ? 'Edge' : /OPR/.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'з іконки');
const whenT = t => new Date(t).toLocaleString('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
// форма нових кодів: в Andre два поля, у тата одне
const codeF = rec => { const a = role() === 'admin', inp = (n, t, q) => `<label class="f">${t}<input name="${n}" minlength="6" maxlength="64" ${q} autocapitalize="none" autocorrect="off" spellcheck="false"></label>`;
 return `<form id="bf" autocomplete="off">${inp('a', 'Мій новий код', a ? '' : 'required')}${a ? inp('t', 'Новий код тата', '') : ''}${inp('old', a && rec ? 'Запасний код (з папірця)' : 'Мій теперішній код', 'required')}<button class="btn y wide">Змінити</button></form><p>${a ? 'Можна змінити один або обидва. ' : ''}Від 6 знаків. Запиши код, потім програма його не покаже. На інших телефонах треба увійти знову.</p>`; };
async function devs() {
 const { list: l, rec } = await api('GET', '/api/dev'), el = $('dv'); if (!el) return; el.hidden = false;
 el.innerHTML = codeF(rec) + '<h3>Хто зайшов</h3>' + l.map(x => `<div class="dv"><b>${esc(x.who)}: ${esc(devN(x.ua))}</b>${x.me ? '<i>цей пристрій</i>' : ''}<span>${x.seen ? `Відкривали: ${whenT(x.seen)}<br>` : ''}${x.city ? `Місто приблизно: ${esc(x.city)}<br>` : ''}Увійшли: ${whenT(x.at)}</span>${x.me ? '' : `<button data-dx="${x.id}">Вийти там</button>`}</div>`).join('') + '<p>Не впізнаєш пристрій? Натисни «Вийти там» і зміни код.</p>' + (rec ? '' : '<div class="rc"><b>Створи запасний код</b><span>З ним ти завжди зайдеш і зміниш код. Без нього ніхто не забере в тебе доступ, навіть якщо взнає твій код.</span><button data-rc="1">Створити</button></div>');
}
const sure = (e, t) => { if (e.dataset.sure) return true; e.dataset.sure = 1; e.textContent = t; setTimeout(() => { if (e.isConnected) render(); }, 4000); return false; };
const openObj = id => { S.from = S.tab === 'obj' ? '' : S.tab === 'proekt' ? '' : S.tab; S.tab = 'obj'; S.sub = id; S.ed = false; };
const O = i => S.obj.find(x => x.id === i), T = i => S.tasks.find(x => x.id === i), L = i => S.tools.find(x => x.id === i);
async function each(a, fn) { for (const x of a) await fn(x); }

document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('dr').hidden) drawer(false); if (!$('vw').hidden) vclose(); } if (!$('vw').hidden && /^Arrow(Left|Right)$/.test(e.key)) step(e.key === 'ArrowRight' ? 1 : -1); });
document.addEventListener('click', async ev => {
 const g3 = ev.target.closest('a[data-g3]')?.dataset.g3; if (g3) LS.set('grubka3', O(g3)?.g3 || null);
 if (ev.target === $('dr')) return drawer(false);
 const e = ev.target.closest('button'); if (!e) return; const d = e.dataset;
 if (d.nav) { if (!$('dr').hidden) drawer(false); go(d.nav); }
 else if (e.id === 'burger') drawer(true);
 else if (d.close) drawer(false);
 else if (d.dev) { if (!$('dv').hidden) $('dv').hidden = true; else if (role() !== 'admin') { $('dv').innerHTML = codeF(false); $('dv').hidden = false; } else devs().catch(x => toast(noNet(x) ? 'Потрібен інтернет' : 'Не вийшло')); }
 else if (d.rc) { e.disabled = true; api('POST', '/api/rec').then(r => { e.parentNode.innerHTML = `<b>Твій запасний код</b><strong>${esc(r.code)}</strong><span>Запиши його на папері й сховай. Більше програма його не покаже. Нікому не пересилай.</span>`; }, x => { e.disabled = false; toast(x.s === 409 ? 'Запасний код уже створено' : 'Не вийшло. Перевір інтернет'); }); }
 else if (d.dx) { if (sure(e, 'Точно вийти там?')) api('DELETE', '/api/dev', { id: d.dx }).then(devs).then(() => toast('Там вийшли'), () => toast('Не вийшло')); }
 else if (d.site) {
  const key = $('clk')?.value.trim(); if ($('clk') && !key) return toast('Спершу встав ключ'); e.disabled = true; toast('Беру цифри…');
  api('POST', '/api/site', { key: key || '' }).then(r => { S.site = r.site; render(); toast('Готово'); }, x => { e.disabled = false; toast({ key: 'Clarity не прийняв ключ', limit: 'На сьогодні досить, спробуй завтра', nokey: 'Спершу встав ключ' }[x.why] || 'Не вдалось, спробуй пізніше'); });
 } else if (d.ls) { const l = LINKS[d.ls]; share({ title: l[0], url: l[1] }); }
 else if (d.out) { if (sure(e, Object.keys(que()).length ? 'Є невідправлені зміни, вони пропадуть. Вийти?' : 'Точно вийти?')) { try { await api('POST', '/api/logout'); } catch (x) { if (noNet(x)) return toast('Для виходу треба інтернет'); } LS.set('snap', null); LS.set('que', null); location.reload(); } }
 else if (e.id === 'back') { if (S.tab === 'proekt') { if (p.step === 2 && p.oid || p.step === 1 && !p.var) { openObj(p.oid); p.oid = ''; } else if (p.step > 1) p.step--; else p.var = false; p.mode = ''; } else if (S.ed) S.ed = false; else { S.sub = ''; if (S.from) { S.tab = S.from; S.from = ''; } } render(); scrollTo(0, 0); }
 else if (d.undo) { const f = undo; $('toast').classList.remove('on', 'act1'); undo = null; f?.(); }
 // проєкт
 else if (d.main && MAIN[d.main][2]) { p.var = true; render(); scrollTo(0, 0); }
 else if (d.main || d.bq) { p.sel = [...(d.bq ? BBQ[d.bq] : MAIN[d.main])[1]]; p.ch = Math.max(0, ...p.sel.map(g => G[g][2])) || 1; p.m = !p.sel.length || p.sel.some(g => G[g][2]) ? 5 : 0; p.f = -1; calc(); p.step = 2; render(); scrollTo(0, 0); }
 else if (d.pnew) { const o = { id: nid(), n: pname(), st: 'plan', o: -Date.now(), pj: pjOf() }; put('obj', o); openObj(o.id); S.ed = true; render(); toast('Допиши, для кого це'); }
 else if (d.pj) { openPj(O(d.pj)); render(); scrollTo(0, 0); }
 else if (d.ptype) { p.step = 1; p.var = false; render(); scrollTo(0, 0); }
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
 else if (d.tx) { const t = L(d.tx); S.open = ''; t.once ? del('tools', t.id) : put('tools', { ...t, take: false, packed: false }); toast('Прибрано', () => put('tools', t)); }
 else if (d.sg) { const i = document.querySelector('form[data-f=take] input'), a = i.value.split(/[,;]/); a.pop(); i.value = a.length ? a.join(',') + ', ' : ''; $('sg').innerHTML = ''; put('tools', { ...L(d.sg), take: true, packed: false }); }
 else if (d.more) { S.more = !S.more; render(); }
 else if (d.ta) { S.ta = S.ta === d.ta ? '' : d.ta; render(); document.querySelector('form[data-g] input')?.focus(); }
 else if (d.unh) each(S.tools.filter(t => t.hid), t => put('tools', { ...t, hid: false }));
 else if (d.tk) { const t = L(d.tk); put('tools', { ...t, take: !t.take, packed: false }); }
 else if (d.rt) { const t = L(d.rt); put('tools', { ...t, hid: true, take: false, packed: false }); toast('Видалено', () => put('tools', t)); }
 else if (d.all) each(S.tools.filter(t => !t.take && !t.hid), t => put('tools', { ...t, take: true, packed: false }));
 else if (d.clr) { if (sure(e, 'Точно очистити?')) { each(S.tools.filter(t => t.take), t => t.once ? del('tools', t.id) : put('tools', { ...t, take: false, packed: false, m: '' })); } }
 // фото
 else if (d.fo) { S.sub = +d.fo; render(); scrollTo(0, 0); }
 else if (d.ph) view(S.sub, +d.ph);
 else if (e.id === 'vx') vclose();
 else if (e.id === 'vl') step(-1);
 else if (e.id === 'vr') step(1);
 else if (e.id === 'vs') { try { shareFile(await (await fetch(psrc())).blob(), 'robota.jpg'); } catch { toast('Немає інтернету'); } }
 // обʼєкти
 else if (d.on) { const o = { id: nid(), n: '', st: 'plan', o: -Date.now() }; openObj(o.id); S.ed = true; put('obj', o); scrollTo(0, 0); document.querySelector('[data-of=n]')?.focus(); }
 else if (d.oo) { openObj(d.oo); render(); scrollTo(0, 0); }
 else if (d.ed1) { S.ed = true; render(); scrollTo(0, 0); }
 else if (d.ed0) { S.ed = false; render(); scrollTo(0, 0); }
 else if (d.otab) { S.ot = d.otab; render(); }
 else if (d.norev) { S.norev = !S.norev; $('ol').innerHTML = olist(); }
 else if (d.rv) put('obj', { ...O(S.sub), rv: +d.rv });
 else if (d.rw) { const o = O(S.sub), a = o.rw || []; put('obj', { ...o, rw: a.includes(d.rw) ? a.filter(x => x !== d.rw) : [...a, d.rw] }); }
 else if (d.od) { const o = O(d.od), dn = o.st !== 'done'; put('obj', { ...o, st: dn ? 'done' : 'plan', ask: dn, tom: false, date: dn ? o.date || today() : o.date }); S.ed = false; S.ot = dn ? 'done' : 'plan'; render(); scrollTo(0, 0); }
 else if (d.ov) { const o = O(S.sub); viewL(o.ph.map(x => fsrc(x)), oname(o), +d.ov); }
 else if (d.oxf) { if (sure(e, 'Точно?')) { const o = O(S.sub); put('obj', { ...o, ph: o.ph.filter(x => x !== d.oxf) }); fetch('/api/foto/' + d.oxf, { method: 'DELETE' }).catch(() => {}); } }
 else if (d.ox) { if (sure(e, 'Точно видалити?')) { const o = O(d.ox); S.sub = ''; S.ed = false; del('obj', d.ox); (o?.ph || []).forEach(x => fetch('/api/foto/' + x, { method: 'DELETE' }).catch(() => {})); } }
 else if (d.os) { const o = O(S.sub); put('obj', { ...o, sent: { ...o.sent, [d.os]: !o.sent?.[d.os] } }); }
 else if (d.sn) { const ok = await share({ text: txt(d.sn) }), o = d.k2 && O(S.sub); if (ok && o) put('obj', { ...o, sent: { ...o.sent, [d.k2]: true }, ...(d.k2 === 'v' && rvOf(o) < 1 ? { rv: 1 } : {}) }); }
 else if (d.sheet) { try { const r = await api('GET', '/api/sheet'); await navigator.clipboard.writeText(r.f); toast('Скопійовано. Встав у клітинку A1.'); } catch { toast('Не вдалось скопіювати'); } }
 // справи та ідеї
 else if (d.ps) { const q = S.posts.find(x => x.id === d.ps); put('posts', { ...q, last: today() }); toast(q.n + ': виставив', () => put('posts', q)); }
 else if (d.cat) { S.cat = d.cat; S.open = S.edit = ''; render(); }
 else if (d.ct) { S.ct = d.ct; render(); scrollTo(0, 0); }
 else if (d.rm2) { const t = T(d.rm2); del('tasks', t.id); toast('Видалено', () => put('tasks', t)); }
 else if (d.d) { const t = T(d.d); put('tasks', { ...t, done: !t.done, at: t.done ? '' : today(), tom: false }); }
 else if (d.o) { S.edit = ''; S.open = S.open === d.o ? '' : d.o; render(); }
 else if (d.tt) { const t = T(d.tt); S.open = ''; put('tasks', { ...t, tom: !t.tom }); }
 else if (d.ed) { S.edit = d.ed; render(); document.querySelector('main .eT')?.focus(); }
 else if (d.sv) { const v = e.parentNode.querySelector('.eT').value.trim(); S.edit = S.open = ''; v ? put('tasks', { ...T(d.sv), t: v }) : render(); }
 else if (d.igo) {
  if (!S.idea.trim()) return toast('Спершу напиши ідеї'); S.wait = true; render();
  try { const r = await api('POST', '/api/ideas', { text: S.idea }); S.items = r.items; S.ai = r.ai; } catch { toast('Немає звʼязку, текст лишився'); }
  S.wait = false; render(); scrollTo(0, 0);
 }
 else if (d.ix) { S.items.splice(+d.ix, 1); if (!S.items.length) S.items = null; render(); }
 else if (d.iback) { S.items = null; render(); }
 else if (d.iadd) { const a = S.items.filter(x => x.t.trim()), t0 = Date.now(); e.disabled = true; let ok = true; for (let i = 0; i < a.length; i++) ok = await put('tasks', { id: nid(), t: a[i].t.trim(), c: a[i].c, done: false, tom: false, at: '', o: t0 + i }) && ok; if (ok) { S.items = null; S.idea = ''; keep(); toast(`Додано: ${a.length}`); } render(); }
 // працівник
 else if (d.wa) { S.wa = S.wa === d.wa ? '' : d.wa; S.calc = {}; render(); }
 else if (d.wx) { const w = S.work.find(x => x.id === d.wx); del('work', w.id); toast('Видалено', () => put('work', w)); }
 else if (d.px) { const w = S.pay.find(x => x.id === d.px), a = S.work.filter(x => x.pd === w.id); del('pay', w.id); each(a, x => put('work', { ...x, pd: '' })); toast('Видалено', () => { put('pay', w); each(a, x => put('work', x)); }); }
 else if (d.ux) { if (sure(e, 'Точно?')) { await api('DELETE', '/api/users', { name: d.ux }).catch(() => toast('Не вийшло')); S.users = await api('GET', '/api/users'); render(); } }
 else if (d.pay) { const v = val($('payv').value), o = O(S.calc.obj), id = nid(), a = owed(d.pay); if (!v) return toast('Впиши суму'); S.wa = ''; S.calc = {}; put('pay', { id, who: d.pay, place: o ? [cut(oname(o)), o.adr].filter(Boolean).join(', ') : '', date: today(), pay: v }); each(a, x => put('work', { ...x, pd: id })); toast('Записано'); }
});
const keep = () => { try { S.idea ? localStorage.setItem('idea', S.idea) : localStorage.removeItem('idea'); } catch {} };
try { S.idea = localStorage.getItem('idea') || ''; } catch {}
document.addEventListener('input', e => {
 const t = e.target, d = t.dataset;
 if (d.qi) { const it = p.items[d.qi]; it.v = val(t.value); $('u' + d.qi).textContent = unit(it); $('sum').innerHTML = sumBox(); savePj(); }
 else if (t.id === 'extra') { p.extra = t.value; savePj(); }
 else if (d.qa) grow(t);
 else if (t.closest('form[data-f=take]')) $('sg').innerHTML = sugg(t.value);
 else if (t.id === 'pvt') p.txt = t.value;
 else if (d.kf) { p[d.kf] = val(t.value); drawOffer(); }
 else if (t.id === 'q') { S.q = t.value; $('ol').innerHTML = olist(); }
 else if (t.id === 'idea') { S.idea = t.value; keep(); }
 else if (d.it) S.items[d.it].t = t.value;
});
document.addEventListener('change', e => {
 if (e.target.dataset?.af) { const fs = [...e.target.files]; const id = e.target.dataset.af; e.target.value = ''; if (fs.length) addFoto(id, fs); return; }
 const t = e.target, d = t.dataset;
 if (d.price) { const v = val(t.value); if (v > 0) { const c = { ...strip(cfg('prices')), [d.price]: v }; put('cfg', { ...c, id: 'prices' }); } }
 else if (d.osp) { const o = O(S.sub); if (o) { const n = { ...o, sp: { ...o.sp, [d.osp]: t.value.trim() } }; S.obj[S.obj.indexOf(o)] = n; save('obj', n.id, strip(n)); } }
 else if (d.qa) { const o = O(S.sub); if (o) { const n = { ...o, qa: { ...o.qa, [d.qa]: t.value.trim() } }; S.obj[S.obj.indexOf(o)] = n; save('obj', n.id, strip(n)); toast('Записано'); } }
 else if (d.of) { const o = O(S.sub); if (!o) return; const n = { ...o, [d.of]: t.value.trim() }; S.obj[S.obj.indexOf(o)] = n; if ($('rd')) $('rd').textContent = roadT(n); save('obj', n.id, strip(n)); }
 else if (d.tx2) { const v = t.value.trim(), i = S.texts.findIndex(x => x.id === d.tx2), n = { id: d.tx2, t: v }; if (!v) return; if (i < 0) S.texts.push(n); else S.texts[i] = n; save('texts', d.tx2, { t: v }); }
 else if (d.ic) S.items[d.ic].c = t.value;
 else if (d.cf === 'obj') { S.calc = { obj: t.value }; $('payv').value = payOf(); }
 else if (d.cr) { const v = val(t.value); put('cfg', { ...rates(), [d.cr]: v, id: 'pay' }); }
});
// кілька рядків із нотаток вставляються як кілька пунктів
document.addEventListener('paste', e => { const f = e.target.closest?.('form.add'), t = e.clipboardData?.getData('text') || ''; if (!f || !/\n/.test(t.trim())) return; e.preventDefault(); each(t.split('\n').map(s => s.replace(/^\s*(?:[•*\-–]|\d+[.)](?=\s))\s*/, '').trim()).filter(Boolean), s => add(f, s)); });
let ord = 0;
function add(f, v) {
 const o = Date.now() + ord++, k = f.dataset.f;
 if (k === 'take') { $('sg').innerHTML = ''; return each(v.split(/[,;]/).map(x => x.trim()).filter(Boolean), x => { const t = S.tools.find(y => !y.hid && y.n.toLowerCase() === x.toLowerCase()); return put('tools', t ? { ...t, take: true, packed: false } : { id: nid(), n: x.charAt(0).toUpperCase() + x.slice(1), g: 'Дописане', my: true, once: true, take: true, packed: false, o: Date.now() + ord++ }); }); }
 if (k === 'tool') return put('tools', { id: nid(), n: v.charAt(0).toUpperCase() + v.slice(1), g: f.dataset.g || 'Дописане', my: true, take: false, packed: false, o });
 if (k === 'note') { const x = O(S.sub); return put('obj', { ...x, note: [x.note, v].filter(Boolean).join('\n') }); }
 return put('tasks', { id: nid(), t: v, c: f.dataset.c, done: false, tom: false, at: '', o });
}
document.addEventListener('submit', async e => {
 const f = e.target; if (f.id === 'lf') return; e.preventDefault();
 if (f.classList.contains('add')) { const i = f.querySelector('input'), v = i.value.trim(); if (!v) return; i.value = ''; i.focus(); add(f, v); }
 else if (f.id === 'wf') { const x = Object.fromEntries(new FormData(f)), h = val(x.h); if (!h) return toast('Скільки годин?'); f.reset(); document.activeElement.blur(); S.wa = ''; put('work', { id: nid(), who: f.dataset.who, place: x.place.trim(), date: x.date, h }); toast('Записано'); }
 else if (f.id === 'bf') { const b = f.querySelector('button'), v = n => f[n]?.value.trim() || ''; if (!v('a') && !v('t')) return toast('Впиши новий код'); b.disabled = true; try { await api('PUT', '/api/code', { a: v('a'), t: v('t'), old: v('old') }); drawer(false); toast(v('a') && v('t') ? 'Обидва коди змінено' : 'Код змінено'); } catch (er) { b.disabled = false; toast(er.s === 403 ? (role() === 'admin' && /Запасний/.test(f.textContent) ? 'Запасний код не підійшов' : 'Теперішній код не підійшов') : er.s === 409 ? 'Коди мають бути різні' : er.s === 400 ? 'Код має бути від 6 знаків' : er.s === 429 ? 'Забагато спроб. Зачекай 15 хвилин' : 'Не вийшло. Перевір інтернет'); } }
 else if (f.id === 'uf') { const x = Object.fromEntries(new FormData(f)); try { await api('POST', '/api/users', x); f.reset(); S.users = await api('GET', '/api/users'); toast('Додано'); render(); } catch (er) { toast(er.s === 409 ? 'Таке імʼя або код вже є, вибери інше' : 'Не вийшло, перевір код'); } }
});
/* ---------- провести вліво і перетягнути ---------- */
let sw = null, dg = null, skip = 0;
const shut = x => document.querySelectorAll('.sw.op').forEach(e => { if (e !== x) { e.classList.remove('op'); e.lastElementChild.style.transform = ''; } });
document.addEventListener('pointerdown', e => {
 if (e.target.closest('[data-drag]')) { dg = e.target.closest('.sw'); busy++; dg.classList.add('dg'); e.preventDefault(); return; }
 const c = e.target.closest('.swc'); shut(e.target.closest('.sw')); if (!c || e.target.closest('input,textarea')) return;
 sw = { c, b: c.parentNode, x: e.clientX, y: e.clientY, from: c.parentNode.classList.contains('op') ? -120 : 0, on: false, dx: 0 };
});
document.addEventListener('pointermove', e => {
 if (dg) {
  const over = document.elementFromPoint(innerWidth / 2, e.clientY)?.closest('.tg .sw, .tg, .hh');
  if (over?.matches('.sw') && over !== dg) { const r = over.getBoundingClientRect(); e.clientY < r.top + r.height / 2 ? over.before(dg) : over.after(dg); }
  else if (over?.matches('.hh') && over.nextElementSibling?.closest('.tg')) over.nextElementSibling.prepend(dg);
  if (e.clientY < 130) scrollBy(0, -12); else if (e.clientY > innerHeight - 130) scrollBy(0, 12);
  return;
 }
 if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
 if (!sw.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return void (sw = null); if (Math.abs(dx) < 10) return; sw.on = true; busy++; sw.c.style.transition = 'none'; }
 sw.dx = Math.min(0, sw.from + dx); sw.c.style.transform = `translateX(${sw.dx}px)`;
});
function dropD() {
 if (dg) {
  const t = L(dg.dataset.tid), g = dg.parentNode.dataset.g, a = L(dg.previousElementSibling?.dataset.tid), z = L(dg.nextElementSibling?.dataset.tid); dg.classList.remove('dg'); dg = null; busy--;
  const o = a && z ? (by(a, z) ? ((a.o || 0) + (z.o || 0)) / 2 : a.o) : a ? (a.o || 0) + 1 : z ? (z.o || 0) - 1 : 0; if (g !== t.g || o !== t.o) put('tools', { ...t, g, o }); return;
 }
 if (!sw) return; const { c, b, on, dx } = sw; sw = null; if (!on) return; busy--; skip = Date.now(); c.style.transition = '';
 if (dx < -b.clientWidth * .55) return b.firstElementChild.click();
 const op = dx < -50; b.classList.toggle('op', op); c.style.transform = op ? 'translateX(-120px)' : '';
}
document.addEventListener('pointerup', dropD); document.addEventListener('pointercancel', dropD);
document.addEventListener('click', e => { if (Date.now() - skip < 350 && e.isTrusted && !e.target.closest('.swx')) { e.stopPropagation(); e.preventDefault(); } }, true);
start();
navigator.serviceWorker?.register('/sw.js').catch(() => {});
