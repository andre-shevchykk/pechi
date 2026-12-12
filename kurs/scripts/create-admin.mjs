// Створює адміна (або учня) прямо в базі D1.
//   node scripts/create-admin.mjs you@example.com --remote   # на справжньому сайті
//   node scripts/create-admin.mjs admin@kurs.local --local   # для локальної перевірки
// Пароль: з ADMIN_PASSWORD або згенерується і буде показаний один раз.
// Додатково: --role student --plan support --course grubka --password demo1234
import { execFileSync } from 'node:child_process';
import { hashPassword, genPassword, PLANS } from '../src/lib.js';

const args = process.argv.slice(2);
const VALUE_OPTS = ['--role', '--plan', '--password', '--course'];
const email = (args.find((a, i) => !a.startsWith('--') && !VALUE_OPTS.includes(args[i - 1])) || '').toLowerCase();
const opt = n => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const where = args.includes('--remote') ? '--remote' : '--local';
const role = opt('role') || 'admin';
const plan = opt('plan') || 'support';
if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) { console.error('Вкажіть коректний email'); process.exit(1); }
if (!PLANS[plan] || !['admin', 'student'].includes(role)) { console.error('Невірна роль або тариф'); process.exit(1); }
const password = opt('password') || process.env.ADMIN_PASSWORD || genPassword() + genPassword();
const { salt, hash } = await hashPassword(password);
const id = crypto.randomUUID();
const course = opt('course') || 'grubka';
if (!/^[a-z0-9-]+$/.test(course)) { console.error('Невірний код курсу'); process.exit(1); }
let sql = `INSERT INTO users (id, email, name, plan, role, salt, hash, consult_hours, created_at) VALUES ('${id}', '${email}', '', '${plan}', '${role}', '${salt}', '${hash}', ${PLANS[plan].consultHours}, ${Date.now()});`;
if (role === 'student') sql += ` INSERT OR IGNORE INTO enrollments (user_id, course_id, plan, consult_hours, created_at) VALUES ('${id}', '${course}', '${plan}', ${PLANS[plan].consultHours}, ${Date.now()});`;
execFileSync('npx', ['wrangler', 'd1', 'execute', 'kurs-grubka', where, '--command', sql], { stdio: ['ignore', 'ignore', 'inherit'] });
console.log(`Готово (${where.slice(2)}): ${email} / ${password}`);
