create table if not exists gpa_calculations (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  gpa numeric(5,2),
  classification text not null,
  total_credits numeric(8,2) not null default 0,
  completed_credits numeric(8,2) not null default 0,
  aim_mode numeric(3,1) not null default 0,
  courses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists gpa_calculations_user_created_idx
  on gpa_calculations (user_id, created_at desc);
