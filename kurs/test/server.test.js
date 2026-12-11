import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kurs-'));
process.env.DB_FILE = path.join(tmp, 'db.json');
process.env.APP_SECRET = 'test-secret';
process.env.MAX_DEVICE_SWITCHES = '2';
const S = await import('../server.js');

let server, base;
before(async () => {
  S.createUser({ email: 'a@b.ua', plan: 'video', password: 'pass1234' });
  server = http.createServer((q, r) => S.handle(q, r));
  await new Promise(r => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function req(p, { body, cookie } = {}) {
  const r = await fetch(base + p, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body && JSON.stringify(body) });
  const sc = r.headers.get('set-cookie');
  return { status: r.status, cookie: sc && sc.split(';')[0], json: await r.json().catch(() => null) };
}
const loginAs = (deviceId, password = 'pass1234') => req('/api/login', { body: { email: 'a@b.ua', password, deviceId } });

test('неправильний пароль не пускає', async () => {
  assert.equal((await loginAs('d1', 'wrong')).status, 401);
});

test('другий пристрій викидає перший', async () => {
  const a = await loginAs('d1');
  assert.equal(a.status, 200);
  assert.equal((await req('/api/me', { cookie: a.cookie })).status, 200);
  const b = await loginAs('d2');
  const old = await req('/api/me', { cookie: a.cookie });
  assert.equal(old.status, 401);
  assert.equal(old.json.error, 'other_device');
  assert.equal((await req('/api/me', { cookie: b.cookie })).status, 200);
});

test('медіа-посилання працює тільки для своєї сесії', async () => {
  fs.mkdirSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'media', '1'), { recursive: true });
  const a = await loginAs('d2');
  const exp = Math.floor(Date.now() / 1000) + 60;
  const tokenA = decodeURIComponent(a.cookie.split('=')[1]);
  const sig = S.signMedia(tokenA, '1', 'seg000.ts', exp);
  const forged = S.signMedia('other', '1', 'seg000.ts', exp);
  const bad = await fetch(`${base}/media/1/seg000.ts?e=${exp}&s=${forged}`, { headers: { Cookie: a.cookie } });
  assert.equal(bad.status, 403);
  const expired = await fetch(`${base}/media/1/seg000.ts?e=1&s=${S.signMedia(tokenA, '1', 'seg000.ts', 1)}`, { headers: { Cookie: a.cookie } });
  assert.equal(expired.status, 403);
  const good = await fetch(`${base}/media/1/seg000.ts?e=${exp}&s=${sig}`, { headers: { Cookie: a.cookie } });
  assert.notEqual(good.status, 403); // 200 якщо демо-відео згенероване, 404 якщо ні
  const noCookie = await fetch(`${base}/media/1/seg000.ts?e=${exp}&s=${sig}`);
  assert.equal(noCookie.status, 401);
});

test('плейлист переписується на підписані посилання', () => {
  const out = S.rewritePlaylist('#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="key",IV=0x1\n#EXTINF:6,\nseg000.ts\n', 'tok', 3);
  assert.match(out, /URI="\/media\/3\/key\?e=\d+&s=[\w-]+"/);
  assert.match(out, /^\/media\/3\/seg000\.ts\?e=\d+&s=[\w-]+$/m);
});

test('часта зміна пристроїв блокує акаунт', async () => {
  let r;
  for (const d of ['x1', 'x2', 'x3', 'x4']) r = await loginAs(d);
  assert.equal(r.status, 403);
  assert.equal(r.json.error, 'blocked');
});

test('Bunny embed URL має токен і термін', () => {
  const u = S.bunnyEmbedUrl('123', 'abc', 'key', 60);
  assert.match(u, /^https:\/\/iframe\.mediadelivery\.net\/embed\/123\/abc\?token=[0-9a-f]{64}&expires=\d+$/);
});
