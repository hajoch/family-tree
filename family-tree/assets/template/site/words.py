"""Dates in one fixed form for the machine, and dates inside sentences in the language of the site."""
import re, unicodedata, zlib
L = {}; warn = lambda *a: print("WARNING:", *a)
def use(lang): L.update(lang)
def prose(s):
    """1887-11-05 and 1887-11 inside a sentence -> 5 November 1887, November 1887"""
    M = L["months"]
    s = re.sub(r"\b(\d{4})-(\d\d)-(\d\d)\b", lambda m: L["date"].format(d=int(m[3]), m=M[int(m[2]) - 1], y=m[1]) if 1 <= int(m[2]) <= 12 else m[0], str(s or ""))
    return re.sub(r"\b(1[4-9]\d\d|20\d\d)-(0[1-9]|1[0-2])\b(?!-)", lambda m: L["month_year"].format(m=M[int(m[2]) - 1], y=m[1]), s)
OK = re.compile(r"^((about|before|after|mentioned) )?\d{4}(-\d\d(-\d\d)?)?$")
def canon(s, who=""):
    """The allowed forms: 1901-05-10, 1901-05, 1901, and with about, before, after or mentioned in front, or two joined by or."""
    s = re.sub(r"^(c\.?|ca\.?|circa|abt\.?|around) ?(?=\d)", "about ", str(s or "").strip())
    if s and not all(OK.match(x) for x in s.split(" or ")): warn(f"{who}: date {s!r} is not in a form the site can read (see data-format.md)")
    return s
def slug(s):
    s = unicodedata.normalize("NFKD", s.lower().translate(str.maketrans({"æ": "a", "ø": "o", "đ": "d", "ł": "l", "ß": "ss", "þ": "th", "ð": "d"})))
    s = "".join(c for c in s if not unicodedata.combining(c)); r = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    if re.search(r"[^\W\d_a-z]", s): r = f"{r}-{zlib.crc32(s.encode()) & 0xffffff:06x}".strip("-")  # letters outside a-z would be lost, so two names could become one
    return r
# scripts written without spaces: there a word has no edges to look for
SOLID = re.compile(r"[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff\u3040-\u30ff\u3400-\u9fff]")
def edges(w, back=r"(?<![\w-])", front=r"(?![\w-])"): return ("", "") if SOLID.search(w) else (back, front)
def year_only(s): return re.sub(r"(\d{4})-\d\d(-\d\d)?", r"\1", str(s or ""))
def maybe_living(b, d, now, near=False):  # born within 105 years, or a close generation without any year
    y = re.search(r"(?<!\d)(1\d{3}|20\d\d)", str(b or "")); return not d and (int(y[1]) > now - 105 if y else near)
