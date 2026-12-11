"""
يولّد موقع الصفحات العامة لتطبيق «مع النبي ﷺ» (للنشر على GitHub Pages)
من نفس المصدر الذي تعرضه شاشات التطبيق: src/data/legal.json و src/constants/app.ts.

التشغيل:
    python -I -X utf8 scripts/gen_site.py "<مجلد الإخراج>"

الصفحات: index.html, privacy.html, terms.html, support.html, sources.html + style.css
لا يحمّل الموقع أي خط أو سكربت خارجي، حتى يطابق ما تقوله سياسة الخصوصية.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEGAL = json.load(open(os.path.join(ROOT, "src", "data", "legal.json"), encoding="utf8"))
APP_TS = open(os.path.join(ROOT, "src", "constants", "app.ts"), encoding="utf8").read()


def const(name):
    m = re.search(rf'export const {name} = "([^"]*)"', APP_TS)
    assert m, name
    return m.group(1)


APP_NAME = const("APP_NAME")
EMAIL = const("CONTACT_EMAIL")
UPDATED = const("POLICY_UPDATED")
VERSION = const("APP_VERSION")


def e(s):
    return html.escape(s.replace("{EMAIL}", EMAIL), quote=False)


def octagram(cx, cy, r_out):
    import math
    r_in = r_out * math.cos(math.pi / 4) / math.cos(math.pi / 8)
    pts = []
    for i in range(16):
        a = math.pi / 8 * i - math.pi / 2
        r = r_out if i % 2 == 0 else r_in
        pts.append(f"{cx + r * math.cos(a):.2f},{cy + r * math.sin(a):.2f}")
    return "M" + " L".join(pts) + " Z"


STAR = octagram(50, 50, 48)
STAR_IN = octagram(50, 50, 40)
LOGO = f"""<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><path d="{STAR}" class="logo-fill"/><path d="{STAR_IN}" class="logo-line"/><circle cx="50" cy="50" r="27" class="logo-line"/></svg>"""
MARK = f"""<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><path d="{STAR}"/></svg>"""

NAV = [("index.html", "الرئيسية"), ("sources.html", "المصادر والمنهج"), ("privacy.html", "الخصوصية"), ("terms.html", "الشروط"), ("support.html", "الدعم")]


def page(file, title, description, body):
    cur = ' aria-current="page"'
    nav = "".join(f'<a href="{href}"{cur if href == file else ""}>{label}</a>' for href, label in NAV)
    full_title = APP_NAME if file == "index.html" else f"{title} | {APP_NAME}"
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(full_title)}</title>
<meta name="description" content="{html.escape(description)}">
<meta name="color-scheme" content="light dark">
<link rel="stylesheet" href="style.css">
<link rel="icon" href="data:image/svg+xml,{html.escape(favicon(), quote=True)}">
</head>
<body>
<header class="top">
  <a class="brand" href="index.html">{LOGO}<span>{APP_NAME}</span></a>
  <nav aria-label="صفحات الموقع">{nav}</nav>
</header>
<main>
{body}
</main>
<footer class="foot">
  {MARK}
  <p>{APP_NAME}، الإصدار {VERSION}</p>
  <p><a href="mailto:{EMAIL}">{EMAIL}</a></p>
</footer>
</body>
</html>
"""


def favicon():
    return (
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>"
        f"<path d='{STAR}' fill='%23351e08' stroke='%23c59428' stroke-width='5'/></svg>"
    )


def hero(title, subtitle, lead, meta=None):
    meta_html = f'<p class="meta">{e(meta)}</p>' if meta else ""
    return f"""<section class="hero">
  <h1>{e(title)}</h1>
  <p class="sub">{e(subtitle)}</p>
  <div class="frame"><div class="frame-in">
    {MARK}
    <p class="lead">{e(lead)}</p>
    {meta_html}
  </div></div>
</section>"""


def sections(items):
    out = []
    for i, s in enumerate(items, 1):
        paras = "".join(f"<p>{e(p)}</p>" for p in s.get("paragraphs", []))
        bullets = s.get("bullets")
        ul = ("<ul>" + "".join(f"<li>{e(b)}</li>" for b in bullets) + "</ul>") if bullets else ""
        out.append(
            f'<section class="doc"><h2><span class="num">{to_ar(i)}</span>{e(s["title"])}</h2>{paras}{ul}</section>'
        )
    return "\n".join(out)


