#!/usr/bin/env python3
"""What is left to do, what looks wrong, and what must not be shared.  Run from the project folder or from site/:
  python3 site/check.py                 short report, nearest generations first
  python3 site/check.py --branch 4      only the ancestors behind (and including) no. 4
  python3 site/check.py --all           everything, not only the first lines of each list
  python3 site/check.py --done          exit code 1 while the definition of done is not met
  python3 site/check.py --find 23       everything the files hold on no. 23, or on a name: --find "Berg"
It reads files only. The lists are cut short on purpose, so that a thread can run it often without filling its context."""
import argparse, json, re, sys, datetime, collections
from pathlib import Path
import load as L_
from words import maybe_living
root = Path(__file__).resolve().parent.parent; 
P = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
P.add_argument("--branch", type=int, default=1); P.add_argument("--find"); P.add_argument("--all", action="store_true"); P.add_argument("--done", action="store_true"); A = P.parse_args(); ALL, branch = A.all, A.branch
if branch < 1: P.error("--branch must be a number in the tree")
new = []; L_.warn = lambda *a: new.append(" ".join(map(str, a))); rows = L_.load(root / "data"); by = {p["n"]: p for p in rows}; NOW = datetime.date.today().year
def behind(n):
    while n > branch: n //= 2
    return n == branch
R = [p for p in rows if behind(p["n"])]; real = [p for p in R if not p.get("same")]; gen = lambda n: n.bit_length() - 1
year = lambda s: int(m[0]) if (m := re.search(r"(?<!\d)(?:1\d{3}|20\d\d)", str(s or ""))) else None
full = lambda s: bool(re.search(r"\d{4}-\d\d-\d\d", str(s or "")))
SEC = lambda t: {k.strip().lower(): v.strip() for k, v in re.findall(r"^## (.+?)\n(.*?)(?=^## |\Z)", t, re.M | re.S)}
path = {int(f.name[:5]): f for f in (root / "ancestors").glob("[0-9]*.md")}; page = {n: SEC(f.read_text("utf-8")) for n, f in path.items()}
story = lambda n: page.get(n, {}).get("story", "")
words = lambda t: len(t.split()) if not re.search(r"[\u3040-\u30ff\u4e00-\u9fff\u0e00-\u0e7f]", t) else len(re.sub(r"\s", "", t)) // 2  # scripts without spaces between words
sources = lambda p: max(len(p["src"]), len(re.findall(r"^(?:-|\d+\.) ", page.get(p["n"], {}).get("sources", ""), re.M)))

