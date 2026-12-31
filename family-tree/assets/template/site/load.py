"""Reads data/people-*.json (one file per branch, so that several threads can write at once) and merges them. Used by build.py and check.py."""
import json, re

warn = lambda *a: print("WARNING:", *a)
RANK = {"confirmed": 4, "probable": 3, "book": 2, "guess": 1}

def read(f):
    try: return json.loads(f.read_text("utf-8"))
    except ValueError as e: raise SystemExit(f"{f}: not valid JSON, nothing was changed. {e}")

def level(v, who):
    s = str(v or "").strip().lower()
    for lvl, pat in (("book", r"^book$|only.*book"),
                     ("guess", r"guess|low|possible|uncertain|unconfirmed|unverified|specul|not confirmed"),
                     ("probable", r"probab|likely|medium|moderate"),
                     ("confirmed", r"confirm|high|certain|document|proven")):
        if re.search(pat, s): return lvl
    warn(f"{who}: confidence {v!r} not understood, drawn as a guess")
    return "guess"

def event(p, k):
    v = p.get(k)
    if isinstance(v, dict): d, pl = v.get("date") or v.get("year"), v.get("place")
    else: d, pl = v, None
    g = lambda *n: next((p[x] for x in n if p.get(x)), None)
    return (str(d or g(f"{k}_date", f"{k}Date", f"{k}_year") or ""),
            str(pl or g(f"{k}_place", f"{k}Place") or ""))

def source(s):
    if isinstance(s, dict):
        u = s.get("url") or s.get("link") or ""
        t = s.get("title") or s.get("name") or s.get("citation") or s.get("description") or s.get("text") or u
    else:
        m = re.search(r"https://\S+", str(s)); u = m[0].rstrip(").,;") if m else ""; t = str(s)
        if u:  # link text: the citation plus the record id, without the long address
            tail = u.rstrip("/").split("/")[-1]
            t = re.sub(r"[\s,]*https://\S+", "", t).strip() + (f", {tail}" if re.fullmatch(r"[a-z]{2}\d{6,}", tail) else "")
            t = t or u
    return {"t": str(t), "u": u if str(u).startswith("https://") else ""}

def norm(p, f):
    raw = next((p[k] for k in ("ahnentafel", "ahnentafel_number", "number") if p.get(k) is not None), None)
    try: n = int(raw)
    except (TypeError, ValueError): return warn(f"{f}: no ahnentafel number on {p.get('name')!r}, left out")
    if n < 1 or not p.get("name"): return warn(f"{f}: number {n} has no name, left as a gap")
    b, d = event(p, "birth"), event(p, "death")
    src = p.get("sources") or p.get("source") or []
    notes = p.get("notes") or p.get("note") or ""
    # "Anna (Annie) Berg, born Vik" -> maiden name Vik, short name for the cell
    name = str(p["name"]); m = re.search(r",?\s+(?:born|née|geb\.|f\.)\s+(.+)$", name)
    cell = re.sub(r"\s*\([^)]*\)", "", name[:m.start()] if m else name).strip()
    return {"n": n, "same": p.get("same_person_as"), "name": name, "cell": cell, "maiden": str(p.get("maiden_name") or (m[1] if m else "")), "place": str(p.get("place") or ""),
            "b": b[0], "bp": b[1], "d": d[0], "dp": d[1],
            "c": level(p.get("confidence"), f"{f} no. {n}"),
            "raw": p, "notes": " ".join(map(str, notes)) if isinstance(notes, list) else str(notes),
            "src": [source(s) for s in (src if isinstance(src, list) else [src])]}

def load(data):
    people = {}
    for f in sorted(x.name for x in data.glob("people-*.json")):
        doc = read(data / f)
        if isinstance(doc, dict): doc = doc.get("people") or doc.get("ancestors") or doc.get("persons") or []
        seen = {}
        for p in filter(None, (norm(x, f) for x in doc)):
            o = seen.get(p["n"])
            if o:
                warn(f"{f}: two entries for no. {p['n']} ({o['name']} / {p['name']}), drawing the surer one")
                if RANK[o["c"]] >= RANK[p["c"]]: continue
            seen[p["n"]] = p
        for n, p in seen.items():
            o = people.get(n)
            if o:
                for k in ("maiden", "place", "b", "bp", "d", "dp"): p[k] = p[k] or o[k]
                p["notes"] = " ".join(x.rstrip(".") + "." for x in (o["notes"], p["notes"]) if x)
                p["src"] = o["src"] + [s for s in p["src"] if s not in o["src"]]
                if RANK[p["c"]] < RANK[o["c"]]:
                    warn(f"no. {n}: {f} is less sure ({p['c']}) than {o['c']}; keeping {o['c']}, name {o['name']}")
                    p["c"], p["name"], p["cell"] = o["c"], o["name"], o["cell"]
            people[n] = p
    for n in sorted(people):
        if n > 1 and n // 2 not in people: warn(f"no. {n} {people[n]['name']}: child no. {n//2} is missing")
    rows = []
    for n in sorted(people):
        p = people[n]; s = p.pop("same")
        if s and s != n and s in people:  # a repeat is stored once, at the lowest number
            if people[s]["name"] != p["name"]: warn(f"no. {n} {p['name']} is marked the same as no. {s} {people[s]['name']}")
            p = {"n": n, "c": p["c"], "same": s}
        elif s and s != n: warn(f"no. {n} is marked the same as no. {s}, which is missing")
        rows.append(p)
    return rows
