"""Rassemble les titres d'actualité financière (flux RSS publics) dans actus.json. Aucune donnée personnelle."""
import email.utils, html, json, re, sys, unicodedata, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

SOURCES = [  # nom, rubrique, adresse
    ("MoneyVox", "argent", "https://www.moneyvox.fr/actu/rss.php"),
    ("Le Monde", "argent", "https://www.lemonde.fr/argent/rss_full.xml"),
    ("Le Figaro", "argent", "https://www.lefigaro.fr/rss/figaro_placement.xml"),
    ("La Tribune", "bourse", "https://www.latribune.fr/rss/rubriques/bourse.html"),
    ("Café de la Bourse", "bourse", "https://www.cafedelabourse.com/feed"),
    ("Le Monde", "eco", "https://www.lemonde.fr/economie/rss_full.xml"),
    ("Le Figaro", "eco", "https://www.lefigaro.fr/rss/figaro_economie.xml"),
    ("Franceinfo", "eco", "https://www.francetvinfo.fr/economie.rss"),
]
JOURS, PAR_SOURCE = 7, 12
# Classement par mots du titre : « p » = utile pour gérer son argent au quotidien
BOURSE = re.compile(r"\b(bourses?|cac 40|etf|pea|wall street|nasdaq|euronext|actions europeennes|marches (mondiaux|financiers|actions))\b")
UTILE = re.compile(r"\b(livrets?|ldds|lep|pea|etf|epargne|epargnants?|assurances? vie|virements?|frais bancaires|banques? en ligne|cartes? bancaires?|taux d|taux du|cac 40|bourse de paris|investir|placements?|portefeuille|impots?|pouvoir d achat|inflation|smic|bce)\b")

def simple(t):
    return re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode()).strip()

def date(t):
    try: d = email.utils.parsedate_to_datetime(t.strip())
    except Exception: return None
    return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)

def lire(nom, rub, url, now):
    r = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (budget-perso, lecteur RSS personnel)"})
    brut = urllib.request.urlopen(r, timeout=20).read(4_000_000)
    if b"<!ENTITY" in brut: raise ValueError("flux refusé")
    out = []
    for it in ET.fromstring(brut).iter("item"):
        t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", it.findtext("title") or ""))).strip()
        u, d = (it.findtext("link") or "").strip(), date(it.findtext("pubDate") or "")
        if t and d and re.match(r"https://[^\s\"'<>]+$", u) and now - timedelta(days=JOURS) < d <= now + timedelta(minutes=10):
            out.append({"t": t[:200], "u": u, "s": nom, "r": rub, "d": min(d, now).strftime("%Y-%m-%dT%H:%M:%SZ")})
    return sorted(out, key=lambda x: x["d"], reverse=True)[:PAR_SOURCE]

now, tout, pannes = datetime.now(timezone.utc), [], []
for s in SOURCES:
    try: tout += lire(*s, now)
    except Exception as e: pannes.append(s[2]); print("panne", s[2], repr(e), file=sys.stderr)
vus, items = set(), []
for x in sorted(tout, key=lambda x: x["d"], reverse=True):
    k = simple(x["t"])
    if k not in vus and x["u"] not in vus: vus |= {k, x["u"]}; items.append(x)
for x in items:
    k = simple(x["t"])
    if BOURSE.search(k): x["r"] = "bourse"
    if UTILE.search(k): x["p"] = 1
if not items: sys.exit("aucune actualité récupérée")
json.dump({"maj": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "items": items}, open("actus.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(items), "titres,", len(pannes), "source(s) en panne")
