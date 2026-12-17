-- Learner accounts (Telegram login) and their synced progress.
-- Applied by `npm run db:migrate`. Safe to run again: it only creates what is missing.
-- `npm run db:seed` never touches these tables.

create table if not exists users (
  telegram_id    bigint primary key,           -- Telegram user id (from the login widget)
  first_name     text not null,
  last_name      text,
  username       text,
  photo_url      text,
  created_at     timestamptz not null default now(),   -- sign-up time
  last_login_at  timestamptz not null default now(),
  last_seen_at   timestamptz not null default now(),   -- last time the site was used while logged in
  login_count    int not null default 1
);

create table if not exists user_progress (       -- one row per browser progress key (rsa-b1-vocab-3 …)
  user_id     bigint not null references users(telegram_id) on delete cascade,
  key         text   not null,
  value       jsonb  not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, key)
);

create table if not exists user_activity_days (  -- one row per user per day they studied: active-learner stats
  user_id  bigint not null references users(telegram_id) on delete cascade,
  day      date   not null,
  primary key (user_id, day)
);

create index if not exists users_last_seen_idx on users (last_seen_at desc);
create index if not exists activity_day_idx on user_activity_days (day);
