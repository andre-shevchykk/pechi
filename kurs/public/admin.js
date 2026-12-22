const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const STATUS = { draft: 'Чернетка (не видно)', soon: 'Скоро (видно, без продажу)', open: 'Відкритий (продається)' };
let plans = {}, courses = [];

function flash(msg) { const p = document.getElementById('newpw'); p.hidden = false; p.textContent = msg; }
function fail(e) { alert(e.code || 'Помилка'); }
function btn(text, onclick, cls = 'btn ghost sm') { const b = el('button', text, cls); b.type = 'button'; b.onclick = onclick; return b; }
function input(value, attrs = {}) { const i = el(attrs.tag || 'input'); if (attrs.type) i.type = attrs.type; i.value = value ?? ''; if (attrs.ph) i.placeholder = attrs.ph; return i; }
function labeled(label, node) { const d = el('div'); d.append(el('label', label), node); return d; }

// ---------- учні ----------
async function loadUsers() {
  let d;
  try { d = await api('/api/admin/users'); } catch (e) { location.href = '/login?why=' + (e.code || ''); return; }
  const tb = document.getElementById('tb'); tb.textContent = '';
  for (const u of d.users) {
    const tr = el('tr');
    const c1 = el('td', u.email); if (u.name) c1.append(el('div', u.name, 'small'));
    if (u.role === 'admin') c1.append(el('div', 'адмін', 'small')); if (u.blocked) c1.append(el('b', ' ⛔ заблоковано'));
    const c2 = el('td');
    for (const e of u.enrollments) {
      const row = el('div', null, 'row');
      row.append(el('span', `${e.courseTitle} · ${e.planTitle}`, 'pill'));
      const h = input(e.consultHoursLeft, { type: 'number' }); h.min = 0; h.style.width = '70px'; h.title = 'Залишилось дзвінків';
      h.onchange = () => api(`/api/admin/users/${u.id}/courses/${e.courseId}`, { hours: h.value }).catch(fail);
      row.append(h, el('span', 'год', 'small'), btn('✕', () => { if (confirm(`Забрати курс «${e.courseTitle}» у ${u.email}?`)) fetch(`/api/admin/users/${u.id}/courses/${e.courseId}`, { method: 'DELETE' }).then(loadUsers); }));
      c2.append(row);
    }
    const dev = el('td', u.device ? `${u.device.ua.slice(0, 50)}… (${new Date(u.device.lastSeen).toLocaleString('uk-UA')})` : '—', 'small');
    const act = el('td');
    if (u.role !== 'admin') {
      act.append(btn('Розблокувати / скинути пристрої', () => api(`/api/admin/users/${u.id}/unblock`, {}).then(loadUsers).catch(fail)));
      act.append(btn('Новий пароль', async () => { const r = await api(`/api/admin/users/${u.id}/reset-password`, {}); flash(`Новий пароль для ${u.email}: ${r.password}`); loadUsers(); }));
    }
    tr.append(c1, c2, dev, el('td', u.deviceSwitches30d), act);
    tb.append(tr);
  }
}
document.getElementById('add').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const r = await api('/api/admin/users', { email: em.value, name: nm.value, course: co.value, plan: pl.value });
    flash(r.password
      ? `Новий учень. Дані для входу: ${r.user.email} / ${r.password}. Надішліть учню разом з адресою ${location.origin}/login`
      : `Курс додано учню ${r.user.email}. Пароль у нього той самий.`);
    em.value = nm.value = ''; loadUsers();
  } catch (x) { fail(x); }
});

