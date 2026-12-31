#!/usr/bin/env python3
"""Sets up the folder for a new family tree. Never overwrites a file that is there already, so it is safe to run again.
  python3 new_tree.py <folder> --person "Full Name" [--father "Full Name"] [--mother "Full Name"] [--language en] [--family-name-first] [--title "Family tree"] [--short Name] [--contact Name] [--source "who told us, month year"]
Copies the site template, the check script and the guides, and writes the first data files. Leave out a parent nobody knows: it is shown as a gap. Unknown maiden name: write the name you have."""
import argparse, json, shutil
from pathlib import Path
A = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); A.add_argument("folder"); A.add_argument("--person", required=True); A.add_argument("--father", default=""); A.add_argument("--mother", default="")
A.add_argument("--family-name-first", action="store_true")
A.add_argument("--language", default="en"); A.add_argument("--title"); A.add_argument("--short"); A.add_argument("--contact"); A.add_argument("--source", default="Told by the family"); a = A.parse_args()
if not a.person.strip(): A.error("--person needs a name")
skill = Path(__file__).resolve().parent.parent; out = Path(a.folder).expanduser().resolve(); made = []
def write(f, t):
    f = out / f; f.parent.mkdir(parents=True, exist_ok=True)
    if f.exists(): return
    f.write_text(t if isinstance(t, str) else json.dumps(t, ensure_ascii=False, indent=1), "utf-8"); made.append(str(f.relative_to(out)))
for d in ("data/sailors", "ancestors", "places", "media", "leads", "site/content"): (out / d).mkdir(parents=True, exist_ok=True)
T = skill / "assets/template/site"
for q in sorted(T.rglob("*")):
    if q.is_file() and "__pycache__" not in q.parts:
        z = out / "site" / q.relative_to(T); z.parent.mkdir(parents=True, exist_ok=True)
        if not z.exists(): shutil.copy(q, z)
for q in (skill / "references").glob("*.md"):  # so that a thread without the skill can still read them
    z = out / "guides" / q.name; z.parent.mkdir(exist_ok=True); z.exists() or shutil.copy(q, z)
first = lambda n: n.split()[-1 if a.family_name_first else 0]; short = a.short or first(a.person); keys = []
def key(n):
    k = n.lower(); k = k + str(len(keys) + 1) if k in keys else k; keys.append(k); return k
lf = T / f"language/{a.language}.json"; L = json.loads((lf if lf.exists() else T / "language/en.json").read_text("utf-8")); lang = L["text"]
parents = [(n, k, x) for n, k, x in ((2, "father", a.father.strip()), (3, "mother", a.mother.strip())) if x]; call = {k: first(x) for _, k, x in parents}; call = {k: call.get(k, lang[k + "_word"]) for k in ("father", "mother")}
write("data/people-root.json", [{"ahnentafel": n, "name": x, "birth_date": "", "birth_place": "", "confidence": "confirmed", "sources": [a.source]} for n, x in [(1, a.person)] + [(n, x) for n, _, x in parents]])
write("site/content/family.json", {"title": a.title or lang.get("family_tree", "Family tree"), "language": a.language, "default": short.lower(), "contact": a.contact or short,
    "people": [{"k": key(s), "n": n, "name": s, "full": f} for n, s, f in [(1, short, a.person)] + [(n, first(x), x) for n, _, x in parents]],
    "parents": call, "sides": call, **({"family_name_first": True} if a.family_name_first else {}), "areas": [], "regions": [], "books": {}, "questions": []})
write("site/content/map.json", {})
write("answers.md", "# Answers from the family\n\nIn their own words, with who answered and when. \"I don't know\" is written down too: it is a gap to search in.\nThe questions are in guides/opening-questions.md.\n")
write("START.md", f"""# Start here

The family tree of {a.person}. Read this page, then only the files your job needs. Do not read old threads or whole data files.

Numbers: {a.person} is 1, the father {a.father or "(unknown)"} 2, the mother {a.mother or "(unknown)"} 3. The father of n is 2n and the mother 2n+1.
Look up a person: `python3 site/check.py --find 23` or `--find "name"`. What is left: `python3 site/check.py --branch 4`.

| Your job | Read |
|---|---|
| Research a branch | `guides/method.md`, `guides/sources.md`, the country guide, the lines on your branch in `leads/` |
| Write files | `guides/data-format.md`, `guides/writing.md` |
| Draw, build or publish | `guides/design.md`, `guides/publishing.md` |

One job per thread. Save finds in the files as you go. Before you stop: strike the lead, or write what was tried and the next step. Research threads do not publish.

## Decisions the family has made

## Jobs
Only the main thread writes here.

| Job | State (ready, working, done, waiting) | Thread | Latest find, or what it waits for |
|---|---|---|---|
""")
write("leads/ends.md", "# Where the lines stop\n\nOne line per end, read by check.py: `number | open or closed | sources searched (with years and hits) | next step, or why it is closed`.\nEach branch writes its own file, for example leads/ends-father.md.\n")
write("leads/reading-list.md", "# Reading list for archives that need a login, a visit or a request\n\nMost important first. Ready before access opens, since it may last only a few hours.\n`priority | person | title, date or page | link or id | what we look for | read: what it said`\n")
write("leads/waiting.md", "# Waiting for someone or something\n\nThings that cannot be solved online: letters to archives, books on paper, questions to relatives. `what | who can answer | why it is worth it | sent/answer`\n")
write("leads/accepted.md", "# Gaps we accept\n\nWhen something about the near family truly cannot be found: `number | the word from check.py (picture, death, sources ...) | where we searched`. check.py then stops asking.\n")
write("leads/clues.md", "# Clues and doubts\n\nEverything not sure enough for the pages: possible namesakes, sources that disagree, things someone remembers but no source says.\n")
print(f"{out}: {len(made)} new files" + (": " + ", ".join(made) if made else " (everything was there already)"))
if not lf.exists(): print(f"There is no site/language/{a.language}.json yet. Copy en.json to that name and translate it (guides/language.md).")
