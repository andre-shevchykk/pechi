// Перевірка живого сайту (локально: npm run dev). Запуск: KURS_URL=http://localhost:8787 npm test
// Потрібен учень demo@kurs.local / demo1234 (див. README). Останній тест блокує цей акаунт.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const base = process.env.KURS_URL;
const opts = { skip: !base && 'KURS_URL не задано' };
async function req(p, { body, cookie } = {}) {
  const r = await fetch(base + p, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body && JSON.stringify(body) });
  const sc = r.headers.get('set-cookie');
  return { status: r.status, cookie: sc && sc.split(';')[0], json: await r.json().catch(() => null) };
}
const loginAs = (deviceId, password = 'demo1234') => req('/api/login', { body: { email: 'demo@kurs.local', password, deviceId } });

test('неправильний пароль не пускає', opts, async () => {
  assert.equal((await loginAs('d1', 'wrong')).status, 401);
});

test('прогрес зберігається, і місце зупинки не знімає позначку', opts, async () => {
  const { cookie } = await loginAs('d1');
  const lesson = async () => (await req('/api/me', { cookie })).json.courses[0].lessons[0];
  await req('/api/lessons/1/progress', { cookie, body: { done: true, pos: 0 } });
  await req('/api/lessons/1/progress', { cookie, body: { pos: 42.7 } });
  let l = await lesson();
  assert.deepEqual([l.done, l.pos], [true, 42]);
  await req('/api/lessons/1/progress', { cookie, body: { done: false } });
  l = await lesson();
  assert.deepEqual([l.done, l.pos], [false, 42]);
  assert.equal((await req('/api/lessons/9999/progress', { cookie, body: { done: true } })).status, 403);
  assert.equal((await req('/api/lessons/1/progress', { body: { done: true } })).status, 401);
});

test('чернетки курсів не видно на сайті', opts, async () => {
  const { json } = await req('/api/catalog');
  assert.deepEqual(json.courses.map(c => c.id), ['grubka']);
});

test('другий пристрій викидає перший, медіа старої сесії не віддається', opts, async () => {
  const a = await loginAs('d1');
  assert.equal(a.status, 200);
  const play = await req('/api/lessons/1/play', { cookie: a.cookie });
  assert.equal(play.status, 200);
  assert.equal((await fetch(base + play.json.url, { headers: { Cookie: a.cookie } })).status, 200);
  const b = await loginAs('d2');
  const old = await req('/api/me', { cookie: a.cookie });
  assert.equal(old.json.error, 'other_device');
  assert.equal((await fetch(base + play.json.url, { headers: { Cookie: b.cookie } })).status, 403, 'посилання першої сесії не працює для другої');
  assert.equal((await fetch(base + play.json.url)).status, 401);
});

test('часта зміна пристроїв блокує акаунт', opts, async () => {
  let r;
  for (let i = 0; i < 6; i++) r = await loginAs('x' + i);
  assert.equal(r.status, 403);
  assert.equal(r.json.error, 'blocked');
});