def to_ar(n):
    return str(n).translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))


def contact(subject):
    from urllib.parse import quote

    return f"""<a class="contact" href="mailto:{EMAIL}?subject={quote(subject)}">
  <span class="contact-label">راسلنا</span>
  <span class="contact-mail" dir="ltr">{EMAIL}</span>
</a>"""


# ---------------- الصفحات ----------------

def build_privacy():
    d = LEGAL["privacy"]
    hl = "".join(f"<li>{MARK}<span>{e(h['text'])}</span></li>" for h in d["highlights"])
    body = (
        hero(d["title"], d["subtitle"], d["lead"], f"آخر تحديث: {UPDATED}")
        + f'<ul class="highlights">{hl}</ul>'
        + sections(d["sections"])
        + contact("سؤال عن الخصوصية")
    )
    return page("privacy.html", d["title"], d["lead"], body)


def build_terms():
    d = LEGAL["terms"]
    body = hero(d["title"], d["subtitle"], d["lead"], f"آخر تحديث: {UPDATED}") + sections(d["sections"])
    return page("terms.html", d["title"], d["lead"], body)


def build_support():
    d = LEGAL["support"]
    faq = "".join(f"<details><summary>{e(f['q'])}</summary><p>{e(f['a'])}</p></details>" for f in d["faq"])
    body = (
        hero(d["title"], d["subtitle"], d["lead"])
        + contact("ملاحظة على تطبيق مع النبي ﷺ")
        + f'<h2 class="heading">أسئلة شائعة</h2><div class="faq">{faq}</div>'
    )
    return page("support.html", d["title"], d["lead"], body)


def build_sources():
    d = LEGAL["sources"]
    pr = "".join(f'<li><h3>{e(p["title"])}</h3><p>{e(p["text"])}</p></li>' for p in d["principles"])
    groups = []
    for g in d["groups"]:
        books = "".join(
            f"""<li class="book"><h3>{e(b['name'])}</h3><p class="author">{e(b['author'])}</p><p class="edition">{e(b['edition'])}</p><p class="use">{e(b['use'])}</p></li>"""
            for b in g["books"]
        )
        groups.append(f'<h2 class="heading">{e(g["title"])}</h2><ul class="books">{books}</ul>')
    body = (
        hero(d["title"], d["subtitle"], d["lead"])
        + '<h2 class="heading">منهجنا</h2><ol class="principles">'
        + pr
        + "</ol>"
        + "".join(groups)
        + f'<p class="closing">{e(d["closing"])}</p>'
    )
    return page("sources.html", d["title"], d["lead"], body)


FEATURES = [
    ("حديث كل يوم", "رحلة في رياض الصالحين، حديثاً بعد حديث، بلفظه وتخريجه."),
    ("الأذكار والصلاة على النبي ﷺ", "أذكار الصباح والمساء من حصن المسلم، وتذكير لطيف بالصلاة عليه ﷺ."),
    ("السنن اليومية", "سنن نبوية تحييها في يومك، لكل واحدة دليلها."),
    ("عن النبي ﷺ", "شمائله، ونسبه، وغزواته، وصحابته، ويوم في حياته، من كتب السيرة المعتمدة."),
    ("خريطة السيرة", "تحدٍّ تقطع فيه محطات السيرة النبوية محطةً محطة، وتتعلم في كل محطة."),
    ("أسماء الله الحسنى", "مع معانيها وأدلتها من الكتاب والسنة."),
]


