#!/usr/bin/env python3
"""Fetches the map pictures under the map page from an existing map service, and keeps them beside the page.
  python3 maps.py            every frame in content/map.json that is not fetched yet
  python3 maps.py village    fetch one again
Claude pages may not load pictures from other sites, so the tiles are joined into one picture per frame and published with the site.
content/map.json (design.md tells how to choose a service):
{"services": {"name": {"tiles": "https://.../{z}/{x}/{y}.png", "max_zoom": 17, "credit": "© ..."}},
 "frames": {"world":   {"box": [-179.9, -56, 179.9, 76], "service": "name"},
            "village": {"box": [west, south, east, north], "service": "name"},
            "old":     {"box": [west, south, east, north], "picture": "content/old-map.jpg", "credit": "..."}}}
"picture" is a map you have as a file, north up and cropped to the box."""
import hashlib, json, math, os, sys, time, urllib.error, urllib.request
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter
HERE = Path(__file__).resolve().parent; OUT = HERE / "maps"; CACHE = Path.home() / ".cache/family-tree-maps"
TILE = 256       # the size of a map tile everywhere
WIDTH = 1700     # pixels across a frame: sharp on a laptop, about 0.3 MB
MAX_TILES = 150  # more than any sensible frame needs, so a wrong box cannot flood a free service
PAUSE = .1       # seconds between requests, to be a polite guest

def mx(lon): return (lon + 180) / 360
def my(lat):
    s = math.sin(math.radians(lat)); return .5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)

def tile(url, z, x, y):
    f = CACHE / f"{hashlib.md5(url.encode()).hexdigest()[:10]}-{z}-{x}-{y}"  # by address, so that two projects never share a map by accident
    if not f.exists():
        r = urllib.request.Request(url.format(z=z, x=x, y=y), headers={"User-Agent": "family-tree-site/1.0"})
        try: d = urllib.request.urlopen(r, timeout=30).read()
        except urllib.error.HTTPError as e:
            if e.code in (204, 400, 404): return None  # outside what the service covers, such as open sea or over the border
            raise
        if not d: return None
        CACHE.mkdir(parents=True, exist_ok=True); f.write_bytes(d); time.sleep(PAUSE)
    return Image.open(f).convert("RGB").resize((TILE, TILE))

def fetch(fr, services):
    w, s, e, n = fr["box"]; x0, x1, y0, y1 = mx(w), mx(e), my(n), my(s)
    if not (x0 < x1 and y0 < y1): raise ValueError("box must be west, south, east, north")
    if fr.get("picture"): im = Image.open(HERE / fr["picture"]).convert("RGB")
    else:
        q = services[fr["service"]]; z = min(q.get("max_zoom", 17), max(0, math.ceil(math.log2(WIDTH / (x1 - x0) / TILE) - .3))); k = 2 ** z * TILE
        X = range(int(x0 * k) // TILE, int(x1 * k) // TILE + 1); Y = range(int(y0 * k) // TILE, int(y1 * k) // TILE + 1)
        if len(X) * len(Y) > MAX_TILES: raise ValueError("too many tiles: the box is much taller than it is wide, so split it")
        im = Image.new("RGB", (len(X) * TILE, len(Y) * TILE), "#dfe3dc"); gone = 0
        for x in X:
            for y in Y:
                t = tile(q["tiles"], z, x, y); gone += t is None
                if t: im.paste(t, ((x - X[0]) * TILE, (y - Y[0]) * TILE))
        if gone > len(X) * len(Y) / 2: raise ValueError(f"{gone} of {len(X) * len(Y)} tiles do not exist. Is the order of z, y and x right, and does the service cover this place?")
        if gone: print(f"  {gone} of {len(X) * len(Y)} tiles do not exist and are left plain")
        im = im.crop([round(v) for v in (x0 * k - X[0] * TILE, y0 * k - Y[0] * TILE, x1 * k - X[0] * TILE, y1 * k - Y[0] * TILE)])
    im = im.resize((WIDTH, round(WIDTH * (y1 - y0) / (x1 - x0))), Image.LANCZOS)
    return im, [round(v, 7) for v in (x0, y0, x1, y1)] + list(im.size)

def night(im):
    """The same map for dark mode: light and dark change places, the colours stay but calmer."""
    h, s, _ = im.convert("HSV").split()
    return Image.merge("HSV", (h, s.point(lambda q: round(q * .7)), ImageChops.invert(im.convert("L")).point(lambda q: round(q * .8 + 36)))).convert("RGB")

def soft_edge(im):
    b = round(WIDTH * .03); m = Image.new("L", im.size, 0); m.paste(255, (b, b, im.width - b, im.height - b))
    im = im.copy(); im.putalpha(m.filter(ImageFilter.GaussianBlur(b / 2.5))); return im

if __name__ == "__main__":
    f = HERE / "content/map.json"; C = json.loads(f.read_text("utf-8")) if f.exists() else {}; F, J = C.get("frames", {}), OUT / "frames.json"
    done = lambda: json.loads(J.read_text()) if J.exists() else {}
    if {"-h", "--help"} & set(sys.argv): sys.exit(__doc__)
    if not F: sys.exit("content/map.json has no frames yet")
    OUT.mkdir(exist_ok=True); bad = 0; have = done()
    for k in sys.argv[1:] or [k for k in F if k not in have]:
        try: im, q = fetch(F[k], C.get("services", {}))
        except KeyError as e: print(f"{k}: {e} is missing in content/map.json"); bad = 1; continue
        except (OSError, ValueError) as e: print(f"{k}: NOT fetched ({e}). Is the host allowed here, and the address right?"); bad = 1; continue
        for mode, p in (("light", im), ("dark", night(im))): (p if k == "world" else soft_edge(p)).save(OUT / f"{k}-{mode}.webp", quality=80, method=5)
        have = done() | {k: q}; t = J.with_suffix(f".{k}"); t.write_text(json.dumps(have)); os.replace(t, J)  # read again just before saving, so two can run side by side
        print(k, *q[4:], sum((OUT / f"{k}-{m}.webp").stat().st_size for m in ("light", "dark")) // 1024, "kB")
    sys.exit(bad)
