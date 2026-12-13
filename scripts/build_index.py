"""Regenerate index.html listing every paper in papers/. Run after adding a paper."""
import pathlib, re, html
root = pathlib.Path(__file__).resolve().parent.parent
cards = []
for f in sorted((root / "papers").glob("*.html")):
    s = f.read_text(encoding="utf-8")
    title = re.search(r"<title>(.*?)</title>", s).group(1).split(" – ")[0]
    key = re.search(r'const KEY = "([^"]+)"', s).group(1)
    level = "Real past paper" if "past-paper" in f.name else ("Hard" if "Hard" in title or "hard level" in s else "Real-exam level")
    num = re.search(r"day-(\d+)", f.name)
    label = f"Day {int(num.group(1))}" if num else "2016"
    cards.append((0 if not num else 1, int(num.group(1)) if num else 0, label, title, level, key, f.name))
cards.sort()
items = "\n".join(
    f'<a class="card" href="/papers/{fn}" data-key="{k}"><span class="d">{html.escape(lbl)}</span>'
    f'<span class="t">{html.escape(t)}</span><span class="l">{lv}</span><span class="s">Not taken yet</span></a>'
    for _, _, lbl, t, lv, k, fn in cards)
page = (root / "template/index.template.html").read_text(encoding="utf-8").replace("{{CARDS}}", items).replace("{{COUNT}}", str(len(cards)))
(root / "index.html").write_text(page, encoding="utf-8")
print("index.html:", len(cards), "papers")
