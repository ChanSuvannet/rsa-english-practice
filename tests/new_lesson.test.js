// Tests for scripts/new_lesson.py, run in a temporary copy of the project.
const { test } = require("node:test");
const assert = require("node:assert");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const PY = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");

function project() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rsa-"));
  for (const d of ["scripts", "template"]) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true });
  fs.mkdirSync(path.join(dir, "data", "lessons"), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "data", "course.json"), path.join(dir, "data", "course.json"));
  const qs = Array.from({ length: 10 }, (_, i) => [`Q${i + 1} ______.`, ["a", "b", "c", "d"], i % 4, "Because."]);
  const L = { id: "b1-grammar-01", level: "B1", track: "Grammar", n: 1, title: "Present perfect or past simple?",
    goal: "G", goalKm: "គោលដៅ", learn: "<p>Rule</p>", examples: [["Ex.", "note"]], trap: "<p>Trap</p>", words: [["a", "b", "ក"]], qs };
  fs.writeFileSync(path.join(dir, "data", "lessons", "b1-grammar-01.js"), `const LESSON = ${JSON.stringify(L, null, 1)};\n`);
  return dir;
}

test("new_lesson.py builds a page that passes check_lesson.js", () => {
  const dir = project();
  const b = spawnSync(PY, [path.join(dir, "scripts", "new_lesson.py"), "b1-grammar-01"], { encoding: "utf8" });
  assert.strictEqual(b.status, 0, b.stderr);
  const page = path.join(dir, "lessons", "b1-grammar-01.html");
  const c = spawnSync(process.execPath, [path.join(dir, "scripts", "check_lesson.js"), page], { encoding: "utf8" });
  assert.strictEqual(c.status, 0, c.stderr);
});

test("the built page carries the course list with built flags and the shared logic", () => {
  const dir = project();
  spawnSync(PY, [path.join(dir, "scripts", "new_lesson.py"), "b1-grammar-01"], { encoding: "utf8" });
  const html = fs.readFileSync(path.join(dir, "lessons", "b1-grammar-01.html"), "utf8");
  assert.match(html, /<title>Present perfect or past simple\? – B1 Grammar – RSA English Practice<\/title>/);
  const course = JSON.parse(html.match(/const COURSE = (\[.*?\]);/s)[1]);
  assert.strictEqual(course.length, 48);
  assert.strictEqual(course.find((x) => x.id === "b1-grammar-01").built, true);
  assert.strictEqual(course.find((x) => x.id === "b1-grammar-02").built, false);
  assert.match(html, /function nextLesson/);
});

test("new_lesson.py fails when the id is not in course.json", () => {
  const dir = project();
  fs.copyFileSync(path.join(dir, "data", "lessons", "b1-grammar-01.js"), path.join(dir, "data", "lessons", "b1-grammar-09.js"));
  const b = spawnSync(PY, [path.join(dir, "scripts", "new_lesson.py"), "b1-grammar-09"], { encoding: "utf8" });
  assert.notStrictEqual(b.status, 0);
  assert.match(b.stderr, /b1-grammar-09 is not in data\/course.json/);
});
