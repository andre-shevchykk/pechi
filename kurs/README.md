# Курс «Груба своїми руками»: прототип сайту

Сайт онлайн-курсу майстра Анатолія (Садиба Анатолія): тарифи, вхід за паролем, перегляд уроків, захист відео, адмінка.

## Де працює

Безкоштовний тариф Cloudflare: **Workers** (код і сторінки), **D1** (учні й сесії), **R2** (зашифровані відео, 10 ГБ безкоштовно, трафік не тарифікується). Ліміт Workers 100 000 запитів на день: це приблизно 800 переглядів 20-хвилинного уроку.

## Перший запуск на Cloudflare

Потрібні змінні середовища `CLOUDFLARE_API_TOKEN` (шаблон «Edit Cloudflare Workers» + D1 Edit) і `CLOUDFLARE_ACCOUNT_ID`.

```bash
cd kurs && npm install
npx wrangler d1 create kurs-grubka            # вписати database_id у wrangler.toml
npx wrangler r2 bucket create kurs-grubka-video
npm run db:remote                              # таблиці
openssl rand -hex 32 | npx wrangler secret put APP_SECRET
npm run deploy                                 # адреса: https://kurs-grubka.<subdomain>.workers.dev
node scripts/create-admin.mjs ваш@email --remote
bash scripts/upload-lesson.sh 1 урок1.mp4 --remote   # і так 5 уроків
```

## Локально

```bash
echo 'APP_SECRET=local-dev' > .dev.vars
npm run db:local
node scripts/create-admin.mjs admin@kurs.local --local --password admin1234
node scripts/create-admin.mjs demo@kurs.local --local --role student --plan support --password demo1234
npm run demo-videos        # 5 тестових уроків (потрібен ffmpeg)
npm run dev                # http://localhost:8787
npm test                   # юніт-тести; з KURS_URL=http://localhost:8787 ще й перевірка API
```

## Що вміє

| Функція | Як зроблено |
|---|---|
| Тарифи | `video` (5 уроків), `support` (+5 год супроводу Анатолія), `group` (мала група). Див. `PLANS` у `src/lib.js` |
| Логін і пароль | Пароль видає адмін після оплати. Паролі зберігаються як PBKDF2-хеш. Ліміт 10 спроб входу за 15 хв |
| Один пристрій | Одна активна сесія на акаунт. Вхід з нового пристрою закриває старий, відео там зупиняється (перевірка кожні 20 с) |
| Проти «передав пароль другу» | Більше 4 змін пристрою за 30 днів блокує акаунт, розблоковує адмін |
| Відео не скачати посиланням | Зашифрований HLS (AES-128). Ключ і шматки відео видаються тільки активній сесії за підписаними посиланнями |
| Водяний знак | Email учня і дата поверх відео, стрибає по кадру, лишається і на весь екран |
| Адмінка (`/admin`) | Додати учня (пароль генерується), скинути пароль, розблокувати, змінити залишок годин супроводу |
| Bunny Stream | Якщо задати `BUNNY_LIBRARY_ID`, `BUNNY_TOKEN_KEY`, `BUNNY_VIDEO_1..5`, плеєр бере відео з Bunny за підписаним embed-посиланням |

## Чесно про захист

На 100% від запису екрана не захищає ніхто: ні цей сайт, ні Netflix. Телефоном зняти монітор можна завжди. Реальна мета: щоб відео не можна було скачати однією кнопкою або розширенням браузера, щоб пароль не було сенсу передавати, і щоб злите відео показувало email того, хто злив.

Наш AES-128 HLS зупиняє звичайні «завантажувачі відео», але досвідчена людина з DevTools може зібрати відео, поки вона залогінена. Справжній DRM (Widevine/FairPlay), який блокує і більшість програм запису екрана, платний: Bunny Stream (MediaCage), VdoCipher, Kinescope. Режим Bunny вже вбудований, вмикається змінними.

## Що ще треба

- Прийом оплати (WayForPay / LiqPay / monobank). Поки: оплата вручну, учня додає адмін.
- Відновлення пароля через email (поки: «Новий пароль» в адмінці).
- Оферта і політика конфіденційності на сторінці.
