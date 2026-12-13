// Readability guards for the new page templates.
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const T = (f) => fs.readFileSync(path.join(__dirname, "..", "template", f), "utf8");

test("the armed (confirm) buttons do not use white text, which is unreadable on the dark-mode red", () => {
  for (const f of ["lesson-head.html", "index.template.html"]) {
    const rule = T(f).match(/\.(?:btn|reset)\.armed\{[^}]*\}/)[0];
    assert.doesNotMatch(rule, /color:#fff/, `${f}: ${rule}`);
  }
});
