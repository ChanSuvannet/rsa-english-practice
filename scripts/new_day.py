"""Build a practice paper from its data file and the shared template, and list it in data/papers.json.

Usage:  python3 scripts/new_day.py N [YEAR]        (YEAR defaults to the current year)
  2026 papers keep the original names:  data/day-NN.js      -> public/papers/day-NN.html
  later years:                          data/YYYY-day-NN.js -> public/papers/YYYY-day-NN.html
                                        (progress saved under the key rsa-english-YYYY-dayN)
Aim for 20-40 papers per year, with topics and words updated each year.
Then run:  node scripts/check.js public/papers/<name>.html
"""
import sys, json, pathlib, datetime
root = pathlib.Path(__file__).resolve().parent.parent
FIRST_YEAR = 2026  # papers of the first year use the original names and keys

n = int(sys.argv[1])
year = int(sys.argv[2]) if len(sys.argv) > 2 else datetime.date.today().year
name = f"day-{n:02d}" if year == FIRST_YEAR else f"{year}-day-{n:02d}"

data = (root / f"data/{name}.js").read_text(encoding="utf-8")
head = (root / "template/head.html").read_text(encoding="utf-8").replace("{{N}}", str(n)).replace("{{YEAR}}", str(year))
if year != FIRST_YEAR:
    head = head.replace(f'const KEY = "rsa-english-day{n}"', f'const KEY = "rsa-english-{year}-day{n}"')
    head = head.replace(f"<title>Practice Paper {n} ", f"<title>Practice Paper {n} ({year}) ")
tail = (root / "template/tail.html").read_text(encoding="utf-8")
out = root / f"public/papers/{name}.html"
out.write_text(head + data + "\n" + tail, encoding="utf-8", newline="\n")
print("wrote", out.relative_to(root))

# list the paper under its year (the home page shows papers grouped by year)
lst_path = root / "data/papers.json"
lst = json.loads(lst_path.read_text(encoding="utf-8"))
group = next((g for g in lst["years"] if g["year"] == year), None)
if group is None:
    group = {"year": year, "papers": []}
    lst["years"].append(group)
if name not in group["papers"]:
    group["papers"].append(name)
    lst_path.write_text(json.dumps(lst, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(f"listed {name} under {year} in data/papers.json")
