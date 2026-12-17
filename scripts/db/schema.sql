-- Neon (Postgres) copy of the course content. The JSON files in data/ stay the source of truth:
-- `npm run db:seed` re-creates every row from them, so the database always matches the repo.
-- Ids are the published ids (never renamed), so rows line up with students' saved progress keys.

create table if not exists levels (
  slug        text primary key,            -- b1 | b2 | c1 | c2
  id          text not null,               -- B1 …
  name        text not null,
  ord         int  not null,
  pass_mark   numeric not null,
  exam_ready  boolean not null,
  outcomes    jsonb not null default '[]'
);

create table if not exists words (           -- course vocabulary; set n = floor(position / 20) + 1
  level       text not null references levels(slug),
  position    int  not null,
  word        text not null,
  pos         text not null,
  meaning     text not null,
  km          text not null,
  example     text not null,
  primary key (level, position)
);

create table if not exists grammar_topics (
  level       text not null references levels(slug),
  id          text not null,
  position    int  not null,
  title       text not null,
  data        jsonb not null,               -- the whole Topic (learn, lesson, questions …)
  primary key (level, id)
);

create table if not exists reading_passages (
  level       text not null references levels(slug),
  id          text not null,
  position    int  not null,
  skill       text not null,
  title       text not null,
  data        jsonb not null,               -- the whole Passage
  primary key (level, id)
);

create table if not exists exam_items (      -- grammar and vocabulary exam bank items
  level       text not null references levels(slug),
  id          text not null,               -- g-001, v-001 …
  section     text not null check (section in ('grammar', 'vocabulary')),
  tag         text not null,
  data        jsonb not null,               -- q, options, answer, why
  primary key (level, id)
);

create table if not exists exam_passages (
  level       text not null references levels(slug),
  id          text not null,               -- r-01 …
  skill       text not null,
  title       text not null,
  data        jsonb not null,
  primary key (level, id)
);

create table if not exists test_word_sets (  -- TOEFL & IELTS word sets
  level       text not null references levels(slug),
  n           int  not null,
  topic       text not null,
  topic_km    text not null,
  words       jsonb not null,
  primary key (level, n)
);

create table if not exists scholarship_tests (
  id          text primary key,             -- s-01 …
  year        int  not null,
  title       text not null,
  data        jsonb not null
);

create table if not exists practice_papers (
  id          text primary key,             -- day-01, past-paper-2016 …
  year        int,                          -- null for the real past papers
  position    int  not null,
  url         text not null                 -- /papers/<id>.html
);
