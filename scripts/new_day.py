"""Build papers/day-NN.html from data/day-NN.js and the shared template.

Usage:  python3 scripts/new_day.py 9
Then run:  node scripts/check.js public/papers/day-09.html
And:       (the home page lists papers automatically)
"""
import sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
n = int(sys.argv[1])
data = (root / f"data/day-{n:02d}.js").read_text(encoding="utf-8")
head = (root / "template/head.html").read_text(encoding="utf-8").replace("{{N}}", str(n))
tail = (root / "template/tail.html").read_text(encoding="utf-8")
out = root / f"public/papers/day-{n:02d}.html"
out.write_text(head + data + "\n" + tail, encoding="utf-8")
print("wrote", out)
