import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, safeEqual, signMedia, rewritePlaylist, bunnyEmbedUrl, genPassword, trackAllowed } from '../src/lib.js';

test('хеш пароля стабільний для тієї ж солі і різний для іншого пароля', async () => {
  const a = await hashPassword('pass1234', 'salt');
  assert.equal((await hashPassword('pass1234', 'salt')).hash, a.hash);
  assert.notEqual((await hashPassword('pass1235', 'salt')).hash, a.hash);
});

test('підпис медіа привʼязаний до сесії', async () => {
  const s1 = await signMedia('secret', 'tokA', 1, 'seg0.ts', 100);
  assert.ok(safeEqual(s1, await signMedia('secret', 'tokA', 1, 'seg0.ts', 100)));
  assert.ok(!safeEqual(s1, await signMedia('secret', 'tokB', 1, 'seg0.ts', 100)));
});

test('плейлист переписується на підписані посилання', async () => {
  const out = await rewritePlaylist('#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="key",IV=0x1\n#EXTINF:6,\nseg000.ts\n', 's', 'tok', 3);
  assert.match(out, /URI="\/media\/3\/key\?e=\d+&s=[\w-]+"/);
  assert.match(out, /^\/media\/3\/seg000\.ts\?e=\d+&s=[\w-]+$/m);
});

test('Bunny embed URL', async () => {
  assert.match(await bunnyEmbedUrl('123', 'abc', 'k', 60), /^https:\/\/iframe\.mediadelivery\.net\/embed\/123\/abc\?token=[0-9a-f]{64}&expires=\d+$/);
});

test('пароль 10 символів без схожих літер', () => {
  assert.match(genPassword(), /^[a-hj-km-np-z2-9]{10}$/);
});

test('ліміт подій лічильника: 30 за хвилину з однієї адреси', () => {
  const t = 1_000_000;
  for (let i = 0; i < 30; i++) assert.equal(trackAllowed('1.1.1.1', t), true);
  assert.equal(trackAllowed('1.1.1.1', t + 1000), false);
  assert.equal(trackAllowed('2.2.2.2', t + 1000), true);
  assert.equal(trackAllowed('1.1.1.1', t + 61000), true);
});
