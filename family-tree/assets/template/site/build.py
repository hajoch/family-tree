#!/usr/bin/env python3
"""Rebuilds the family site into dist/.
  python3 build.py              build
  python3 build.py share        build into dist-share/, without pictures marked private_only or "sharing": "ask"
  python3 build.py --changed    which files in dist/ are new, changed or gone since the last publish
  python3 build.py --published  remember dist/ as published
Reads ../data, ../ancestors, ../places, ../media/*/index.json and content/. Every file with a * in its name may be
split in several (cards-father.md, cards-mother.md ...), so threads never write to the same file. Formats: data-format.md in the skill.
Read the WARNING lines: each one is something a reader would see as missing."""
import datetime, hashlib, html, json, re, shutil, sys
from pathlib import Path
from PIL import Image, ImageOps
from searoutes import route
import load as L_
from load import load, source
import words
from words import canon, edges, maybe_living, prose, slug, year_only
here = Path(__file__).resolve().parent; root = here.parent; inn = here / "content"; SHARE = "share" in sys.argv[1:]
dist = here / ("dist-share" if SHARE else "dist")
if bad := set(sys.argv[1:]) - {"share", "--changed", "--published"}: sys.exit(__doc__ if bad & {"-h", "--help"} else f"unknown: {' '.join(bad)}\n{__doc__}")
if {"--changed", "--published"} & set(sys.argv[1:]):
    now = {str(f.relative_to(dist)): hashlib.md5(f.read_bytes()).hexdigest() for f in sorted(dist.rglob("*")) if f.is_file()}; log = here / f"published-{dist.name}.json"
    if "--published" in sys.argv: log.write_text(json.dumps(now, indent=0)); sys.exit(f"{len(now)} files remembered as published")
    old = json.loads(log.read_text()) if log.exists() else {}
    print("send:", *[k for k in now if old.get(k) != now[k]], sep="\n  "); print("remove:", *[k for k in old if k not in now], sep="\n  "); sys.exit()
WARN = []
def warn(*a): WARN.append(" ".join(map(str, a))); print("WARNING:", *a)
L_.warn = warn
E = lambda s: html.escape(str(s), quote=True)
txt = lambda pat, base=inn: "\n".join(f.read_text("utf-8") for f in sorted(base.glob(pat)))
def js(pat):  # lists are joined, objects are merged
    out = None
    for f in sorted(inn.glob(pat)):
        try: d = json.loads(f.read_text("utf-8"))
        except ValueError as e: warn(f"{f.name}: not valid JSON, left out ({e})"); continue
        if out is None: out = d
        elif isinstance(d, list): out = out + d
        else:
            for k, v in d.items(): out[k] = {**out[k], **v} if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out

FAM = L_.read(inn / "family.json")
for k in ("title", "language", "people", "default", "parents", "sides", "contact"):
    if not FAM.get(k): sys.exit(f"content/family.json: '{k}' is missing")
if FAM["default"] not in [p["k"] for p in FAM["people"]]: sys.exit("family.json: 'default' must be the k of one of 'people'")
lf = here / f"language/{FAM['language']}.json"
if not lf.exists(): sys.exit(f"language/{FAM['language']}.json is missing. Copy language/en.json and translate it: see guides/language.md")
LANG = json.loads(lf.read_text("utf-8")); words.use(LANG); TEXT = json.loads((here / "language/en.json").read_text("utf-8"))["text"]
for k in sorted(TEXT.keys() - LANG["text"].keys()): warn(f"language/{lf.name}: '{k}' is not translated, English is used")
TEXT |= LANG["text"]
def fill(t):  # {{s:key}} becomes a JavaScript string, {{t:key}} goes in as it is
    for _ in range(2):  # a text may itself use a word from the list
        t = re.sub(r"\{\{([st]):(\w+)\}\}", lambda m: json.dumps(TEXT[m[2]], ensure_ascii=False) if m[1] == "s" else TEXT[m[2]], t)
    return t
SRC = E(TEXT['source']); BOK = FAM.get("books") or {}
def book(x):
    """V3:512 -> title, page and link, for the books listed under "books" in family.json."""
    m = re.match(r"^(\w+):(\d+)(-\d+)?$", str(x).strip())
    if not m or m[1] not in BOK: q = source(x); return q | {"t": prose(q["t"])}
    b = BOK[m[1]]; return {"t": f"{b['t']}, {TEXT['p_']} {m[2]}{m[3] or ''}", "u": (b.get("url") or "").replace("{page}", str(int(m[2]) + b.get("offset", 0)))}

