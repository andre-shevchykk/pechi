const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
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
fetch('/api/catalog').then(r => r.json()).then(d => {
  const box = document.getElementById('courses'), chips = document.getElementById('chips');
  const shown = d.courses.filter(c => c.status !== 'draft');
  // Курсів небагато: замість «чіпів» — одна/кілька великих кнопок курсу вгорі.
  const big = document.getElementById('bigcta');
  // Один курс: кнопки зверху не потрібні (курс одразу нижче). Кілька курсів: великі кнопки-переходи.
  for (const c of shown.length > 1 ? shown.filter(c => c.status === 'open') : []) {
    const a = el('a', 'bigbtn'); a.href = '#c-' + c.id;
    a.append(el('b', null, c.title), el('span', null, c.about || 'Дивитися програму'));
    big.append(a);
  }
  if (shown.length < 2) chips.hidden = true;
  for (const c of d.courses) {
    const a = el('a', 'chip', c.status === 'soon' ? `${c.title} · скоро` : c.title); a.href = '#c-' + c.id; chips.append(a);
    const sec = el('section', 'course'); sec.id = 'c-' + c.id;
    sec.append(el('h2', null, c.title));
    if (c.status === 'soon') sec.append(el('span', 'tag', 'Скоро'));
    if (c.about) sec.append(el('p', 'lead', c.about));
    if (c.lessons.length) {
      const box2 = el('div', 'lessons');
      for (const l of c.lessons) {
        const d2 = el('details', 'lesson');
        d2.addEventListener('toggle', () => { if (d2.open) track('lesson_open'); });
        d2.append(el('summary', null, `Урок ${l.num}. ${l.title}`), el('p', null, l.about || 'Повне відео без скорочень.'));
        box2.append(d2);
      }
      sec.append(box2);
    }
    if (c.status === 'open') {
      const plans = el('div', 'plans');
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
      sec.append(plans);
    } else {
      sec.append(el('p', 'small', 'Хочете дізнатися першим? Напишіть нам, і ми повідомимо про старт.'));
    }
    box.append(sec);
  }
});
