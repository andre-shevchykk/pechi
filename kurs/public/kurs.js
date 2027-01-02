const player = document.getElementById('player');
let hls = null, wmTimer = null, me = null, current = null;

function kick(reason) {
  stop();
  location.href = '/login?why=' + encodeURIComponent(reason || 'expired');
}
function stop() {
  if (hls) { hls.destroy(); hls = null; }
  clearInterval(wmTimer);
  player.querySelectorAll('video,iframe,.wm,.fs').forEach(n => n.remove());
}
function overlay(text) {
  let ov = document.getElementById('ov');
  if (!ov) { ov = document.createElement('div'); ov.id = 'ov'; ov.className = 'overlay'; player.append(ov); }
  ov.textContent = text; ov.hidden = !text;
}

// Водяний знак: email + дата, стрибає по кадру кожні 6 с.
// Не захищає від запису екрана, але показує, ЧИЄ це відео, якщо запис злили.
function watermark(text) {
  const wm = document.createElement('div');
  wm.className = 'wm';
  wm.textContent = `${text} · ${new Date().toLocaleDateString('uk-UA')}`;
  player.append(wm);
  const move = () => { wm.style.top = (5 + Math.random() * 80) + '%'; wm.style.left = (2 + Math.random() * 60) + '%'; };
  move(); wmTimer = setInterval(move, 6000);
}

// Повноекранний режим вмикаємо на обгортці, щоб водяний знак лишався поверх відео.
function fsButton() {
  const b = document.createElement('button');
  b.className = 'fs'; b.textContent = '⛶ На весь екран';
  b.onclick = () => document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen?.();
  player.append(b);
}

async function play(lesson) {
  stop(); overlay('Завантаження…');
  let src;
  try { src = await api(`/api/lessons/${lesson.id}/play`); if (current !== lesson) return; }
  catch (e) { if (current !== lesson) return; if (e.status === 401) return kick(e.code); return overlay(e.code === 'no_video' ? 'Це відео ще готується' : 'Немає доступу до уроку'); }
  overlay('');
  if (src.kind === 'bunny') {
    const f = document.createElement('iframe');
    f.src = src.url; f.allow = 'encrypted-media;picture-in-picture'; f.setAttribute('allowfullscreen', '');
    player.prepend(f);
  } else {
    const v = document.createElement('video');
    v.controls = true; v.playsInline = true;
    v.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback');
    v.disablePictureInPicture = true;
    v.oncontextmenu = e => e.preventDefault();
    v.addEventListener('loadedmetadata', () => { if (lesson.pos > 5 && lesson.pos < v.duration - 15) v.currentTime = lesson.pos; });
    v.addEventListener('pause', savePos);
    v.addEventListener('ended', () => setDone(lesson, true).then(() => { if (current === lesson) drawActs(lesson); }).catch(() => {}));
    player.prepend(v);
    if (window.Hls && Hls.isSupported()) {
      hls = new Hls({ xhrSetup: x => { x.withCredentials = true; } });
      hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) checkSession().then(() => overlay('Не вдалося відтворити відео. Оновіть сторінку.')); });
      hls.loadSource(src.url); hls.attachMedia(v);
    } else if (v.canPlayType('application/vnd.apple.mpegurl')) {
      v.src = src.url; // iPhone/Safari: вбудований HLS
    } else return overlay('Цей браузер не підтримує відео курсу');
  }
  watermark(src.watermark);
  fsButton();
}

async function checkSession() {
  try { await api('/api/heartbeat', {}); } catch (e) { if (current !== lesson) return; if (e.status === 401) kick(e.code); }
}

// ---------- прогрес ----------
async function setDone(l, done) {
  await api(`/api/lessons/${l.id}/progress`, { done, ...(done ? { pos: 0 } : {}) });
  l.done = done; if (done) l.pos = 0;
  l.seenAt = Date.now();
}
// Місце зупинки: щоб наступного разу відео продовжилось звідти.
function savePos() {
  const v = player.querySelector('video'), l = current;
  if (!v || !l || v.ended || v.currentTime < 5) return;
  const pos = Math.floor(v.currentTime);
  if (pos === l.pos) return;
  l.pos = pos; l.seenAt = Date.now();
  api(`/api/lessons/${l.id}/progress`, { pos }).catch(() => {});
}
const doneCount = c => c.lessons.filter(l => l.done).length;
// Що дивитись далі: недодивлений останнім урок, інакше перший непройдений.
const nextLesson = c => {
  const open = c.lessons.filter(l => !l.done);
  return open.filter(l => l.pos > 0).sort((a, b) => b.seenAt - a.seenAt)[0] || open[0];
};
function progress(c) {
  const n = doneCount(c), all = c.lessons.length, box = el('div', 'prog', `Пройдено уроків: ${n} з ${all}`);
  const bar = el('div', 'bar'), i = el('i'); i.style.width = (all ? n / all * 100 : 0) + '%';
  bar.append(i); box.append(bar);
  return box;
}
function link(cls, text, href) { const a = el('a', cls, text); a.href = href; return a; }