def inline(s):
    s = E(s)
    s = re.sub(r"\[([^\]]+)\]\((?:\.\./ancestors/)?(\d{5})-[^)]*\.md\)", lambda m: f'<a href="#p-{int(m[2])}">{m[1]}</a>', s)
    s = re.sub(r"\[([^\]]+)\]\((https://[^)\s]+)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r'(?<!["=>])https://[^\s<)]+[^\s<).,;]', lambda m: f'<a href="{m[0]}">{re.sub(r"^https://(www.)?", "", m[0]).split("/")[0]}</a>', s)
    s = re.sub(r"(?<!\w)\[(\d{1,2}(?:\s*,\s*\d{1,2})*)\]", lambda m: "".join(f'<button class="ref" data-r="{x.strip()}" aria-label="{SRC} {x.strip()}">{x.strip()}</button>' for x in m[1].split(",")), s)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)

PHOTO = re.compile(r"^\[\[(?:photo|picture):\s*([^\]]+?)\s*\]\]$")
VISUAL = re.compile(r"^\[\[(drawing|map|figure):\s*([\w-]+)\s*(?:\|\s*(.*?))?\s*\]\]$"); KINDS = {"drawing": "draw", "map": "map", "figure": "fig"}
def md(t):
    out = []; put = lambda x: inline(prose(x))
    for blk in re.split(r"\n\s*\n", t.strip()):
        L = blk.strip().split("\n")
        while L and L[0]:
            x = L[0].strip()
            if m := PHOTO.match(x): out.append(f'<div data-photo="{E(Path(m[1]).name)}"></div>'); L = L[1:]
            elif m := VISUAL.match(x): out.append(f'<div data-vis="{KINDS[m[1]]}:{m[2]}" data-cap="{E(m[3] or "")}"></div>'); L = L[1:]
            elif m := re.match(r"#{2,3} (.+)", x): out.append(f"<h3>{put(m[1])}</h3>"); L = L[1:]
            else: break
        if not L or not L[0]: continue
        i = next((i for i, x in enumerate(L) if x.startswith("- ")), None)
        if i: out.append(f"<p>{put(' '.join(L[:i]))}</p>"); L = L[i:]
        if L[0].startswith("- "): out.append("<ul>" + "".join(f"<li>{put(x)}</li>" for x in re.split(r"\n?^- ", "\n".join(L), flags=re.M) if x.strip()) + "</ul>")
        elif L[0].startswith("> "): out.append("<blockquote>" + put(" ".join(x.lstrip("> ") for x in L)) + "</blockquote>")
        elif L[0].startswith("|"):
            r = [[c.strip() for c in x.strip().strip("|").split("|")] for x in L if not re.match(r"^\|[-| :]+\|$", x)]
            out.append('<div class="scroll"><table class="stack"><thead><tr>' + "".join(f"<th>{put(c)}</th>" for c in r[0]) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f'<td data-l="{E(r[0][i] if i < len(r[0]) else "")}">{put(c)}</td>' for i, c in enumerate(x)) + "</tr>" for x in r[1:]) + "</tbody></table></div>")
        else: out.append(f"<p>{put(' '.join(L))}</p>")
    return "".join(out)
plain = lambda h: re.sub(r"\s+", " ", html.unescape(re.sub("<[^>]+>", "", re.sub("<button.*?</button>", "", h or "")))).strip()
def refs_ok(where, story, n):
    for r in re.findall(r'data-r="(\d+)"', story):
        if int(r) > n: warn(f"{where}: reference [{r}] has no source")
    for f in re.findall(r'data-photo="([^"]+)"', story):
        if not any(E(m["o"]) == f and m.get("f") for m in media): warn(f"{where}: picture {f} is not in a media index")
    for t, k in re.findall(r'data-vis="(\w+):([\w-]+)"', story):
        ok = {"draw": k in DRAWN, "map": k in FIG.get("maps", {}), "fig": k in FIG.get("figures", {}) or k in ("player", "war")}[t]
        if not ok: warn(f"{where}: no such drawing, map or figure: {t}:{k}")

rows = load(root / "data"); [L_.read(f) for f in (root / "data").glob("children-*.json")]; by = {p["n"]: p for p in rows}; raw = {p["n"]: p.pop("raw", {}) for p in rows}
if 1 not in by: sys.exit("no person number 1 in data/people-*.json")
shutil.rmtree(dist, ignore_errors=True); (dist / "media").mkdir(parents=True)  # only now, when the data can be read
NOW = datetime.date.today().year; HIDE = SHARE or not FAM.get("living_dates"); USED = {}
def unique(name, key):  # two pictures never get the same file name
    stem, i = name, 2
    while USED.setdefault(name, key) != key: name = f"{stem}-{i}"; i += 1
    return name
