CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student',
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  consult_hours INTEGER NOT NULL DEFAULT 0,
  blocked INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  -- одна активна сесія на акаунт
  session_token TEXT,
  session_device TEXT,
  session_ua TEXT,
  session_created INTEGER,
  session_last INTEGER
);
CREATE TABLE IF NOT EXISTS device_switches (
  user_id TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS device_switches_user ON device_switches(user_id, ts);
CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_ip ON login_attempts(ip, ts);
CREATE TABLE IF NOT EXISTS config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
-- Курси, уроки і доступи учнів до курсів (кілька курсів на одному сайті)
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  about TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  price_video INTEGER,
  price_support INTEGER,
  price_group INTEGER,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id TEXT NOT NULL,
  num INTEGER NOT NULL,
  title TEXT NOT NULL,
  about TEXT NOT NULL DEFAULT '',
  bunny_id TEXT
);
CREATE INDEX IF NOT EXISTS lessons_course ON lessons(course_id, num);
CREATE TABLE IF NOT EXISTS enrollments (
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  plan TEXT NOT NULL,
  consult_hours INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

-- Прогрес учня: урок пройдено (done_at) і секунда, на якій зупинився (pos)
CREATE TABLE IF NOT EXISTS progress (
  user_id TEXT NOT NULL,
  lesson_id INTEGER NOT NULL,
  done_at INTEGER,
  pos INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
);

-- Статистика (лічильники по днях): візити, унікальні, кліки «Купити», відкриті уроки, входи.
CREATE TABLE IF NOT EXISTS stats (
  day TEXT NOT NULL,
  name TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, name)
);