// ---------- курси ----------
function courseForm(c, isNew) {
  const f = el('div', null, 'grid-form');
  const id = input(c.id, { ph: 'напр. kamin' }); if (!isNew) id.disabled = true;
  const title = input(c.title, { ph: 'Назва курсу' });
  const status = el('select'); for (const [k, v] of Object.entries(STATUS)) { const o = el('option', v); o.value = k; status.append(o); } status.value = c.status || 'draft';
  const pv = input(c.price_video, { type: 'number' }), ps = input(c.price_support, { type: 'number' }), pg = input(c.price_group, { type: 'number' });
  const sort = input(c.sort ?? 0, { type: 'number' });
  const about = input(c.about, { tag: 'textarea', ph: 'Короткий опис для сторінки курсу' });
  f.append(labeled('Код (латиницею)', id), labeled('Назва', title), labeled('Статус', status),
    labeled(`Ціна «${plans.video.title}», $`, pv), labeled('Ціна з супроводом, $', ps), labeled('Ціна «Повний супровід», $', pg), labeled('Порядок', sort));
  const ab = labeled('Опис', about); ab.style.gridColumn = '1/-1'; f.append(ab);
  const save = btn(isNew ? 'Створити курс' : 'Зберегти курс', async () => {
    try {
      await api('/api/admin/courses', { id: id.value, title: title.value, about: about.value, status: status.value, price_video: pv.value, price_support: ps.value, price_group: pg.value, sort: sort.value });
      loadCourses();
    } catch (e) { fail(e); }
  }, 'btn sm');
  f.append(save);
  return f;
}
function lessonRow(c, l) {
  const r = el('div', null, 'row'); r.style.margin = '6px 0';
  const num = input(l.num, { type: 'number' }); num.style.width = '70px';
  const title = input(l.title, { ph: 'Назва уроку' }); title.style.flex = '1 1 220px';
  const about = input(l.about, { ph: 'Що в уроці' }); about.style.flex = '2 1 260px';
  r.append(num, title, about);
  if (l.id) r.append(el('span', `відео: lessons/${l.id}`, 'small'));
  r.append(btn(l.id ? 'Зберегти' : 'Додати урок', async () => {
    try { await api('/api/admin/lessons', { id: l.id, course_id: c.id, num: num.value, title: title.value, about: about.value, bunny_id: l.bunny_id }); loadCourses(); } catch (e) { fail(e); }
  }, l.id ? 'btn ghost sm' : 'btn sm'));
  if (l.id) r.append(btn('✕', () => { if (confirm(`Видалити урок «${l.title}»?`)) fetch(`/api/admin/lessons/${l.id}`, { method: 'DELETE' }).then(loadCourses); }));
  return r;
}
async function loadCourses() {
  const d = await api('/api/admin/courses');
  courses = d.courses;
  const nc = document.getElementById('newCourse'); nc.textContent = ''; nc.append(courseForm({}, true));
  const list = document.getElementById('clist'); list.textContent = '';
  for (const c of courses) {
    const box = el('div', null, 'box');
    box.append(el('h3', `${c.title} · ${STATUS[c.status]}`), courseForm(c, false), el('h4', `Уроки (${c.lessons.length})`));
    for (const l of c.lessons) box.append(lessonRow(c, l));
    box.append(lessonRow(c, { num: (c.lessons.at(-1)?.num || 0) + 1, title: '', about: '' }));
    box.append(btn('Видалити курс', async () => {
      if (!confirm(`Видалити курс «${c.title}» з усіма уроками?`)) return;
      const r = await fetch(`/api/admin/courses/${c.id}`, { method: 'DELETE' }); const j = await r.json();
      if (!r.ok) alert(j.error); loadCourses();
    }));
    list.append(box);
  }
  const co = document.getElementById('co'); const keep = co.value; co.textContent = '';
  for (const c of courses) { const o = el('option', c.title + (c.status === 'open' ? '' : ` (${STATUS[c.status].split(' ')[0].toLowerCase()})`)); o.value = c.id; co.append(o); }
  if (keep) co.value = keep;
}

// ---------- вкладки ----------
function tab(which) {
  for (const k of ['students', 'courses', 'stats']) document.getElementById(k).hidden = which !== k;
  tStudents.setAttribute('aria-pressed', which === 'students'); tCourses.setAttribute('aria-pressed', which === 'courses'); tStats.setAttribute('aria-pressed', which === 'stats');
  if (which === 'stats') loadStats().catch(fail);
}
tStudents.onclick = () => tab('students'); tCourses.onclick = () => tab('courses'); tStats.onclick = () => tab('stats');

const STAT_COLS = [['view', 'Візити'], ['view_new', 'Унікальні'], ['lesson_open', 'Відкрито уроків'], ['buy_video', 'Купити: відеокурс'], ['buy_support', 'Купити: +супровід'], ['buy_group', 'Купити: повний'], ['login_ok', 'Входи учнів']];
async function loadStats() {
  const { rows } = await api('/api/admin/stats?days=30');
  const days = [...new Set(rows.map(r => r.day))].sort().reverse();
  const get = (d, n) => rows.find(r => r.day === d && r.name === n)?.n || 0;
  const tot = n => rows.filter(r => r.name === n).reduce((s, r) => s + r.n, 0);
  statTot.replaceChildren(); const p = document.createElement('p'); p.className = 'note';
  p.textContent = STAT_COLS.map(([n, t]) => `${t}: ${tot(n)}`).join(' · '); statTot.append(p);
  statHead.replaceChildren(); const hr = document.createElement('tr');
  for (const t of ['День', ...STAT_COLS.map(c => c[1])]) { const th = document.createElement('th'); th.textContent = t; hr.append(th); }
  statHead.append(hr); statBody.replaceChildren();
  for (const d of days) { const tr = document.createElement('tr'); for (const v of [d, ...STAT_COLS.map(([n]) => get(d, n))]) { const td = document.createElement('td'); td.textContent = v; tr.append(td); } statBody.append(tr); }
  if (!days.length) { const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 8; td.textContent = 'Поки немає даних.'; tr.append(td); statBody.append(tr); }
}

api('/api/catalog').then(d => {
  plans = d.plans;
  for (const [k, p] of Object.entries(plans)) { const o = el('option', p.title); o.value = k; pl.append(o); }
  loadCourses(); loadUsers();
});
document.getElementById('out').onclick = async e => { e.preventDefault(); await api('/api/logout', {}).catch(() => {}); location.href = '/login'; };