def build_index():
    feats = "".join(f"<li><h3>{e(t)}</h3><p>{e(x)}</p></li>" for t, x in FEATURES)
    links = "".join(
        f'<a class="tile" href="{href}"><span>{label}</span><small>{small}</small></a>'
        for href, label, small in [
            ("sources.html", "المصادر والمنهج", "من أين نأخذ النصوص وكيف نتحقق منها"),
            ("privacy.html", "سياسة الخصوصية", "لا نجمع أي بيانات عنك"),
            ("terms.html", "شروط الاستخدام", "ما يحق لك وما نلتزم به"),
            ("support.html", "الدعم والتواصل", "أسئلة شائعة، وأبلغنا عن خطأ"),
        ]
    )
    body = f"""<section class="intro">
  <div class="seal">{LOGO}</div>
  <h1>{APP_NAME}</h1>
  <p class="ayah">﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾ <span>[القلم: ٤]</span></p>
  <p class="pitch">رفيقك اليومي في هدي النبي ﷺ: حديث تقرؤه، وذكر تقوله، وسنة تحييها. كل نص فيه منقول بلفظه من مصدره.</p>
</section>
<h2 class="heading">في التطبيق</h2>
<ul class="features">{feats}</ul>
<h2 class="heading">صفحات تهمك</h2>
<div class="tiles">{links}</div>"""
    return page("index.html", APP_NAME, "تطبيق مع النبي ﷺ: رفيقك اليومي في هدي النبي ﷺ. حديث، وأذكار، وسنن، وسيرة، من مصادر موثقة.", body)


