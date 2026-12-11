// Ідентифікатор пристрою: випадковий, живе в localStorage цього браузера.
function deviceId() {
  let id = localStorage.getItem('deviceId');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('deviceId', id); }
  return id;
}
const REASONS = {
  other_device: 'Ви увійшли з іншого пристрою, тому тут сесію закрито.',
  blocked: 'Акаунт тимчасово заблоковано через часту зміну пристроїв. Напишіть нам, і ми розблокуємо.',
  expired: 'Сесія закінчилась, увійдіть знову.',
  bad_credentials: 'Невірний email або пароль.',
  too_many: 'Забагато спроб. Спробуйте за 15 хвилин.',
};
async function api(path, body) {
  const r = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.error || r.status); e.code = data.error; e.status = r.status; throw e; }
  return data;
}
