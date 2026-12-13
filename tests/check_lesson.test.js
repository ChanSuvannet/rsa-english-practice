// Tests for scripts/check_lesson.js. Run: node --test tests/
const { test } = require("node:test");
const assert = require("node:assert");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const CHECK = path.join(__dirname, "..", "scripts", "check_lesson.js");

function lesson(over = {}) {
  const qs = Array.from({ length: 10 }, (_, i) => [`Question ${i + 1} ______ .`, ["a", "b", "c", "d"], i % 4, "Because."]);
  return Object.assign({
    id: "b1-grammar-01", level: "B1", track: "Grammar", n: 1, title: "T", goal: "G", goalKm: "គោលដៅ",
    learn: "<p>Rule</p>", examples: [["Ex.", "note"]], trap: "<p>Trap</p>",
    words: [["issue", "give out", "ចេញ"]], qs,
  }, over);
}

function run(obj) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lesson-"));
  const f = path.join(dir, `${obj.id}.html`);
  fs.writeFileSync(f, `<html><body><script>\nconst LESSON = ${JSON.stringify(obj)};\n// ---------- lesson page\n</script></body></html>`);
  return spawnSync(process.execPath, [CHECK, f], { encoding: "utf8" });
}

test("a valid lesson prints OK", () => {
  const r = run(lesson());
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /OK/);
});

test("a lesson with 9 questions fails", () => {
  const l = lesson(); l.qs = l.qs.slice(0, 9);
  const r = run(l);
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /expected 10 questions/);
});

test("a lesson whose answers are all A fails", () => {
  const l = lesson(); l.qs.forEach(q => (q[2] = 0));
  const r = run(l);
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /letter A used 10 times/);
});

test("a lesson id that is not in course.json fails", () => {
  const r = run(lesson({ id: "b1-grammar-99" }));
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /not in course.json/);
});

test("a question with 3 options fails", () => {
  const l = lesson(); l.qs[4][1] = ["a", "b", "c"];
  const r = run(l);
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /Q5 needs 4 options/);
});

test("a reading lesson without a passage fails", () => {
  const r = run(lesson({ id: "b1-reading-01", track: "Reading" }));
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /needs a passage/);
});