files = {int(f.name[:5]): f for f in (root / "ancestors").glob("[0-9]*.md")}
DRAWN = {f.stem: f.name for f in sorted((here / "drawings").glob("*")) if f.suffix in (".svg", ".webp", ".png", ".jpg")}
FIG = js("figures*.json") or {}; same = lambda n: by[n].get("same") or n

# ---------- pictures
def when(m, name):
    d = str(m.get("date") or ""); y = re.search(r"\b(1[5-9]\d\d|20\d\d)", d)
    if y:
        loose = re.search(r"\bca?\b|circa|about|around|before|after|between|probably|\?|\ds\b", d) or re.search(r"\d{4}\s*[-–]\s*\d{4}", d)
        return int(y[1]), (LANG["about"] + " " if loose else "") + y[1]
    ys = set(re.findall(r"(?<!\d)(1[6-9]\d\d|20[0-2]\d)(?!\d)", name))
    return (int(min(ys)), min(ys)) if len(ys) == 1 else (0, "")
media = []
for ix in sorted((root / "media").glob("*/index.json")):
    try: d = json.loads(ix.read_text("utf-8"))
    except ValueError as e: warn(f"{ix.parent.name}/index.json: not valid JSON, all its pictures are missing ({e})"); continue
    for m in d if isinstance(d, list) else d.get("items") or []:
        if SHARE and (m.get("private_only") or str(m.get("sharing", "")).startswith("ask")): continue
        nums = m.get("ahnentafel") or []; nums = [int(x) for x in (nums if isinstance(nums, list) else [nums])]
        for n in nums:
            if n not in by: warn(f"{ix.parent.name}: picture {m.get('file')} names no. {n}, who is not in the tree")
        src = str(m.get("source") or ""); link = re.search(r"https://\S+", src + " " + str(m.get("link") or "")); sh = m.get("shows")
        if not m.get("rights"): warn(f"{ix.parent.name}: picture {m.get('file')} has no rights note")
        item = {"o": Path(str(m.get("file") or "")).name, "p": sorted({same(n) for n in nums if n in by}), "t": prose(m.get("caption")), "r": str(m.get("rights") or ""), "by": str(m.get("creator") or ""), "me": int(sh in ("person", "portrait")), "av": int(sh == "portrait" and m.get("face", True) and len(nums) == 1), "doc": int(sh in ("document", "book")), "u": link[0].rstrip(").,;") if link else "", "s": re.sub(r"[\s,.;(]*https://\S+", "", src).strip()}
        f = ix.parent / str(m.get("file") or "")
        if m.get("file") and f.is_file():
            try:
                im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
                if item["av"] and m.get("crop"): x, y, r = m["crop"]; x, y, r = x * im.width, y * im.height, r * im.width; im = im.crop([int(v) for v in (x - r, y - r, x + r, y + r)])
                im.thumbnail((2400, 2400) if item["doc"] else (1500, 1500))
                name = unique(f"{slug(ix.parent.name)}-{slug(f.stem)}{'-hel' if m.get('whole') else ''}", f) + ".jpg"
                im.save(dist / "media" / name, quality=84); item |= {"f": name, "w": im.width, "h": im.height}
            except OSError: warn("not a picture, listed as a link:", f)
        elif m.get("file"): warn("missing picture file", ix.parent.name, m["file"])
        y, yt = when(m, item["o"]); item |= {"y": y, "yt": yt, "k": "dok" if item["doc"] else {"portrait": "folk", "person": "folk", "family": "folk", "ship": "ship"}.get(sh, "sted")}
        media.append(item)

