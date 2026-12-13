// Validate one paper: JS parses, 100 questions numbered 1-100, 4 options each.
// Usage: node scripts/check.js public/papers/day-09.html
const fs = require("fs");
const f = process.argv[2];
const h = fs.readFileSync(f, "utf8");
const js = h.split("<script>")[1].split("</script>")[0];
new Function(js);
const data = js.split("// ---------- build")[0];
const PARTS = new Function(data + "; return PARTS;")();
let n = 0, errors = [], dist = {};
const want = [40, 30, 30];
PARTS.forEach((p, pi) => {
  let c = 0;
  p.blocks.forEach(b => b.qs.forEach((q, i) => {
    n++; c++;
    if (b.start + i !== n) errors.push(`numbering at Q${n}`);
    if (!b.letters && (!q[1] || q[1].length !== 4)) errors.push(`Q${n} needs 4 options`);
    if (!q[3]) errors.push(`Q${n} has no explanation`);
    const L = "ABCDEFGHIJ"[q[2]]; dist[L] = (dist[L] || 0) + 1;
  }));
  if (c !== want[pi]) errors.push(`Part ${pi + 1} has ${c} questions, expected ${want[pi]}`);
});
if (n !== 100) errors.push(`total ${n}, expected 100`);
if (errors.length) { console.error(f, "FAILED\n - " + errors.join("\n - ")); process.exit(1); }
console.log(f, "OK", JSON.stringify(dist));
