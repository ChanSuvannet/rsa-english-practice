// Tests for scripts/build_index.py, run in a temporary copy of the project.
const { test } = require("node:test");
const assert = require("node:assert");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const PY = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");

function build() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rsa-idx-"));
  for (const d of ["scripts", "template", "data", "papers", "lessons"]) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true });
  const r = spawnSync(PY, [path.join(dir, "scripts", "build_index.py")], { encoding: "utf8" });
  assert.strictEqual(r.status, 0, r.stderr);
  return fs.readFileSync(path.join(dir, "index.html"), "utf8");
}

test("every existing paper keeps its saved-progress key", () => {
  const html = build();
  for (let n = 1; n <= 8; n++) assert.ok(html.includes(`data-key="rsa-english-day${n}"`), `day ${n}`);
  assert.ok(html.includes('data-key="rsa-english-pastpaper-2016"'));
});

test("built lessons are links and unbuilt lessons say Coming soon", () => {
  const html = build();
  assert.ok(html.includes('href="/lessons/b1-grammar-01"'));
  assert.ok(!html.includes('href="/lessons/b2-grammar-01"'));
  assert.match(html, /b2-grammar-01[^>]*>[\s\S]*?Coming soon/);
});

test("the page carries the course list, the shared logic, the device notice and the GitHub link", () => {
  const html = build();
  const course = JSON.parse(html.match(/const COURSE = (\[.*?\]);/s)[1]);
  assert.strictEqual(course.length, 48);
  assert.match(html, /function continueLesson/);
  assert.ok(html.includes("saved on this device and browser only"));
  assert.ok(html.includes("https://github.com/ChanSuvannet/rsa-english-practice"));
});
