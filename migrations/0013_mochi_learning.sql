-- Additive migration; no existing table or data is removed.
create table if not exists exam_schedule (
  id text primary key,
  title text not null check (char_length(title) between 1 and 120),
  subject_id text references subjects(id) on delete set null,
  exam_date date not null,
  exam_time text not null check (exam_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  duration integer not null check (duration between 1 and 600),
  location text not null default '',
  note text not null default '',
  updated_at timestamptz not null default now()
);
create index if not exists exam_schedule_date_idx on exam_schedule(exam_date, exam_time);
create table if not exists exam_plans (
  user_id text not null references profiles(user_id) on delete cascade,
  exam_id text not null references exam_schedule(id) on delete cascade,
  chapters integer not null check (chapters between 1 and 100),
  minutes integer not null check (minutes between 5 and 600),
  start_date date not null,
  completed jsonb not null default '[]'::jsonb,
  primary key(user_id, exam_id)
);
create table if not exists mochi_wallet (
  user_id text primary key references profiles(user_id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  coins integer not null default 0 check (coins >= 0),
  inventory jsonb not null default '[]'::jsonb,
  equipped text not null default '',
  companion text not null default 'owl'
);
create table if not exists mochi_daily_claims (
  user_id text not null references profiles(user_id) on delete cascade,
  study_date date not null,
  task text not null,
  primary key(user_id, study_date, task)
);
create table if not exists mochi_admin_audit (
  id text primary key,
  actor_id text references profiles(user_id) on delete set null,
  action text not null,
  detail text not null,
  created_at timestamptz not null default now()
);
create index if not exists mochi_admin_audit_recent_idx on mochi_admin_audit(created_at desc);
create table if not exists mochi_bosses (
  id text primary key,
  title text not null,
  subject_id text references subjects(id) on delete set null,
  questions jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists mochi_boss_attempts (
  user_id text not null references profiles(user_id) on delete cascade,
  boss_id text not null references mochi_bosses(id) on delete cascade,
  study_date date not null,
  score integer not null,
  total integer not null,
  primary key(user_id,boss_id,study_date)
);
create table if not exists mochi_boss_wins (
  user_id text not null references profiles(user_id) on delete cascade,
  boss_id text not null references mochi_bosses(id) on delete cascade,
  primary key(user_id,boss_id)
);
create table if not exists mochi_semesters (
  id text primary key,
  user_id text not null references profiles(user_id) on delete cascade,
  label text not null,
  credits integer not null check (credits between 1 and 200),
  gpa numeric(4,3) not null check (gpa between 0 and 4),
  created_at timestamptz not null default now()
);
create index if not exists mochi_semesters_user_idx on mochi_semesters(user_id,created_at);