# ---------- people
SEC = lambda t: {k.strip().lower(): v.strip() for k, v in re.findall(r"^## (.+?)\n(.*?)(?=^## |\Z)", t, re.M | re.S)}
for p in rows:
    if p.get("same"): continue
    n = p["n"]; notes = p.pop("notes", "")
    p["b"], p["d"] = canon(p["b"], f"no. {n}"), canon(p["d"], f"no. {n}"); hl, ev = [], []
    if HIDE and raw[n].get("living") is not False and maybe_living(p["b"], p["d"], NOW): p["b"] = year_only(p["b"])  # living people: the year at most
    for x in filter(None, (prose(x.strip().rstrip(".")) for x in notes.split(";"))):
        x = x[:1].upper() + x[1:]; y = re.match(r"(1[5-9]\d\d|20[0-2]\d):\s*(.+)", x)
        if y: ev.append([int(y[1]), y[2][:1].upper() + y[2][1:]])
        else: hl.append(x)
    p["hl"] = [inline(x) for x in hl]; p["ev"] = [[y, inline(x)] for y, x in sorted(ev, key=lambda e: e[0])]
    p["pic"] = [inline(x) for x in raw[n].get("picture_in_book") or []]
    if n in files:
        s = SEC(files[n].read_text("utf-8")); get = lambda *k: next((s[x] for x in k if x in s), "")
        refs = re.findall(r"^(?:-|\d+\.) (.+)$", get("sources"), re.M)
        if refs: p["src"] = [book(x) for x in refs]
        if h := get("story"): p["story"] = md(h); refs_ok(f"no. {n}", p["story"], len(p["src"]))
        if r := get("records"): p["rec"] = md(r); refs_ok(f"no. {n}", p["rec"], len(p["src"]))
    p["src"] = [x | {"t": prose(x["t"])} for x in p["src"]]
    if n > 1 and not p["src"]: warn(f"no. {n} {p['name']}: no source")
for n in files:
    if n not in by: warn(f"{files[n].name}: no such number in data/people-*.json")
    elif by[n].get("same"): warn(f"{files[n].name}: this number is a repeat, the text belongs in the file for no. {by[n]['same']}")

# ---------- drawings and pictures placed after a paragraph, by its words: content/visuals-*.md
for n, block in re.findall(r"^## (\d+)\n(.*?)(?=^## \d+\n|\Z)", txt("visuals*.md") + "\n", re.M | re.S):
    n = same(int(n)) if int(n) in by else int(n)
    if n not in by or not by[n].get("story"): warn("visual for a person without a story", n); continue
    parts = re.split(r"(?<=</p>)", by[n]["story"])
    for l in filter(lambda l: l.count("|") >= 1, block.split("\n")):
        words, what, *cap = [x.strip() for x in l.split("|")]; t, _, k = what.partition(":"); t = KINDS.get(t, t)
        tag = f'<div data-photo="{E(k)}"></div>' if t in ("photo", "picture") else f'<div data-vis="{E(t)}:{E(k)}" data-cap="{E(cap[0] if cap else "")}"></div>'
        i = next((i for i, x in enumerate(parts) if words.lower() in plain(x).lower()), None)
        if i is None: warn(f"no. {n}: words not found for {what}: {words}"); i = len(parts) - 1
        refs_ok(f"visuals, no. {n}", tag, 99); parts[i] += tag
    by[n]["story"] = "".join(parts)

# ---------- story cards: content/cards-*.md
keys = []; stems = lambda s: {w[:6] for w in re.findall(r"\w{5,}|\d{4}", s.lower())}
for m in re.finditer(r"^## (.+)\n(.+)\n((?:(?!## ).+\n?)+)", txt("cards*.md"), re.M):
    c = [x.strip() for x in m[2].split("|")]
    if len(c) < 4: warn(f"story card '{m[1]}': line 2 must be people | picture | kind | source"); continue
    who, art, kind, src = c[:4]; words = c[4] if len(c) > 4 else ""; nums = [int(x) for x in re.findall(r"\d+", who)]
    for n in nums:
        if n not in by: warn(f"story card '{m[1]}': no person {n}")
    nums = [same(n) for n in nums if n in by]
    if not nums: continue
    pic = next((x["f"] for x in media if art.split(":", 1)[-1] == x["o"] and x.get("f")), "") if art.startswith(("photo:", "picture:")) else ""
    if ":" in art and not pic: warn(f"story card '{m[1]}': picture missing", art)
    if ":" in art or art == "-": art = ""
    elif art not in DRAWN: warn(f"story card '{m[1]}': no drawing called", art, "yet"); art = ""
    # the card opens at the paragraph where the story is told: its first words are column 5; without them, the paragraph most like the card
    ps = [plain(x) for x in re.findall(r"<p>.*?</p>", by[nums[0]].get("story") or "", re.S)]; x = prose(" ".join(m[3].split()))
    i = next((i for i, q in enumerate(ps) if words and words.lower() in q.lower()), None)
    if i is None:
        i = max(range(len(ps)), key=lambda i: len(stems(ps[i]) & stems(m[1] + " " + x)), default=0)
        if words: warn(f"story card '{m[1]}': the words '{words}' are not on the page of no. {nums[0]}, using paragraph {i + 1}")
    if not ps: warn(f"story card '{m[1]}': no. {nums[0]} has no story to open")
    keys.append({"f": pic, "t": m[1].strip(), "p": nums, "a": art, "k": kind, "s": src, "x": x, "at": [nums[0], i], "id": slug(m[1]) or f"story-{len(keys) + 1}"})
