const player = document.getElementById('player');
let hls = null, wmTimer = null, me = null;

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
  document.getElementById('ltitle').textContent = `Урок ${lesson.num}. ${lesson.title}`;
  document.getElementById('labout').textContent = lesson.about || '';
  document.querySelectorAll('.side button').forEach(b => b.setAttribute('aria-current', b.dataset.id == lesson.id));
  let src;
  try { src = await api(`/api/lessons/${lesson.id}/play`); }
  catch (e) { if (e.status === 401) return kick(e.code); return overlay(e.code === 'no_video' ? 'Це відео ще готується' : 'Немає доступу до уроку'); }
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
  try { await api('/api/heartbeat', {}); } catch (e) { if (e.status === 401) kick(e.code); }
}

function showExtra(course) {
  const extra = document.getElementById('extra');
  extra.textContent = '';
  if (course.consultHoursLeft > 0) {
    const n = document.createElement('p'); n.className = 'note';
    n.textContent = `Супровід майстра Анатолія по курсу «${course.title}»: залишилось дзвінків: ${course.consultHoursLeft}. Напишіть у Viber, щоб домовитись про час: дзвінки за попереднім записом, у вільні години майстра. Фото кладки покажете під час дзвінка.`;
    extra.append(n);
  }
}

(async () => {
  try { me = await api('/api/me'); } catch (e) { return kick(e.code); }
  document.getElementById('who').textContent = me.user.email;
  const side = document.getElementById('side');
  if (!me.courses.length) { side.textContent = 'У вас ще немає відкритих курсів.'; overlay('Курсів поки немає'); }
  for (const c of me.courses) {
    const h = document.createElement('h3'); h.textContent = c.title; side.append(h);
    const plan = document.createElement('div'); plan.className = 'small'; plan.textContent = c.planTitle; plan.style.margin = '-4px 0 8px'; side.append(plan);
    for (const l of c.lessons) {
      const b = document.createElement('button');
      b.dataset.id = l.id; b.textContent = `${l.num}. ${l.title}`;
      b.onclick = () => { play({ ...l, id: l.id, num: l.num }); showExtra(c); };
      side.append(b);
    }
  }
  if (me.courses[0]) showExtra(me.courses[0]);
  // Перевірка кожні 20 с: якщо хтось увійшов з іншого пристрою, тут відео зупиниться.
  setInterval(checkSession, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkSession(); });
})();

document.getElementById('out').onclick = async e => { e.preventDefault(); await api('/api/logout', {}).catch(() => {}); location.href = '/login'; };
