// Малюнки груб, камінів і барбекю. Кожна частина окремо, тому будь-яка комбінація складається сама.
const br = (x, y, w, h, p = 'bk') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="url(#${p})" stroke="${p === 'bl' ? '#a9803f' : '#7d3a22'}"/><rect x="${x + w - Math.min(5, w / 4)}" y="${y}" width="${Math.min(5, w / 4)}" height="${h}" fill="#000" opacity=".13"/>`;
const r = (x, y, w, h, f, k = 1, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" fill="${f}" ${more}/>`;
const fire = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C-8 0-10-6-7-12c1 3 3 4 4 4-1-6 1-11 6-15 0 5 7 8 7 15C10-3 7 0 0 0z" fill="#ff8a1f"/><path d="M1 0c-5 0-6-4-3-8 1 1 2 1 2 1 0-3 1-5 3-7 0 3 4 5 4 9 0 3-2 5-6 5z" fill="#ffd34d"/></g>`;
const door = (x, y, w, h) => r(x, y, w, h, '#2b2320', 2) + r(x + 2, y + 2, w - 4, h - 4, '#120d0b', 1) + fire(x + w / 2, y + h - 2.5, h / 24) + r(x + w - 3.5, y + h / 2 - 2, 2, 4, '#b9aea6');
const ash = (x, y, w, h) => r(x, y, w, h, '#2b2320', 1.5) + r(x + w / 2 - 3, y + h / 2 - 1, 6, 2, '#b9aea6');
const slab = (x, y, w) => r(x, y, w, 5, '#a79e96', 1) + r(x, y + 3.5, w, 1.5, '#7f766f', 0);
const logs = (x, y, n) => Array.from({ length: n }, (_, i) => `<circle cx="${x + i * 7}" cy="${y}" r="3.2" fill="#d9a066" stroke="#8a5a3a"/><circle cx="${x + i * 7}" cy="${y}" r="1.2" fill="#8a5a3a"/>`).join('');
const PART = {
 kop: { w: 34, d: x => r(x + 13, 14, 8, 16, '#6d665f') + br(x, 28, 34, 68) + r(x + 6, 35, 22, 42, '#b07a45', 2, 'stroke="#7a4f28"') + `<path d="M${x + 13.5} 35v42M${x + 20.5} 35v42" stroke="#7a4f28" stroke-width=".8"/><path d="M${x + 10} 55c4-5 10-5 13-1l3-3v8l-3-3c-3 4-9 4-13-1z" fill="#fff"/><circle cx="${x + 13.5}" cy="54.6" r=".9" fill="#2b2320"/>` + door(x + 9, 81, 16, 11) },
 bbq: { w: 58, d: x => br(x + 20, 2, 18, 16) + `<path d="M${x - 1} 40l18-23h24l18 23z" fill="url(#bk)" stroke="#7d3a22"/><path d="M${x + 59} 40l-18-23h-5l14 23z" fill="#000" opacity=".13"/>` + r(x + 6, 40, 46, 24, '#1a1310', 0) + br(x, 40, 7, 24) + br(x + 51, 40, 7, 24) + [16, 24, 32, 40].map((q, i) => fire(x + q + 1, 64, i % 2 ? .42 : .55)).join('') + `<path d="M${x + 9} 50h40" stroke="#cfc7bf" stroke-width="1.4"/>` + [15, 24, 33].map(q => r(x + q, 46.5, 7, 6, '#9c4a2c', 2)).join('') + br(x, 68, 58, 28) + `<path d="M${x + 13} 96V86a16 10 0 0132 0v10z" fill="#241a16"/>` + logs(x + 19, 92, 4) + slab(x - 2, 64, 62) },
 pich: { w: 54, d: x => br(x + 20, 6, 14, 24) + `<path d="M${x} 44a27 17 0 0154 0z" fill="url(#bk)" stroke="#7d3a22"/>` + br(x, 43, 54, 53) + `<path d="M${x + 11} 68V56a16 14 0 0132 0v12z" fill="#1a1310" stroke="#f0d2a8" stroke-width="2.5"/>` + fire(x + 27, 68, .7) + slab(x + 4, 69, 46) + `<path d="M${x + 15} 96v-9a12 8 0 0124 0v9z" fill="#241a16"/>` + logs(x + 21, 92, 3) },
 pl: { w: 46, d: x => br(x, 61, 46, 35) + r(x - 1, 56, 48, 5.5, '#2b2523', 1) + r(x + 6, 43, 18, 13, '#8f98a3', 2) + r(x + 4, 42, 22, 2.5, '#6b737d', 1) + r(x + 13, 39.5, 4, 2.5, '#6b737d', 1) + r(x + 29, 49, 13, 7, '#c9ced4', 2) + `<path d="M${x + 11} 36c-3-4 3-5 0-9M${x + 18} 36c-3-4 3-5 0-9" stroke="#b9aea6" stroke-width="1.6" fill="none" stroke-linecap="round"/>` + door(x + 8, 67, 20, 14) + ash(x + 9, 85, 18, 6) },
 st: { w: 40, d: x => br(x + 2, 69, 8, 27) + br(x + 30, 69, 8, 27) + r(x + 10, 69, 20, 27, '#efe8e2', 0) + r(x + 10, 82, 20, 2.5, '#a8743f', 0) + slab(x - 1, 64, 42) + `<path d="M${x + 9} 64c0-7 9-7 9 0z" fill="#6fa35b"/>` + r(x + 24, 55, 5, 9, '#c4633f', 1) },
 su: { w: 32, d: x => r(x + 2, 40, 3, 56, '#8a5a3a') + r(x + 27, 40, 3, 56, '#8a5a3a') + [46, 60, 74, 88].map((y, j) => r(x, y, 32, 2.5, '#b07a45') + [8, 16, 24].map(q => j % 2 ? `<circle cx="${x + q}" cy="${y - 3}" r="3" fill="#d8553a"/>` : `<path d="M${x + q - 3.5} ${y - 3}a3.5 3 0 017 0z" fill="#c79a6b"/><rect x="${x + q - 1}" y="${y - 3}" width="2" height="3" fill="#f3e6d6"/>`).join('')).join('') },
 hr: { w: 48, d: x => br(x + 16, 2, 16, 20) + br(x, 20, 48, 76) + r(x - 2, 18, 52, 4.5, '#8f4429') + ash(x + 18, 32, 12, 7) + door(x + 12, 58, 24, 18) + ash(x + 13, 82, 22, 7) },
 kg: { w: 54, d: x => br(x + 19, 2, 16, 20, 'bl') + br(x, 20, 54, 76, 'bl') + r(x - 2, 18, 58, 4.5, '#b98f4c') + [30, 34].map(y => r(x + 17, y, 20, 2, '#8a6a34')).join('') + r(x - 1, 41, 56, 4, '#7a4f28') + r(x + 8, 49, 38, 29, '#2b2320', 2) + r(x + 11, 52, 32, 23, '#120d0b', 1) + fire(x + 21, 74.5, .72) + fire(x + 33, 74.5, .85) + ash(x + 14, 84, 26, 7) },
 vst: { w: 68, d: x => r(x + 15, 2, 38, 38, '#f4efea', 1, 'stroke="#b9aea6"') + [10, 14, 18].map(y => r(x + 24, y, 20, 1.8, '#8d837b')).join('') + r(x, 38, 68, 58, '#fbf8f5', 1, 'stroke="#b9aea6"') + r(x + 63, 38, 5, 58, '#000', 0, 'opacity=".07"') + r(x - 3, 35, 74, 5, '#8a5a3a') + r(x + 9, 45, 50, 32, '#2b2320', 2) + r(x + 12, 48, 44, 26, '#120d0b', 1) + fire(x + 24, 73.5, .75) + fire(x + 35, 73.5, 1) + fire(x + 45, 73.5, .7) + r(x + 11, 82, 46, 14, '#241a16', 1) + logs(x + 17, 92, 6) },
};
const ORD = ['kop', 'su', 'bbq', 'pich', 'pl', 'st', 'hr', 'kg', 'vst'];
export function pic(sel, cls = 'pic') {
 const a = ORD.filter(k => sel.includes(k)); let x = 6, s = '';
 if (!a.length) return `<svg class="${cls}" viewBox="0 0 110 100" aria-hidden="true"><path d="M44 12c-7-3 2-6-4-10M52 10c-6-3 3-5-2-9" stroke="#b9aea6" stroke-width="2.5" fill="none" stroke-linecap="round"/>${br(38, 16, 24, 62)}${r(34, 14, 32, 5, '#8f4429')}<path d="M4 96l46-40 56 40z" fill="#6d5a50"/><path d="M4 96l46-40 56 40M18 84h74M32 72h42" stroke="#4d3e36" stroke-width="1.5" fill="none"/>${br(38, 16, 24, 50)}</svg>`;
 for (const k of a) { s += PART[k].d(x); x += PART[k].w + 3; }
 return `<svg class="${cls}" viewBox="0 0 ${x + 3} 100" aria-hidden="true"><ellipse cx="${(x + 3) / 2}" cy="96.5" rx="${x / 2}" ry="3" fill="#000" opacity=".1"/>${s}</svg>`;
}
// з назви обʼєкта вгадуємо малюнок
export function guess(n) {
 const t = String(n || '').toLowerCase(), o = [];
 if (/барбек|комплекс|мангал/.test(t)) o.push('bbq');
 if (/копт/.test(t)) o.push('kop');
 if (/вклад|вставк/.test(t)) o.push('vst');
 else if (/кам[іи]н|комін\S*\s*груб|коміно/.test(t)) o.push('kg');
 if (/піч|печ/.test(t)) o.push('pich');
 if (/плит/.test(t)) o.push('pl');
 if (/стільн|стільц/.test(t)) o.push('st');
 if (/груб/.test(t) && (!o.includes('kg') || /\+\s*груб/.test(t))) o.push('hr');
 return o.length ? o : /комин|димар|димохід/.test(t) ? [] : null;
}
export const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="bk" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="#e6c4ae"/><rect x=".4" y=".4" width="11.2" height="3.3" fill="#c5603c"/><rect x="-5.6" y="4.4" width="11.2" height="3.3" fill="#b9552f"/><rect x="6.4" y="4.4" width="11.2" height="3.3" fill="#cb6b45"/></pattern><pattern id="bl" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="#fff6e6"/><rect x=".4" y=".4" width="11.2" height="3.3" fill="#ecc78e"/><rect x="-5.6" y="4.4" width="11.2" height="3.3" fill="#e5bb7c"/><rect x="6.4" y="4.4" width="11.2" height="3.3" fill="#f0d09d"/></pattern></defs></svg>';