order = {t: i for i, t in enumerate(FAM.get("card_order") or [])}; keys.sort(key=lambda k: order.get(k["t"], 999))

# ---------- sailors: data/sailors/<number>.json
sail = {}
def yr(s):
    m = re.match(r"(\d{4})(?:-(\d\d))?(?:-(\d\d))?", str(s or "")); return round(int(m[1]) + (int(m[2] or 1) - 1 + int(m[3] or 1) / 31) / 12, 3) if m else None
for f in sorted((root / "data/sailors").glob("*.json")):
    d = json.loads(f.read_text("utf-8")); P = {k: tuple(v) for k, v in d.get("ports", {}).items()}; at = lambda p: p if p in P else ""
    for s in d.get("ships", []):
        for p in (s.get("from"), s.get("to")):
            if p and p not in P: warn(f"sailors/{f.name}: no position for port {p}")
    ships = [{"s": s["ship"], "r": s.get("role", ""), "a": yr(s.get("on")), "ap": at(s.get("from")), "at": ", ".join(filter(None, [prose(s.get("on")), s.get("from")])) or "?", "b": yr(s.get("off")), "bp": at(s.get("to")), "bt": ", ".join(filter(None, [prose(s.get("off")), s.get("to")])) or "?"} for s in d.get("ships", [])]
    for s in ships:
        if s["ap"] and s["bp"] and s["ap"] != s["bp"]: s["route"] = route(P[s["ap"]], P[s["bp"]])
    war = [{"s": w["ship"], "r": "", "a": w["from"], "b": w["to"], "d": w.get("departed", ""), "e": w.get("arrived", ""), "c": w.get("convoy", ""), "note": w.get("note", ""), "route": sum((route(tuple(a), tuple(b))[i > 0:] for i, (a, b) in enumerate(zip(q, q[1:]))), []) if len(q := [P[w["from"]], *w.get("via", []), P[w["to"]]]) > 1 else []} for w in d.get("war", []) if w["from"] in P and w["to"] in P]
    sail[int(f.stem)] = {"ships": ships, "war": war, "ports": P, "kilde": d.get("source", "")}
(dist / "voyages.json").write_text(json.dumps({"folk": sail}, ensure_ascii=False), "utf-8")

# ---------- farms, shops, homes: ../places/*.md
year = lambda x: int(m[0]) if (m := re.search(r"\d{4}", x or "")) else None
spots = []
for f in sorted((root / "places").glob("*.md")):
    t = f.read_text("utf-8"); head = re.split(r"^## ", t, flags=re.M)[0]; part = SEC(t)
    g = {k.lower(): v for k, v in re.findall(r"^- (\w+): *(.*)$", head, re.M)}; rows_ = lambda k: [[c.strip() for c in x[2:].split("|")] for x in part.get(k, "").split("\n") if x.startswith("- ")]
    pos, _, sure = g.get("pos", "").partition("|"); ll = [float(x) for x in re.findall(r"-?\d+\.?\d*", pos)]
    if len(ll) != 2: warn(f"{f.name}: no position, left off the map")
    if g.get("side") not in ("father", "mother"): warn(f"{f.name}: side must be father or mother")
    src = [book(x[2:]) for x in part.get("sources", "").split("\n") if x.startswith("- ")]; story = md(part.get("story", ""))
    ids = [int(x) for x in re.findall(r"\d+", g.get("people", ""))]; refs_ok(f.name, story, len(src)); folk = []
    for n in ids:
        if n not in by: warn(f"{f.name}: person {n} is not in the tree")
    for r in rows_("people"):
        y = re.findall(r"\d{4}", r[0]); n = int(r[1]) if len(r) > 1 and r[1].isdigit() else None
        if not y or len(r) < 2: warn(f"{f.name}: people line needs year | person | text: {r}"); continue
        folk.append({"a": int(y[0]), "b": int(y[-1]) if len(y) > 1 else None, "y": r[0], "n": same(n) if n in by else None, "w": "" if n else r[1], "t": inline(" | ".join(r[2:]))})
    if not re.fullmatch(r"[\w-]+", f.stem, re.A): warn(f"{f.name}: use only a-z, 0-9 and - in the file name, since it becomes a link")
    spots.append({"id": f.stem, "t": re.match(r"# (.+)", t)[1], "kn": g.get("label", ""), "topp": g.get("picture", ""), "k": g.get("type", "other"), "s": "sea" if g.get("side") == "father" else "red", "p": list(dict.fromkeys(same(n) for n in ids if n in by)), "a": year(g.get("from")), "b": year(g.get("to")), "ll": ll if len(ll) == 2 else None, "sure": sure.strip() == "exact", "x": g.get("summary", ""), "story": story,
        "ev": [[int(r[0][:4]), inline(r[1]), "".join(inline(x) for x in r[2:])] for r in rows_("timeline") if re.match(r"\d{4}", r[0]) and len(r) > 1], "num": [[inline(r[0]), inline(r[1]), "".join(inline(x) for x in r[2:])] for r in rows_("numbers") if len(r) > 1], "folk": folk, "src": src})
