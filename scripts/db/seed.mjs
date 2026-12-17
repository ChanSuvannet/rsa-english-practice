// Copy all course content from data/*.json into Neon Postgres (one transaction).
// Usage: npm run db:seed   (reads DATABASE_URL from .env.local; never prints it)
// The JSON in data/ stays the source of truth: every run replaces the rows with the current JSON.
import { readFileSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

const root = new URL("../../", import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run `neon init` (or `neon env pull`) to write .env.local first.");
  process.exit(1);
}

const levels = json("data/levels.json");
const rows = { levels: [], words: [], grammar_topics: [], reading_passages: [], exam_items: [], exam_passages: [], test_word_sets: [], scholarship_tests: [], practice_papers: [] };

for (const l of levels) {
  rows.levels.push({ slug: l.slug, id: l.id, name: l.name, ord: l.order, pass_mark: l.passMark, exam_ready: l.examReady, outcomes: l.outcomes ?? [] });
  const dir = `data/levels/${l.slug}/`;
  json(dir + "vocabulary.json").forEach((w, i) => rows.words.push({ level: l.slug, position: i, word: w.word, pos: w.pos, meaning: w.meaning, km: w.km, example: w.example }));
  json(dir + "grammar.json").forEach((t, i) => rows.grammar_topics.push({ level: l.slug, id: t.id, position: i, title: t.title, data: t }));
  json(dir + "reading.json").forEach((p, i) => rows.reading_passages.push({ level: l.slug, id: p.id, position: i, skill: p.skill, title: p.title, data: p }));
  const exam = json(dir + "exam.json");
  for (const section of ["grammar", "vocabulary"]) for (const x of exam[section]) rows.exam_items.push({ level: l.slug, id: x.id, section, tag: x.tag, data: x });
  for (const p of exam.reading) rows.exam_passages.push({ level: l.slug, id: p.id, skill: p.skill, title: p.title, data: p });
  json(dir + "toefl-ielts.json").forEach((s, i) => rows.test_word_sets.push({ level: l.slug, n: i + 1, topic: s.topic, topic_km: s.topicKm, words: s.words }));
}
for (const t of json("data/scholarship.json")) rows.scholarship_tests.push({ id: t.id, year: t.year, title: t.title, data: t });
const papers = json("data/papers.json");
let pos = 0;
for (const id of papers.pastPapers ?? []) rows.practice_papers.push({ id, year: null, position: pos++, url: `/papers/${id}.html` });
for (const y of papers.years ?? []) for (const id of y.papers) rows.practice_papers.push({ id, year: y.year, position: pos++, url: `/papers/${id}.html` });

// Column types for jsonb_to_recordset, in table order (children first when deleting, parents first when inserting).
const COLS = {
  levels: "slug text, id text, name text, ord int, pass_mark numeric, exam_ready boolean, outcomes jsonb",
  words: "level text, position int, word text, pos text, meaning text, km text, example text",
  grammar_topics: "level text, id text, position int, title text, data jsonb",
  reading_passages: "level text, id text, position int, skill text, title text, data jsonb",
  exam_items: "level text, id text, section text, tag text, data jsonb",
  exam_passages: "level text, id text, skill text, title text, data jsonb",
  test_word_sets: "level text, n int, topic text, topic_km text, words jsonb",
  scholarship_tests: "id text, year int, title text, data jsonb",
  practice_papers: "id text, year int, position int, url text",
};
const tables = Object.keys(COLS);

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query("begin");
  await client.query(readFileSync(new URL("scripts/db/schema.sql", root), "utf8"));
  for (const t of [...tables].reverse()) await client.query(`delete from ${t}`);
  for (const t of tables) {
    const names = COLS[t].split(",").map((c) => c.trim().split(" ")[0]).join(", ");
    // Insert in chunks so no single request gets too large.
    for (let i = 0; i < rows[t].length; i += 500) {
      await client.query(`insert into ${t} (${names}) select ${names} from jsonb_to_recordset($1::jsonb) as x(${COLS[t]})`, [JSON.stringify(rows[t].slice(i, i + 500))]);
    }
  }
  await client.query("commit");
  for (const t of tables) {
    const { rows: [r] } = await client.query(`select count(*)::int as n from ${t}`);
    console.log(`${t.padEnd(18)} ${r.n}`);
  }
} catch (e) {
  await client.query("rollback").catch(() => {});
  console.error("Seed failed, nothing was changed:", e.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