CSS = """
:root{
  --bg:#faf7f2; --surface:#ffffff; --tint:#fcf8ee; --ink:#2c1705; --mid:#7a5c3a; --muted:#806548;
  --gold:#c59428; --gold-ink:#a97c1c; --gold-deep:#85601b; --line:#ebdcc9; --line-soft:#f0e6d8;
  --brand:#351e08; --on-brand:#fdf8ee;
  --naskh:"Geeza Pro","Noto Naskh Arabic","Amiri","Traditional Arabic","Times New Roman",serif;
  --sans:system-ui,-apple-system,"Segoe UI","Noto Sans Arabic",Tahoma,sans-serif;
}
@media (prefers-color-scheme: dark){
  :root{ --bg:#14100b; --surface:#1e1710; --tint:#221a10; --ink:#f3e8d6; --mid:#c9b293; --muted:#b8a283;
    --gold:#d7ad41; --gold-ink:#d7ad41; --gold-deep:#e2c070; --line:#3a2c1a; --line-soft:#2c2114;
    --brand:#4a3216; --on-brand:#fdf8ee; }
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.85 var(--sans);text-align:right}
a{color:var(--gold-ink)}
a:focus-visible,summary:focus-visible{outline:2px solid var(--gold);outline-offset:3px;border-radius:6px}
main{max-width:680px;margin:0 auto;padding:8px 20px 40px}

.top{max-width:680px;margin:0 auto;padding:18px 20px 6px;display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);font:700 19px var(--naskh)}
.brand .logo{width:34px;height:34px}
.top nav{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14.5px}
.top nav a{color:var(--mid);text-decoration:none;padding:2px 0;border-bottom:1.5px solid transparent}
.top nav a:hover{color:var(--ink)}
.top nav a[aria-current=page]{color:var(--ink);border-bottom-color:var(--gold)}

.logo-fill{fill:var(--brand);stroke:var(--gold);stroke-width:2.4;stroke-linejoin:round}
.logo-line{fill:none;stroke:var(--gold);stroke-opacity:.55;stroke-width:1}
.mark{width:14px;height:14px;fill:var(--gold);flex:none}

/* الرئيسية */
.intro{text-align:center;padding:36px 0 8px}
.seal{width:112px;height:112px;margin:0 auto 14px}
.seal .logo{width:100%;height:100%}
.intro h1{font:700 44px/1.4 var(--naskh);margin:0}
.ayah{font:400 24px/1.9 var(--naskh);color:var(--gold-deep);margin:6px 0 0}
.ayah span{font:14px var(--sans);color:var(--muted)}
.pitch{max-width:30em;margin:18px auto 0;color:var(--mid)}
.features{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.features li{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px 18px}
.features h3,.principles h3,.book h3{margin:0;font:700 18px/1.6 var(--naskh)}
.features p{margin:4px 0 0;font-size:15px;line-height:1.75;color:var(--mid)}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tile{display:block;text-decoration:none;color:var(--ink);background:var(--tint);border:1px solid var(--line);border-radius:18px;padding:16px 18px;transition:border-color .2s}
.tile:hover{border-color:var(--gold)}
.tile span{display:block;font-weight:700}
.tile small{display:block;color:var(--muted);font-size:14px;line-height:1.6;margin-top:2px}

/* رأس الصفحات */
.hero h1{font:700 34px/1.5 var(--naskh);margin:26px 0 0}
.hero .sub{margin:0 0 18px;color:var(--muted);font-size:15px}
.frame{border:1.2px solid var(--gold);border-radius:22px;padding:5px;background:var(--surface)}
.frame-in{border:1px solid var(--line);border-radius:17px;background:var(--tint);padding:26px 24px 22px;text-align:center}
.frame-in .mark{width:26px;height:26px}
.lead{font:700 19px/2 var(--naskh);margin:10px 0 0}
.meta{margin:10px 0 0;color:var(--muted);font-size:14px}

.heading{font:700 22px/1.5 var(--naskh);margin:36px 0 14px;padding-right:12px;border-right:3px solid var(--gold)}
.highlights{list-style:none;padding:0;margin:16px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.highlights li{display:flex;gap:10px;align-items:flex-start;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:12px 14px;font-size:15px;line-height:1.7}
.highlights .mark{margin-top:6px}

.doc{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:18px 22px;margin-top:14px}
.doc h2{display:flex;align-items:center;gap:10px;margin:0 0 6px;font:700 19px/1.6 var(--naskh)}
.num{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--tint);border:1px solid var(--line);color:var(--gold-deep);font:700 14px var(--sans);flex:none}
.doc p{margin:8px 0 0}
.doc ul{margin:8px 0 0;padding-right:20px}
.doc li{margin:6px 0}
.doc li::marker{color:var(--gold)}

.contact{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:22px;padding:18px 22px;border-radius:20px;background:var(--brand);color:var(--on-brand);text-decoration:none}
.contact-label{font-weight:700}
.contact-mail{opacity:.85}
.contact:hover .contact-mail{opacity:1;text-decoration:underline}

.faq{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:4px 22px}
details{border-top:1px solid var(--line-soft)}
details:first-child{border-top:0}
summary{cursor:pointer;list-style:none;padding:14px 0;font-weight:700;display:flex;justify-content:space-between;gap:12px}
summary::-webkit-details-marker{display:none}
summary::after{content:"+";color:var(--gold-ink);font-weight:400;font-size:22px;line-height:1}
details[open] summary::after{content:"−"}
details p{margin:0 0 16px;color:var(--mid)}

.principles{list-style:none;padding:0;margin:0;display:grid;gap:10px;counter-reset:p}
.principles li{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:14px 20px}
.principles p{margin:4px 0 0;color:var(--mid);font-size:15.5px}
.books{list-style:none;padding:0 22px;margin:0;background:var(--surface);border:1px solid var(--line);border-radius:20px}
.book{padding:16px 14px 16px 0;border-top:1px solid var(--line-soft);border-right:3px solid var(--gold);margin:14px 0;padding-right:14px}
.book:first-child{border-top:0}
.book p{margin:0}
.author{color:var(--gold-deep);font-weight:600}
.edition{color:var(--muted);font-size:14.5px}
.use{display:inline-block;margin-top:8px !important;font-size:13.5px;background:var(--tint);border:1px solid var(--line);border-radius:999px;padding:2px 12px;color:var(--mid)}
.closing{text-align:center;font:400 20px/2 var(--naskh);color:var(--gold-deep);margin:36px 0 0}

.foot{max-width:680px;margin:0 auto;padding:26px 20px 40px;text-align:center;color:var(--muted);font-size:14px;border-top:1px solid var(--line)}
.foot .mark{width:16px;height:16px}
.foot p{margin:4px 0}
.foot a{color:var(--muted)}

@media (max-width:560px){
  body{font-size:16px}
  .features,.tiles,.highlights{grid-template-columns:1fr}
  .intro h1{font-size:36px}
  .hero h1{font-size:28px}
  .doc,.faq{padding-left:16px;padding-right:16px}
}
@media (prefers-reduced-motion:reduce){*{transition:none !important}}
"""


def main(out):
    os.makedirs(out, exist_ok=True)
    files = {
        "index.html": build_index(),
        "privacy.html": build_privacy(),
        "terms.html": build_terms(),
        "support.html": build_support(),
        "sources.html": build_sources(),
        "style.css": CSS.strip() + "\n",
        ".nojekyll": "",
    }
    for name, content in files.items():
        with open(os.path.join(out, name), "w", encoding="utf8", newline="\n") as f:
            f.write(content)
    print("wrote", len(files), "files to", out)


if __name__ == "__main__":
    main(sys.argv[1])
