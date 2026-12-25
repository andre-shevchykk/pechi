const money = v => v == null ? null : `$${Number(v)}`;
const FEATURES = {
  video: ['Усі відеоуроки курсу, повні, без скорочень', 'Доступ на 12 місяців', 'Перегляд на одному пристрої'],
  support: ['Все з тарифу «Відеокурс»', '4 дзвінки з майстром Анатолієм до 20 хвилин (відеодзвінок або Viber)', 'Розбір проєкту під вашу кімнату', 'Дзвінки за попереднім записом, у вільні години майстра', 'Пакет дзвінків діє 12 місяців'],
  group: ['Все з тарифу «Відеокурс + супровід»', 'До 10 дзвінків з майстром до 20 хвилин', 'Пріоритетний запис на дзвінки', 'Фото-звіт: надсилайте фото кладки, Анатолій розбере їх на дзвінку', 'Пакет дзвінків діє 12 місяців'],
};
// Статистика: лише лічильники, без особистих даних. view_new: перший візит цього браузера за добу.
const track = name => { try { navigator.sendBeacon('/api/track', new Blob([JSON.stringify({ name })], { type: 'application/json' })); } catch {} };
track('view');
try { const d = new Date().toISOString().slice(0, 10); if (localStorage.seen !== d) { localStorage.seen = d; track('view_new'); } } catch {}
function band(cls, id) {
  const s = el('section', 'band ' + cls), w = el('div', 'w');
  if (id) s.id = id;
  s.append(w);
  return [s, w];
}
fetch('/api/catalog').then(r => r.json()).then(d => {
  const box = document.getElementById('courses');
  const shown = d.courses.filter(c => c.status !== 'draft'), opened = shown.filter(c => c.status === 'open');
  // Кілька курсів: плитки з фото. Один курс: плитки не потрібні, програма одразу нижче.
  const many = shown.length > 1;
  document.getElementById('kursy').hidden = !many;
  for (const c of many ? shown : []) {
    const open = c.status === 'open';
    const t = courseTile(c, open ? 'a' : 'div');
    if (open) {
      t.href = '#c-' + c.id;
      const prices = ['video', 'support', 'group'].map(k => c['price_' + k]).filter(Boolean);
      t.querySelector('.body').append(el('span', 'go', `Уроків: ${c.lessons.length}${prices.length ? ` · від ${money(Math.min(...prices))}` : ''} ›`));
    } else t.querySelector('.pic').append(el('span', 'tag', 'Скоро'));
    document.getElementById('tiles').append(t);
  }
  document.getElementById('soonNote').hidden = !shown.some(c => c.status === 'soon');
  if (opened[0]) {
    const go = (cls, text, href) => { const a = el('a', cls, text); a.href = href; document.getElementById('heroActs').append(a); };
    go('btn', many ? 'Обрати курс' : 'Дивитися уроки', many ? '#kursy' : '#c-' + opened[0].id);
    go('btn ghost', 'Ціни', '#p-' + opened[0].id);
  }
  for (const c of opened) {
    const [sec, w] = band('', 'c-' + c.id);
    w.append(el('h2', null, c.title));
    if (c.about) w.append(el('p', 'lead', c.about));
    const lessons = el('div', 'lessons');
    for (const l of c.lessons) {
      const d2 = el('details', 'lesson'), sm = el('summary');
      d2.addEventListener('toggle', () => { if (d2.open) track('lesson_open'); });
      sm.append(el('i', null, l.num), el('span', null, l.title));
      d2.append(sm, el('p', null, l.about || 'Повне відео без скорочень.'));
      lessons.append(d2);
    }
    w.append(lessons);

    const [psec, pw] = band('dark', 'p-' + c.id), plans = el('div', 'plans');
    for (const [key, plan] of Object.entries(d.plans)) {
      const pr = money(c['price_' + key]);
      if (!pr) continue;
      const card = el('div', 'plan' + (key === 'support' ? ' best' : ''));
      if (key === 'support') card.append(el('span', 'tag', 'Найкраще для першої роботи'));
      card.append(el('h3', null, key === 'support' ? 'Курс + супровід Анатолія' : plan.title), el('div', 'price', pr));
      const ul = el('ul'); for (const f of FEATURES[key]) ul.append(el('li', null, f));
      const btn = el('a', 'btn' + (key === 'support' ? '' : ' ghost'), 'Купити'); btn.href = '#buy'; btn.onclick = () => track('buy_' + key);
      card.append(ul, btn); plans.append(card);
    }
    pw.append(el('h2', null, opened.length > 1 ? `Ціни: ${c.title}` : 'Оберіть тариф'), plans);
    box.append(sec, psec);
  }
});