SPOT = {x["id"] for x in spots}

# ---------- place names in the stories become links: content/links-*.txt
points, RULE = [], []
for x in txt("links*.txt").split("\n"):
    if not x.strip() or x.startswith("#"): continue
    own = x.startswith("!"); c = [q.strip() for q in x.lstrip("!").split("|")]; ws = [q.strip() for q in c[0].split(",")]
    if len(c) == 2:
        if c[1] not in SPOT: warn("links: no such page", c[1]); continue
        to = "place-" + c[1]
    elif len(c) == 4:
        i = slug(c[2]); to = "point-" + i
        if not any(q["id"] == i for q in points): points.append({"id": i, "ll": [float(q) for q in c[1].split(",")], "t": c[2], "x": c[3].rstrip("."), "p": []})
    else: warn("links: 2 or 4 columns expected:", x); continue
    PRE = LANG.get("before_place") or []; pre = "" if own or not PRE else "(?:" + "|".join(rf"(?<=\b{re.escape(w)} )" for w in PRE) + ")"
    if not re.fullmatch(r"[\w-]+", to, re.A): warn(f"links: '{to}' needs a file name in a-z, 0-9 and -")
    for w in ws: RULE.append((len(w), re.compile((pre or edges(w)[0]) + "(" + re.escape(w) + ")" + edges(w)[1]), to))
RULE.sort(key=lambda r: -r[0])
def places_in(h, seen, skip=""):
    out, deep = [], 0
    for x in re.split(r"(<[^>]+>)", h):
        if x.startswith("<"):
            if re.match(r"<(a|button|h\d|figcaption|summary)\b", x): deep += 1
            elif re.match(r"</(a|button|h\d|figcaption|summary)>", x): deep -= 1
            out.append(x); continue
        if deep or not x.strip(): out.append(x); continue
        hits = []
        for _, rx, to in RULE:
            if to in seen or to == skip: continue
            m = next((m for m in rx.finditer(x) if not any(a < m.end(1) and m.start(1) < b for a, b, _ in hits)), None)
            if m: hits.append((m.start(1), m.end(1), to)); seen.add(to)
        for a, b, to in sorted(hits, reverse=True): x = f'{x[:a]}<a class="st" href="#{to}">{x[a:b]}</a>{x[b:]}'
        out.append(x)
    return "".join(out)
PT = {"point-" + q["id"]: q for q in points}; nl = 0
for p in rows:
    if p.get("same"): continue
    seen, top = set(), set()
    if p.get("story"): p["story"] = places_in(p["story"], seen)
    p["hl"] = [places_in(x, top) for x in p["hl"]]; p["ev"] = [[y, places_in(x, top)] for y, x in p["ev"]]
    if p.get("rec"): p["rec"] = places_in(p["rec"], seen)
    nl += len(seen | top)
    for to in seen | top:
        if to in PT: PT[to]["p"].append(p["n"])
for x in spots: x["story"] = places_in(x["story"], set(), "place-" + x["id"])
points = [q for q in points if q["p"]]

# ---------- where the ancestors stand on the map: content/where-*.txt
GZ, limit = [], ""
for ln in txt("where*.txt").splitlines():
    if ln.startswith("="): limit = ln.strip("= ").strip(); continue  # "= father" or "= mother": farm names looked up in the person's name, on that side only; "=" alone ends it
    if ln.count("|") != 3 or ln.startswith("#"): continue
    w, name, ll, area = [x.strip() for x in ln.split("|")]
    GZ.append((limit, [x.strip() for x in w.split(";")], {"t": name.rstrip(" ~"), "ll": [float(v) for v in ll.split(",")], "area": area, "sure": int(not name.endswith("~")), "p": []}))