// ---------- екрани: мої курси → уроки курсу → один урок ----------
const view = document.getElementById('view'), lessonView = document.getElementById('lessonView');
function showCourses() {
  view.append(el('h2', null, 'Мої курси'));
  if (!me.courses.length) view.append(el('p', null, 'У вас ще немає відкритих курсів.'));
  const tiles = el('div', 'tiles');
  for (const c of me.courses) {
    const t = courseTile(c, 'div'), body = t.querySelector('.body');
    if (c.lessons.length) body.append(progress(c), link('btn', 'Відкрити курс', '#kurs-' + c.id));
    else t.querySelector('.pic').append(el('span', 'tag', 'Уроки готуються'));
    tiles.append(t);
  }
  view.append(tiles);
}
function showCourse(c) {
  if (me.courses.length > 1) view.append(link('back', '‹ Мої курси', '#kursy'));
  view.append(el('h2', null, c.title), progress(c));
  const next = nextLesson(c), started = c.lessons.some(l => l.done || l.pos);
  if (next) {
    const a = el('div', 'acts');
    a.append(link('btn', `${started ? 'Продовжити' : 'Почати'}: урок ${next.num}. ${next.title}`, '#urok-' + next.id));
    view.append(a);
  } else if (c.lessons.length) view.append(el('p', 'finish', 'Вітаємо! Ви пройшли весь курс. Уроки можна передивлятися, поки діє доступ.'));
  const steps = el('div', 'steps');
  for (const l of c.lessons) {
    const s = link('step' + (l.done ? ' done' : '') + (l === next ? ' next' : ''), null, '#urok-' + l.id), t = el('span', null, l.title);
    if (l.done) t.append(el('small', null, 'Пройдено'));
    else if (l.pos) t.append(el('small', null, `Зупинились на ${Math.floor(l.pos / 60)}:${String(l.pos % 60).padStart(2, '0')}`));
    s.append(el('span', 'n', l.done ? '✓' : l.num), t); steps.append(s);
  }
  view.append(steps);
  if (c.id === 'grubka' && c.lessons.length) {
    const box = el('div', 'acts');
    box.append(link('btn ghost', 'Порядовка грубки у 3D', '/grubka'));
    steps.before(box);
  }
  if (c.consultHoursLeft > 0) view.append(el('p', 'note', `Супровід майстра Анатолія: залишилось дзвінків: ${c.consultHoursLeft}. Напишіть у Viber, щоб домовитись про час: дзвінки за попереднім записом, у вільні години майстра. Фото кладки покажете під час дзвінка.`));
}
function drawActs(l) {
  const c = me.courses.find(x => x.lessons.includes(l)), next = c.lessons[c.lessons.indexOf(l) + 1];
  const after = next ? '#urok-' + next.id : '#kurs-' + c.id, box = document.getElementById('acts');
  box.replaceChildren();
  if (c.id === 'grubka') box.append(link('btn ghost', l.num === 1 ? 'Матеріали на грубку у 3D' : 'Порядовка цього уроку у 3D', '/grubka?urok=' + l.num));
  if (l.done) {
    const undo = el('button', 'btn ghost', '✓ Пройдено (зняти позначку)');
    undo.onclick = () => setDone(l, false).then(() => drawActs(l)).catch(saveFailed);
    box.append(link('btn', next ? `Далі: урок ${next.num}. ${next.title}` : 'До всіх уроків', after), undo);
  } else {
    const ok = el('button', 'btn', next ? '✓ Урок пройдено, далі' : '✓ Урок пройдено');
    ok.onclick = () => setDone(l, true).then(() => { location.hash = after; }).catch(saveFailed);
    box.append(ok);
  }
}
function saveFailed(e) {
  if (e.status === 401) return kick(e.code);
  const box = document.getElementById('acts');
  box.querySelector('.err')?.remove();
  box.append(el('p', 'err', 'Не вдалося зберегти. Перевірте інтернет і натисніть ще раз.'));
}
function showLesson(c, l) {
  current = l;
  document.getElementById('lback').href = '#kurs-' + c.id;
  document.getElementById('ltitle').textContent = `Урок ${l.num}. ${l.title}`;
  document.getElementById('labout').textContent = l.about || '';
  drawActs(l);
  play(l);
}
function route() {
  savePos(); stop(); current = null; view.replaceChildren();
  const [, kind, id] = location.hash.match(/^#(kurs|urok)-([\w-]+)$/) || [];
  const c = me.courses.find(x => kind === 'kurs' ? x.id === id : x.lessons.some(l => String(l.id) === id));
  lessonView.hidden = !(c && kind === 'urok'); view.hidden = !lessonView.hidden;
  if (c && kind === 'urok') showLesson(c, c.lessons.find(l => String(l.id) === id));
  else if (c || me.courses.length === 1) showCourse(c || me.courses[0]);
  else showCourses();
  scrollTo(0, 0);
}

(async () => {
  try { me = await api('/api/me'); } catch (e) { return kick(e.code); }
  document.getElementById('who').textContent = me.user.email;
  addEventListener('hashchange', route);
  route();
  // Перевірка кожні 20 с: якщо хтось увійшов з іншого пристрою, тут відео зупиниться.
  setInterval(() => { checkSession(); savePos(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) savePos(); else checkSession(); });
})();

document.getElementById('out').onclick = async e => { e.preventDefault(); await api('/api/logout', {}).catch(() => {}); location.href = '/login'; };
