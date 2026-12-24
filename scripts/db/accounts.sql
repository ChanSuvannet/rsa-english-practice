-- Learner accounts (sign up with a form, log in with username / phone / email + password)
-- and their synced progress.
-- Applied by `npm run db:migrate`. Safe to run again: it only creates what is missing.
-- `npm run db:seed` never touches these tables.

-- The first version keyed users by Telegram id. It never had a learner, so it is replaced;
-- the guard below refuses to drop it if it ever holds a row.
do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'users' and column_name = 'telegram_id') then
    if exists (select 1 from users) then
      raise exception 'Old Telegram users table has rows: migrate them by hand';
    end if;
    drop table if exists user_activity_days, user_progress, users cascade;
  end if;
end $$;

create table if not exists users (
  id             bigint generated always as identity primary key,
  username       text not null unique,          -- lower case, 3–30 of a-z 0-9 _ .
  phone          text not null unique,          -- 0XXXXXXXX for Cambodia, +XXXXXXXX otherwise (src/lib/signup.ts)
  email          text not null unique,          -- lower case
  first_name     text not null,
  last_name      text not null,
  sex            text not null check (sex in ('male', 'female', 'other')),
  age            smallint not null check (age between 15 and 80),
  password_hash  text not null,                 -- scrypt (src/lib/server/password.ts), never the password
  failed_logins  int not null default 0,        -- wrong passwords in a row; 5 locks the account for 15 minutes
  locked_until   timestamptz,
  created_at     timestamptz not null default now(),   -- sign-up time
  last_login_at  timestamptz not null default now(),
  last_seen_at   timestamptz not null default now(),   -- last time the site was used while logged in
  login_count    int not null default 1
);

-- Public profile: an address that does not reveal the account id, and contacts the learner may choose to share.
alter table users add column if not exists public_id  text not null default left(replace(gen_random_uuid()::text, '-', ''), 12);
alter table users add column if not exists facebook   text not null default '';   -- name or number only (src/lib/profile.ts)
alter table users add column if not exists telegram   text not null default '';   -- name without @
alter table users add column if not exists show_phone boolean not null default false;
alter table users add column if not exists show_links boolean not null default false;
alter table users add column if not exists headline   text not null default '';   -- role or job, at most 60 characters
alter table users add column if not exists school     text not null default '';   -- university or workplace, at most 100
alter table users add column if not exists bio        text not null default '';   -- at most 300, no links
create unique index if not exists users_public_id_idx on users (public_id);

create table if not exists user_progress (       -- one row per browser progress key (rsa-b1-vocab-3 …)
  user_id     bigint not null references users(id) on delete cascade,
  key         text   not null,
  value       jsonb  not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, key)
);

create table if not exists user_activity_days (  -- one row per user per day they studied: active-learner stats
  user_id  bigint not null references users(id) on delete cascade,
  day      date   not null,
  primary key (user_id, day)
);

create index if not exists users_last_seen_idx on users (last_seen_at desc);
create index if not exists activity_day_idx on user_activity_days (day);
