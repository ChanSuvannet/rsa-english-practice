"""Regenerate index.html: the course (from data/course.json) and every paper in papers/.
Run after adding a paper or a lesson:  python3 scripts/build_index.py
"""
import pathlib, re, html, json, sys
root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "scripts"))
from new_lesson import course_list

esc = html.escape

# ---- papers (unchanged keys: rsa-english-dayN, rsa-english-pastpaper-2016) ----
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
card_html = "\n".join(
    f'<a class="card{" real" if lv == "Real past paper" else ""}" href="/papers/{fn}" data-key="{k}"><span class="d">{esc(lbl)}</span>'
    f'<span class="t">{esc(t)}</span><span class="l">{lv}</span><span class="s">Not taken yet</span></a>'
    for _, _, lbl, t, lv, k, fn in cards)

# ---- course ----
course = course_list()
meta = json.loads((root / "data/course.json").read_text(encoding="utf-8"))
names = {lv["level"]: lv["name"] for lv in meta["levels"]}

def lesson_row(x):
    inner = f'<span class="no">{x["n"]}</span><span class="tt">{esc(x["title"])}</span>'
    if x["built"]:
        return f'<a class="ls" href="/lessons/{x["id"]}" data-id="{x["id"]}">{inner}<span class="st"></span></a>'
    return f'<div class="ls soon" data-soon="{x["id"]}">{inner}<span class="st">Coming soon</span></div>'

levels = []
for lv in names:
    items = [x for x in course if x["level"] == lv]
    cols = "".join(
        f'<div><h3>{tr}</h3>' + "".join(lesson_row(x) for x in items if x["track"] == tr) + "</div>"
        for tr in ("Grammar", "Vocabulary", "Reading"))
    ready = sum(x["built"] for x in items)
    sub = f"{len(items)} lessons" + (f" · {ready} ready" if ready < len(items) else "")
    levels.append(
        f'<details class="level" id="{lv.lower()}"><summary><span class="badge">{lv}</span>'
        f'<span class="lv-main"><span class="lv-name">{esc(names[lv])}</span> <span class="lv-sub">· {sub}</span>'
        f'<span class="bar"><i></i></span></span><span class="lv-count">0 / {len(items)}</span>'
        f'<span class="chev" aria-hidden="true">▾</span></summary><div class="tracks">{cols}</div></details>')

lib = (root / "template/course-lib.js").read_text(encoding="utf-8")
course_js = f"const COURSE = {json.dumps(course, ensure_ascii=False)};\n" + lib
first = next((x for x in course if x["built"]), course[0])
page = (root / "template/index.template.html").read_text(encoding="utf-8")
for k, v in {"{{CARDS}}": card_html, "{{LEVELS}}": "\n".join(levels), "{{COURSE_JS}}": course_js,
             "{{TOTAL}}": str(len(course)), "{{PAPERS}}": str(len(cards)),
             "{{FIRST_ID}}": first["id"], "{{FIRST_TITLE}}": esc(first["title"])}.items():
    page = page.replace(k, v)
(root / "index.html").write_text(page, encoding="utf-8", newline="\n")
print("index.html:", len(cards), "papers,", sum(x["built"] for x in course), "of", len(course), "lessons ready")