half = lambda n: "mother" if bin(n)[3:4] == "1" else "father"
def stand(p):
    where = [str(p.get(k) or "") for k in ("bp", "place", "dp")]
    for x in where:
        for lim, ws, q in GZ:
            if x and not lim and any(re.search(edges(w, r"(?<!\w)")[0] + re.escape(w), x) for w in ws): return q
    for lim, ws, q in GZ:
        if lim == half(p["n"]) and any(re.search(re.escape(w).join(edges(w, r"(?<!\w)", r"(?!\w)")), p["name"]) for w in ws): return q
lost = []
for p in rows:
    if p.get("same") or p["n"] < 2: continue
    if q := stand(p): q["p"].append(p["n"])
    elif p["bp"] or p["place"] or p["dp"]: lost.append(f"{p['n']} ({p['bp'] or p['place'] or p['dp']})")
if lost: warn(f"{len(lost)} people have a place that is not in content/where-*.txt:", ", ".join(lost[:12]) + (" ..." if len(lost) > 12 else ""))
folk = [q for *_, q in GZ if q["p"]]

# a drawing that is not made yet is warned about above, and left out of the page
has = lambda m: m[0] if m[1] in DRAWN else ""
for q in rows + spots:
    for k in ("story", "rec"):
        if q.get(k): q[k] = re.sub(r'<div data-vis="draw:([\w-]+)" data-cap="[^"]*"></div>', has, q[k])

# ---------- journeys and the start tour
trips = js("journeys*.json") or []
for t in trips:
    for n in t["p"]:
        if n not in by: warn(f"journey {t['id']}: no person", n)
    for a, z in zip(t["stops"], t["stops"][1:]):
        if z.get("by") == "sea" and "way" not in z: z["way"] = [[y, x] for x, y in route((a["ll"][1], a["ll"][0]), (z["ll"][1], z["ll"][0]))][1:-1]
start = []
for x in js("start*.json") or []:
    m = next((m for m in media if m["o"] == x["f"] and m.get("f")), None)
    if m: start.append(x | {"f": "media/" + m["f"], "alt": m["t"]})
    elif x['f'] in DRAWN: start.append(x | {"f": f"drawings/{DRAWN[x['f']]}", "alt": x["t"]})
    else: warn("start tour: no picture or drawing called", x["f"])
ids = {f"#place-{x['id']}" for x in spots} | {f"#journey-{x['id']}" for x in trips} | {f"#p-{p['n']}" for p in rows} | {f"#read-{k['id']}" for k in keys}
for u in [g[0] for x in start for g in x["go"]] + [f"#place-{q['place']}" for x in trips for q in x["stops"] if q.get("place")]:
    if u.startswith("#") and u not in ids and u not in ("#graphs", "#places", "#famous", "#photos", "#stories"): warn("link to a page that is not there", u)
frames = json.loads((here / "maps/frames.json").read_text()) if (here / "maps/frames.json").exists() else {}
MAP = L_.read(inn / "map.json") if (inn / "map.json").exists() else {}
credit = ". ".join(dict.fromkeys(c.rstrip(".") for k in frames if (q := MAP.get("frames", {}).get(k)) and (c := q.get("credit") or MAP.get("services", {}).get(q.get("service"), {}).get("credit"))))
if frames and not credit: warn("the map has no credit line: write it in content/map.json")
if not frames:
    warn("no map pictures yet: fill in content/map.json and run maps.py (design.md). Until then the map is a plain sheet")
    (here / "maps").mkdir(exist_ok=True)
    for m, c in (("light", "#dde3dd"), ("dark", "#1d2b33")): Image.new("RGB", (64, 48), c).save(here / f"maps/blank-{m}.webp")
    frames = {"blank": [0.02, 0.1, 0.98, 0.82, 1600, 1200]}
(dist / "places.json").write_text(json.dumps({"spots": spots, "trips": trips, "start": start, "points": points, "folk": folk, "frames": frames, "figures": FIG, "drawings": DRAWN, "credit": credit}, ensure_ascii=False, separators=(",", ":")), "utf-8")

# ---------- all the children of a couple, from data/children-*.json: those outside our line are shown but have no page
FACES = js("faces*.json") or {}
def face(pic, first):
    spot = FACES.get(pic, {}).get(first); src = next((root / "media").glob(f"*/{pic}"), None)
    if not spot or not src: return None
    im = ImageOps.exif_transpose(Image.open(src)).convert("L"); x, y, r = spot[0] * im.width, spot[1] * im.height, spot[2] * im.width
    name = unique(f"child-{slug(src.stem)}-{slug(first)}", (src, first)) + ".jpg"; im.crop([int(v) for v in (x - r, y - r, x + r, y + r)]).resize((180, 180), Image.LANCZOS).save(dist / "media" / name, quality=84); return name
