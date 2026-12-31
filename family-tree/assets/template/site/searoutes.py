"""Likely sea routes between two ports, from the ready-made network in the searoute package (pip install searoute).
Without it, or when it finds nothing, the route is a plain line between the two ports."""
try: import searoute
except ImportError: searoute = None
told = []
def thin(p, tol=.25):  # Douglas-Peucker: drop points that lie closer than a quarter of a degree to the line
    if len(p) < 3: return p
    (x, y), (u, v) = p[0], p[-1]; l = ((u - x) ** 2 + (v - y) ** 2) ** .5 or 1
    d, i = max((abs((u - x) * (y - b) - (x - a) * (v - y)) / l, i) for i, (a, b) in enumerate(p[1:-1], 1))
    return [p[0], p[-1]] if d < tol else thin(p[:i + 1], tol)[:-1] + thin(p[i:], tol)
def route(a, b):
    """a and b are (longitude, latitude)."""
    a, b = tuple(a), tuple(b)
    if not searoute:
        if not told: told.append(1); print("NOTE: sea routes are drawn as straight lines. For routes around land: pip install searoute")
        return [a, b]
    try: p = [tuple(q) for q in searoute.searoute(list(a), list(b)).geometry.coordinates]
    except Exception as e: print(f"NOTE: no sea route from {a} to {b} ({e}), drawn as a straight line"); return [a, b]
    if len(p) < 2: return [a, b]
    p = [a, *thin(p)[1:-1], (b[0] + 360 * round((p[-1][0] - b[0]) / 360), b[1])]; out = []
    for x, y in p:  # across the date line the route leaves the map on one side and comes in on the other
        x_ = (x + 180) % 360 - 180
        if out and abs(x_ - out[-1][0]) > 180: s = 180 if out[-1][0] > 0 else -180; m = (y + out[-1][1]) / 2; out += [(s, m), (-s, m)]
        out.append((round(x_, 3), round(y, 3)))
    return out
