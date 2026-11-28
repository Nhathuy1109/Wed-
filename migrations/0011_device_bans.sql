-- Chặn vĩnh viễn theo thiết bị / mạng.
-- account_devices: mỗi tài khoản đã đăng ký / đăng nhập từ thiết bị + mạng nào (chỉ lưu bản băm).
create table if not exists account_devices (
  user_id text not null references "user" ("id") on delete cascade,
  device_hash text not null,
  ip_hash text not null,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (user_id, device_hash, ip_hash)
);
create index if not exists account_devices_device_idx on account_devices (device_hash);

-- device_bans: thiết bị / mạng bị chặn tạo tài khoản mới. username = tài khoản gây ra lệnh chặn (để bỏ chặn sau này).
create table if not exists device_bans (
  kind text not null check (kind in ('device', 'ip')),
  value_hash text not null,
  username text not null,
  created_at timestamptz not null default now(),
  primary key (kind, value_hash)
);
create index if not exists device_bans_username_idx on device_bans (username);