if A.find:
    q = A.find; hits = [by[int(q)]] if q.isdigit() and int(q) in by else [p for p in rows if not p.get("same") and q.lower() in p["name"].lower()]
    if hits and hits[0].get("same"): print(f"no. {q} is the same person as no. {hits[0]['same']}"); hits = [by[hits[0]["same"]]]
    if not hits: print("nobody found")
    for p in hits[:25]:
        n = p["n"]; print(f"{n} {p['name']} | born {p['b'] or '?'} {p['bp']} | died {p['d'] or '?'} {p['dp']} | {p['c']} | {sources(p)} sources, story {words(story(n))} words")
    if len(hits) == 1:
        rel = [f"{t} {k} {by[k]['cell'] if not by[k].get('same') else ''}" for t, k in (("child", n // 2), ("father", 2 * n), ("mother", 2 * n + 1), ("partner", n ^ 1)) if n > 1 and k in by]; print("  " + "; ".join(rel))
        if p["notes"]: print("  notes: " + p["notes"][:600])
        [print("  source: " + s["t"][:140] + (" " + s["u"] if s["u"] else "")) for s in p["src"][:12]]
        if n in path: print("  page: " + str(path[n].relative_to(root)))
        for f in sorted((root / "leads").glob("*.md")):
            for i, l in enumerate(f.read_text("utf-8").split("\n"), 1):
                if re.search(rf"(?<![\d-]){n}(?![\d-])", l.split("|")[0] if "|" in l and l[:1].isdigit() else l[:60]) or p["cell"].lower() in l.lower(): print(f"  leads/{f.name}:{i}: {l[:260]}")
    sys.exit()

listed = {int(k) for f in (root / "data").glob("children-*.json") for k in L_.read(f)}
pictured = {int(n) for f in (root / "media").glob("*/index.json") for m in L_.read(f) for n in (m["ahnentafel"] if isinstance(m.get("ahnentafel"), list) else [m.get("ahnentafel") or 0])}
ends = {}
for f in (root / "leads").glob("ends*.md"):
    for m in re.finditer(r"^[-* ]*(\d+)\s*\|\s*(\w+)\s*\|([^|\n]*)\|?(.*)$", f.read_text("utf-8"), re.M): ends[int(m[1])] = (m[2].lower(), m[3].strip(), m[4].strip())
accepted = collections.defaultdict(list)  # leads/accepted.md: "4 | picture | the family has none, two newspaper archives searched"
if (root / "leads/accepted.md").exists():
    for m in re.finditer(r"^[-* ]*(\d+)\s*\|\s*([^|\n]+)\|\s*\S", (root / "leads/accepted.md").read_text("utf-8"), re.M): accepted[int(m[1])].append(m[2].strip())
left = 0
def show(t, l, n=12, count=True):
    global left
    if not l: return
    if count: left += len(l)
    print(f"\n{t} ({len(l)})"); [print("  " + x) for x in (l if ALL else l[:n])]
    if len(l) > n and not ALL: print(f"  ... and {len(l) - n} more")
who = lambda p: f"{p['n']} {p['cell']}" + (f" (c. {year(p['b'])})" if year(p["b"]) else "")

print(f"{len(real)} people" + (f" behind no. {branch}" if branch > 1 else "") + ". Per generation: found/possible, with a source, with a story")
G0 = gen(branch)
for g in range(G0, max([gen(p["n"]) for p in R] or [G0]) + 1):
    N = [p for p in R if gen(p["n"]) == g]; E = [p for p in N if not p.get("same")]
    print(f"  gen {g:2}: {len(N)}/{2 ** (g - G0)}   source {sum(sources(p) > 0 for p in E)}   story {sum(words(story(p['n'])) > 40 for p in E)}   confirmed {sum(p['c'] == 'confirmed' for p in E)}")

# --- 1. the near family, who people know and ask about: grandparents to great-great-grandparents
near = []
for p in sorted(real, key=lambda p: p["n"]):
    n, g = p["n"], gen(p["n"])
    if not 2 <= g <= 4: continue
    w = words(story(n)); m = []
    if not full(p["b"]): m.append("full birth date")
    if not p["bp"]: m.append("birth place")
    if not p["d"] and (year(p["b"]) or 0) < NOW - 100: m.append("death")
    elif p["d"] and not full(p["d"]): m.append("full death date")
    if sources(p) < (5 if g <= 3 else 3): m.append(f"sources ({sources(p)})")
    if w < {2: 400, 3: 250, 4: 100}[g]: m.append(f"story ({w} words)")
    if n not in listed and n & ~1 not in listed: m.append("list of children")
    if g <= 3 and n not in pictured: m.append("picture")
    m = [x for x in m if not any(x.startswith(y) for y in accepted[n])]
    if m: near.append(f"{who(p)}: {', '.join(m)}")
show("Near family, still missing", near)

# --- 2. where the lines stop, and whether anybody has really tried
none, open_, far = [], [], 0
for p in sorted(real, key=lambda p: p["n"]):
    n = p["n"]; gaps = [x for x in (2 * n, 2 * n + 1) if x not in by]
    if not gaps or n == 1: continue
    q = "both parents" if len(gaps) == 2 else "mother" if gaps[0] % 2 else "father"
    if n not in ends and gen(n) > 7: far += 1  # so far back a log for each would cost more than it gives
    elif n not in ends: none.append(f"{who(p)}: {q} missing, nothing written in leads/ends*.md")
    elif not ends[n][0].startswith("clos"): open_.append(f"{who(p)}: {q}. Next: {ends[n][2][:110] or '(no next step written)'}")
    elif len([x for x in re.split(r"[;,]", ends[n][1]) if x.strip()]) < 4: none.append(f"{who(p)}: closed after fewer than four kinds of sources")
show("Line ends nobody has logged a search for", none); show("Open line ends", open_, 12, False)
if far: print(f"\n{far} more lines stop further back than generation 7. No log is needed there: try the most promising ones when the rest is done.")

# --- 3. things that cannot be right, or are often a namesake
odd = [x for x in new if "no. 1 " not in x and "no source" not in x]
for p in real:
    n, b, d = p["n"], year(p["b"]), year(p["d"])
    if b and d and (d < b or d - b > 104): odd.append(f"{who(p)}: born {b}, died {d}")
    for x in (2 * n, 2 * n + 1):
        f = by.get(x); f = by.get(f["same"]) if f and f.get("same") else f
        if not f or not b: continue
        fb, fd = year(f["b"]), year(f["d"]); mother = x % 2
        if fb and not 15 <= b - fb <= (50 if mother else 75): odd.append(f"{who(f)}: {b - fb} years old when no. {n} was born")
        if fd and fd < b - (0 if mother else 1): odd.append(f"{who(f)}: died {fd}, before no. {n} was born in {b}")
    if p["c"] == "confirmed" and n > 3 and sources(p) < 1: odd.append(f"{who(p)}: marked confirmed, but has no source")
like = collections.defaultdict(list); [like[(p["cell"].lower(), p["b"])].append(p["n"]) for p in real if full(p["b"])]
odd += [f"{k[0]}, {k[1]}: numbers {v} look like one person (use same_person_as)" for k, v in like.items() if len(v) > 1]
show("Check these", odd, 15)
show("No source at all", [who(p) for p in real if p["n"] > 3 and not sources(p)])

# --- 4. text that belongs in leads/, not on a page the family reads. Add the same phrases in the language of the site to content/work-words.txt, one per line
phrases = ["we have not found", "could not be found", "needs to be checked", "not confirmed by us", "unfortunately", "requires access", "no hits", "our search", "OCR", "Claude", "AI"]
f = root / "site/content/work-words.txt"; phrases += [re.escape(x.strip()) for x in f.read_text("utf-8").split("\n") if x.strip()] if f.exists() else []
stray = []
for n in sorted(page):
    if not behind(n): continue
    t = story(n) + "\n" + page[n].get("records", "")
    for m in re.finditer(r"[^.\n]*(?<!\w)(" + "|".join(phrases) + r")(?!\w)[^.\n]*", t): stray.append(f"{n}: …{m[0].strip()[:120]}")
    if "—" in t: stray.append(f"{n}: long dash in the text")
show("Work notes on a page the family reads", stray)

# --- 5. living people
dead = lambda p: p["d"] or p["raw"].get("living") is False
live = [who(p) for p in real if maybe_living(p["b"], dead(p), NOW, gen(p["n"]) < 4)]
live += [f"{c['name']} ({c.get('years') or 'no year'}), child of no. {k}" for f in (root / "data").glob("children-*.json") for k, l in L_.read(f).items() if behind(int(k)) for c in l if "name" in c and len(re.findall(r"\d{4}", c.get("years", ""))) < 2 and maybe_living(c.get("years"), "", NOW, gen(int(k)) < 4)]
show("Perhaps living: ask before sharing. The site shows only the year", live, 12, False)
print(f"\n{left} things left." if left else "\nNothing left on the list.")
if A.done and left: sys.exit(1)
