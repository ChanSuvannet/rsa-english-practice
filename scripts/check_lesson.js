// Validate one lesson page. Must print OK.
// Usage: node scripts/check_lesson.js lessons/b1-grammar-01.html
const fs = require("fs");
const path = require("path");
const f = process.argv[2];
const h = fs.readFileSync(f, "utf8");
const js = h.split("<script>")[1].split("</script>")[0];
const data = js.split("// ---------- lesson page")[0];
const errors = [];
let LESSON;
try { LESSON = new Function(data + "; return LESSON;")(); }
catch (e) { console.error(f, "FAILED\n - data does not parse: " + e.message); process.exit(1); }

const course = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "course.json"), "utf8"));
const entries = course.levels.flatMap(l => l.lessons.map(x => ({ ...x, level: l.level })));
const entry = entries.find(x => x.id === LESSON.id);
if (!entry) errors.push(`id "${LESSON.id}" is not in course.json`);
else {
  if (entry.level !== LESSON.level) errors.push(`level ${LESSON.level} does not match course.json (${entry.level})`);
  if (entry.track !== LESSON.track) errors.push(`track ${LESSON.track} does not match course.json (${entry.track})`);
  if (entry.n !== LESSON.n) errors.push(`n ${LESSON.n} does not match course.json (${entry.n})`);
}
for (const k of ["title", "goal", "goalKm", "learn"]) if (!LESSON[k]) errors.push(`missing ${k}`);
if (LESSON.track === "Reading" && !LESSON.passage) errors.push("a Reading lesson needs a passage");
(LESSON.words || []).forEach((w, i) => { if (!Array.isArray(w) || w.length !== 3 || w.some(x => !x)) errors.push(`words row ${i + 1} needs [word, meaning, Khmer]`); });
(LESSON.examples || []).forEach((e, i) => { if (!Array.isArray(e) || e.length !== 2 || !e[0]) errors.push(`examples row ${i + 1} needs [sentence, note]`); });

const qs = LESSON.qs || [];
if (qs.length !== 10) errors.push(`has ${qs.length} questions, expected 10 questions`);
const dist = {};
qs.forEach((q, i) => {
  const n = i + 1;
  if (!q[0]) errors.push(`Q${n} has no text`);
  if (!Array.isArray(q[1]) || q[1].length !== 4) errors.push(`Q${n} needs 4 options`);
  if (!Number.isInteger(q[2]) || q[2] < 0 || q[2] > 3) errors.push(`Q${n} answer must be 0-3`);
  if (!q[3]) errors.push(`Q${n} has no explanation`);
  const L = "ABCD"[q[2]]; dist[L] = (dist[L] || 0) + 1;
});
for (const [L, c] of Object.entries(dist)) if (c > 4) errors.push(`letter ${L} used ${c} times (max 4)`);

if (errors.length) { console.error(f, "FAILED\n - " + errors.join("\n - ")); process.exit(1); }
console.log(f, "OK", JSON.stringify(dist));