for f in sorted((root / "data").glob("children-*.json")):
    for key, kids in json.loads(f.read_text("utf-8")).items():
        k = int(key); pair = {k} if k % 2 else {k, k + 1}
        if k not in by: warn("children of someone not in the tree:", f.name, k); continue
        out, whole = [], 1
        for c in kids:
            if "all" in c: whole = int(bool(c["all"])); continue
            if "n" in c:
                if c["n"] not in by: warn("child not in the tree:", f.name, k, c["n"]); continue
                out.append({"n": same(c["n"])}); continue
            q = {a: c[b] for a, b in (("f", "name"), ("y", "years"), ("med", "with"), ("x", "note"), ("kun", "only")) if c.get(b)}
            if HIDE and "y" in q and len(re.findall(r"\d{4}", q["y"])) == 1 and maybe_living(q["y"], "", NOW): q["y"] = year_only(q["y"])
            if "y" in q: q["y"] = prose(q["y"])
            if pic := c.get("picture"):
                hit = next((m for m in media if m.get("f") and m["o"] == pic), None)
                if crop := face(pic, c["name"].split()[0]): q["i"] = crop
                elif hit and hit["av"]: q["i"] = hit["f"]
            out.append(q)
        for m in pair & set(by):
            who = by[same(m)]; old = who.setdefault("kids", [])
            old += [c for c in out if c not in old and {"father": m % 2 == 0, "mother": m % 2 == 1}.get(c.get("kun"), m == k or "med" not in c)]
            if not whole: who["kidsmore"] = 1

# ---------- known relatives: content/known*.json. "top" is the shared ancestors; our line down from them is worked out
fam = js("known*.json") or []
for q in fam:
    q["top"] = q.get("top") or []
    if not q["top"] or any(n not in by for n in q["top"]): warn("known relative without a shared ancestor in the tree:", q["n"])
    n = (q["top"] or [2])[0] // (2 if q.get("a") else 1); b = []
    if not q.get("a"): n = q["top"][0] // 2 if q["top"] else 1
    while n >= 1: b.append(n); n //= 2
    q.setdefault("b", b); q.setdefault("s", [])
    if q.get("f") and not q["f"].startswith("media/"):
        hit = next((m for m in media if m["o"] == q["f"] and m.get("f")), None); q["f"] = "media/" + hit["f"] if hit else ""
fam = [q for q in fam if q["top"] and all(n in by for n in q["top"] + q["b"])]

line = lambda a: "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in a) + "\n]\n"
for name, d in (("people", rows), ("stories", keys), ("media", media), ("famous", fam)): (dist / f"{name}.json").write_text(line(d), "utf-8")
(dist / "drawings").mkdir(); [shutil.copy(here / "drawings" / f, dist / "drawings") for f in DRAWN.values()]
(dist / "maps").mkdir(); [shutil.copy(here / f"maps/{k}-{m}.webp", dist / "maps") for k in frames for m in ("light", "dark")]
for f in ("style.css", "icon.png"): shutil.copy(here / f, dist / f)
for f in ("app.js", "art.js", "visuals.js", "graphs.js", "map.js"): (dist / f).write_text(fill((here / f).read_text("utf-8")), "utf-8")
pub = {k: v for k, v in FAM.items() if k not in ("books", "card_order")}
t = (here / "index.html").read_text("utf-8").replace("{{TITLE}}", E(FAM["title"])).replace("{{LANG}}", LANG["code"]).replace("{{DIR}}", LANG.get("dir", "ltr")).replace("{{LANGUAGE}}", json.dumps({k: v for k, v in LANG.items() if k not in ("text", "before_place")}, ensure_ascii=False)); t = fill(t).replace("{{FAMILY}}", json.dumps(pub, ensure_ascii=False).replace("</", "<\\/"))
(dist / "index.html").write_text(t, "utf-8")
size = sum(f.stat().st_size for f in dist.rglob("*") if f.is_file()); (here / "warnings.txt").write_text("\n".join(WARN), "utf-8")
real = [p for p in rows if not p.get("same")]
print(f"{len(real)} people, {sum(bool(p.get('story')) for p in real)} stories, {len(keys)} story cards, {len(spots)} place pages, {sum(len(q['p']) for q in folk)} people on the map, {nl} place links, {len(media)} pictures, {len(trips)} journeys, {len(fam)} known relatives. {sum(1 for f in dist.rglob('*') if f.is_file())} files, {size / 1e6:.1f} MB. {len(WARN)} warnings (warnings.txt)")
