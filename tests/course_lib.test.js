// Tests for template/course-lib.js (progress logic shared by home and lesson pages).
const { test } = require("node:test");
const assert = require("node:assert");
const lib = require("../template/course-lib.js");

const COURSE = [
  { id: "b1-grammar-01", level: "B1", built: true },
  { id: "b1-grammar-02", level: "B1", built: false },
  { id: "b1-vocabulary-01", level: "B1", built: true },
  { id: "b2-grammar-01", level: "B2", built: true },
];
const store = (o) => ({ getItem: (k) => (k in o ? o[k] : null) });

test("readLesson returns null for corrupt JSON instead of throwing", () => {
  assert.strictEqual(lib.readLesson(store({ "rsa-lesson-b1-grammar-01": "{bad" }), "b1-grammar-01"), null);
});

test("readLesson returns null when storage throws (private mode)", () => {
  const broken = { getItem() { throw new Error("blocked"); } };
  assert.strictEqual(lib.readLesson(broken, "b1-grammar-01"), null);
});

test("nextLesson skips lessons that are not built", () => {
  assert.strictEqual(lib.nextLesson(COURSE, "b1-grammar-01").id, "b1-vocabulary-01");
});

test("nextLesson returns null after the last built lesson", () => {
  assert.strictEqual(lib.nextLesson(COURSE, "b2-grammar-01"), null);
});

test("continueLesson is the first built lesson that is not done", () => {
  const s = store({ "rsa-lesson-b1-grammar-01": JSON.stringify({ done: true, best: 8 }) });
  assert.strictEqual(lib.continueLesson(COURSE, s).id, "b1-vocabulary-01");
});

test("continueLesson is the first lesson when nothing is started", () => {
  assert.strictEqual(lib.continueLesson(COURSE, store({})).id, "b1-grammar-01");
});

test("continueLesson is null when every built lesson is done", () => {
  const d = JSON.stringify({ done: true });
  const s = store({ "rsa-lesson-b1-grammar-01": d, "rsa-lesson-b1-vocabulary-01": d, "rsa-lesson-b2-grammar-01": d });
  assert.strictEqual(lib.continueLesson(COURSE, s), null);
});

test("progress counts done lessons out of all planned lessons in a level", () => {
  const s = store({ "rsa-lesson-b1-grammar-01": JSON.stringify({ done: true }) });
  assert.deepStrictEqual(lib.progress(COURSE, s, "B1"), { done: 1, total: 3 });
  assert.deepStrictEqual(lib.progress(COURSE, s), { done: 1, total: 4 });
});

test("hasStarted is true when a lesson has answers but none is done", () => {
  const s = store({ "rsa-lesson-b1-grammar-01": JSON.stringify({ answers: { 1: 2, 2: 0 } }) });
  assert.strictEqual(lib.hasStarted(COURSE, s), true);
  assert.strictEqual(lib.hasStarted(COURSE, store({})), false);
});
