"""Build lesson pages: lessons/<id>.html from data/lessons/<id>.js and the lesson template.

Usage:  python3 scripts/new_lesson.py b1-grammar-01
Every lesson that has a data file is rebuilt too, so "Next lesson" links stay current.
Then run:  node scripts/check_lesson.js lessons/b1-grammar-01.html
And:       python3 scripts/build_index.py
"""
import sys, json, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent

def course_list():
    """Flat ordered list of {id,title,level,track,n,built}; built = the lesson has a data file."""
    course = json.loads((root / "data/course.json").read_text(encoding="utf-8"))
    return [dict(id=x["id"], title=x["title"], level=lv["level"], track=x["track"], n=x["n"],
                 built=(root / f"data/lessons/{x['id']}.js").exists())
            for lv in course["levels"] for x in lv["lessons"]]

def build(lesson_id, course):
    entry = next((x for x in course if x["id"] == lesson_id), None)
    if entry is None:
        sys.exit(f"{lesson_id} is not in data/course.json")
    data = (root / f"data/lessons/{lesson_id}.js").read_text(encoding="utf-8")
    m = re.search(r'title:\s*"((?:[^"\\]|\\.)*)"', data) or re.search(r'"title":\s*"((?:[^"\\]|\\.)*)"', data)
    title = (m.group(1) if m else entry["title"]) + f" – {entry['level']} {entry['track']} – RSA English Practice"
    head = (root / "template/lesson-head.html").read_text(encoding="utf-8").replace("{{TITLE}}", title)
    lib = (root / "template/course-lib.js").read_text(encoding="utf-8")
    tail = (root / "template/lesson-tail.html").read_text(encoding="utf-8")
    js_course = json.dumps(course, ensure_ascii=False)
    out = root / f"lessons/{lesson_id}.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(head + data + f"\nconst COURSE = {js_course};\n" + lib + "\n" + tail, encoding="utf-8", newline="\n")
    print("wrote", out.relative_to(root))

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    want = sys.argv[1]
    course = course_list()
    if want not in {x["id"] for x in course}:
        sys.exit(f"{want} is not in data/course.json")
    if not (root / f"data/lessons/{want}.js").exists():
        sys.exit(f"missing data/lessons/{want}.js")
    for x in course:
        if x["built"]:
            build(x["id"], course)
