"""
يبني src/data/companionsData.ts: الصحابة رضي الله عنهم، وفضائلهم من الحديث بلفظه.
كل نص حديث يُقص حرفياً من نسخة hadith-api (fawazahmed0): البخاري، مسلم (ترقيم فؤاد عبد الباقي)، أبو داود، الترمذي.
التعريف الموجز لكل صحابي منقول بلفظه من «تقريب التهذيب» لابن حجر (تحقيق محمد عوامة، نسخة usul.ai)،
بحذف ضبط الحروف ورموز من أخرج له (ويُعلَّم الحذف داخل النص بـ «…»)، و«ابن» بين الاسمين تُكتب «بن».
وخديجة رضي الله عنها ليست في التقريب، فتعريفها من «الرحيق المختوم».

    python -I -X utf8 scripts/gen_companions.py <مجلد الحديث> <نص التقريب: all.txt> <مجلد الرحيق>
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_about_topics import expand_ligatures, raheeq_cut, raheeq_pages  # noqa: E402
from companions_list import DROP, FEATURED, LISTED  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
MARKS = re.compile("[ً-ٰٟـۖ-ۭ]")


def norm(x):
    return MARKS.sub("", x).translate(str.maketrans("أإآٱىة", "اااايه"))


def cut(text, start, end, say=False):
    keep, flat = [], []
    for i, ch in enumerate(text):
        c = norm(ch)
        if c.strip() and c not in '،,.؛:"‏':
            keep.append(i)
            flat.append(c)
    flat = "".join(flat)
    st, en = re.sub(r"\s+", "", norm(start)), re.sub(r"\s+", "", norm(end))
    a = flat.find(st)
    assert a >= 0, f"البداية مو موجودة: {start}"
    b = flat.find(en, a)
    assert b >= 0, f"النهاية مو موجودة: {end}"
    i, j = keep[a], keep[b + len(en) - 1] + 1
    while j < len(text) and MARKS.match(text[j]):
        j += 1
    out = text[i:j].replace("‏", "")
    out = re.sub(r"\s+", " ", out).strip()
    out = out.replace("صلى الله عليه وسلم", "ﷺ")
    if say:  # كلام النبي ﷺ وحده: نزيل علامات النسخة ونقتبسه كاملاً
        out = out.replace('"', "").strip(" .،")
        out = re.sub(r"\s+", " ", out)
        return f"قال رسول الله ﷺ: «{out}»."
    if out.count('"') % 2:
        out += '"'
    out = re.sub(r'"\s*(.*?)\s*"', r"«\1»", out)
    out = re.sub(r"\s+([.،:])", r"\1", out)
    out = out.strip().rstrip("،")
    if re.match(r"^(وَ|فَ|ثُمَّ)", out):
        out = "… " + out
    if not out.endswith((".", "»")):
        out += "."
    return out


BOOKS = {
    "b": ("ara-bukhari.json", "صحيح البخاري"),
    "m": ("muslim.json", "صحيح مسلم"),
    "d": ("ara-abudawud.json", "سنن أبي داود"),
    "t": ("ara-tirmidhi.json", "جامع الترمذي"),
}
NOTE = {"d": "، وصححه الألباني", "t": "، وصححه الألباني"}

# فضيلة: (الكتاب، الرقم، الراوي، بداية، نهاية، say)
# say=True: المقطع كلام النبي ﷺ وحده
C = [
    dict(id="abu_bakr", group="ten", name="أبو بكر الصديق", laqab="الصدّيق، صاحبه في الغار",
         intro=[("t", 3467, "عبد الله ابن عثمان", "وله ثلاث وستون سنة")],
         v=[("b", 3653, "أبي بكر الصديق رضي الله عنه", "قلت للنبي", "ثالثهما", False),
            ("b", 3654, "أبي سعيد الخدري رضي الله عنه", "ان من امن الناس علي", "ومودته", True),
            ("b", 3662, "عمرو بن العاص رضي الله عنه", "فقلت اي الناس احب اليك", "فعد رجالا", False)]),
    dict(id="umar", group="ten", name="عمر بن الخطاب", laqab="الفاروق، أمير المؤمنين",
         intro=[("t", 4888, "عمر ابن الخطاب ابن نفيل", "ابن نفيل"), ("t", 4888, "القرشي العدوي", "عشر سنين ونصفا")],
         v=[("b", 3683, "سعد بن أبي وقاص رضي الله عنه", "ايها يا ابن الخطاب", "فجا غير فجك", True),
            ("b", 3689, "أبي هريرة رضي الله عنه", "لقد كان فيما قبلكم", "فانه عمر", True)]),
    dict(id="uthman", group="ten", name="عثمان بن عفان", laqab="ذو النورين",
         intro=[("t", 4503, "عثمان ابن عفان", "وقيل أقل")],
         v=[("m", 6209, "عائشة رضي الله عنها", "الا استحي من رجل", "تستحي منه الملائكه", True),
            ("b", 3695, "أبي موسى الأشعري رضي الله عنه", "ثم جاء اخر يستاذن فسكت", "فاذا عثمان بن عفان", False),
            ("b", 3698, "عبد الله بن عمر رضي الله عنهما", "واما تغيبه عن بيعه الرضوان", "هذه لعثمان", False)]),
    dict(id="ali", group="ten", name="علي بن أبي طالب", laqab="ابن عم النبي ﷺ وزوج ابنته",
         intro=[("t", 4753, "علي ابن أبي طالب", "على الأرجح")],
         v=[("b", 3706, "سعد بن أبي وقاص رضي الله عنه", "قال النبي صلى الله عليه وسلم لعلي", "من موسى", False),
            ("b", 3701, "سهل بن سعد رضي الله عنه", "ان رسول الله صلى الله عليه وسلم قال لاعطين", "فاعطاه الرايه", False)]),
    dict(id="talha", group="ten", name="طلحة بن عبيد الله", laqab="الذي وقى النبي ﷺ بيده",
         intro=[("t", 3027, "طلحة ابن عبيد الله", "وهو ابن ثلاث وستين")],
         v=[("b", 3724, "قيس بن أبي حازم", "رايت يد طلحه", "قد شلت", False),
            ("b", 3722, "أبي عثمان النهدي", "لم يبق مع النبي", "غير طلحه وسعد", False)]),
    dict(id="zubair", group="ten", name="الزبير بن العوام", laqab="حواريّ رسول الله ﷺ",
         intro=[("t", 2003, "الزبير ابن العوام", "من وقعة الجمل")],
         v=[("b", 3719, "جابر بن عبد الله رضي الله عنهما", "ان لكل نبي حواريا", "الزبير بن العوام", True),
            ("b", 3720, "عبد الله بن الزبير رضي الله عنهما", "كان رسول الله صلى الله عليه وسلم قال من يات بني قريظه", "فداك ابي وامي", False)]),
    dict(id="abd_rahman", group="ten", name="عبد الرحمن بن عوف", laqab="التاجر الأمين، صلّى النبي ﷺ خلفه",
         intro=[("t", 3973, "عبد الرحمن ابن عوف", "وقيل غير ذلك")],
         v=[("b", 2048, "عبد الرحمن بن عوف رضي الله عنه", "لما قدمنا المدينه", "فغدا اليه عبد الرحمن", False),
            ("m", 633, "المغيرة بن شعبة رضي الله عنه", "فانتهينا الى القوم", "الركعه التي سبقتنا", False)]),
    dict(id="saad", group="ten", name="سعد بن أبي وقاص", laqab="الذي فداه النبي ﷺ بأبويه",
         intro=[("t", 2259, "سعد ابن أبي وقاص", "آخر العشرة وفاة")],
         v=[("b", 2905, "علي بن أبي طالب رضي الله عنه", "ما رايت النبي", "ابي وامي", False),
            ("b", 3727, "سعد بن أبي وقاص رضي الله عنه", "ما اسلم احد", "لثلث الاسلام", False)]),
    dict(id="said", group="ten", name="سعيد بن زيد", laqab="العاشر من المبشرين",
         intro=[("t", 2314, "سعيد ابن زيد", "أو سنتين")],
         v=[("d", 4649, "عبد الرحمن بن الأخنس", "فقام سعيد بن زيد", "هو سعيد بن زيد", False),
            ("b", 3862, "قيس بن أبي حازم", "والله لقد رايتني", "قبل ان يسلم عمر", False)]),
    dict(id="abu_ubaidah", group="ten", name="أبو عبيدة بن الجراح", laqab="أمين هذه الأمة",
         intro=[("t", 3098, "عامر ابن عبد الله ابن الجراح", "وله ثمان وخمسون سنة")],
         v=[("b", 4382, "أنس بن مالك رضي الله عنه", "لكل امه امين", "ابو عبيده بن الجراح", True),
            ("b", 3745, "حذيفة بن اليمان رضي الله عنه", "قال النبي صلى الله عليه وسلم لاهل نجران", "فبعث ابا عبيده", False)]),
    dict(id="bilal", group="sahaba", name="بلال بن رباح", laqab="مؤذّن رسول الله ﷺ",
         intro=[("t", 779, "بلال ابن رباح", "وله بضع وستون سنة")],
         v=[("b", 1149, "أبي هريرة رضي الله عنه", "ان النبي صلى الله عليه وسلم قال لبلال", "ما كتب لي ان اصلي", False),
            ("b", 3754, "جابر بن عبد الله رضي الله عنهما", "كان عمر يقول", "يعني بلالا", False)]),
    dict(id="khalid", group="sahaba", name="خالد بن الوليد", laqab="سيف من سيوف الله",
         intro=[("t", 1684, "خالد ابن الوليد", "إلى أن مات سنة إحدى أو اثنتين وعشرين")],
         v=[("b", 3757, "أنس بن مالك رضي الله عنه", "ان النبي صلى الله عليه وسلم نعى زيدا", "حتى فتح الله عليهم", False)]),
    dict(id="saad_muadh", group="sahaba", name="سعد بن معاذ", laqab="سيد الأوس",
         intro=[("t", 2255, "سعد ابن معاذ", "ومناقبه كثيرة")],
         v=[("b", 3803, "جابر بن عبد الله رضي الله عنهما", "سمعت النبي", "لموت سعد بن معاذ", False),
            ("b", 3802, "البراء بن عازب رضي الله عنهما", "اهديت للنبي", "خير منها", False)]),
    dict(id="salman", group="sahaba", name="سلمان الفارسي", laqab="الباحث عن الحق",
         intro=[("t", 2477, "سلمان الفارسي", "مات سنة أربع وثلاثين")],
         v=[("b", 4897, "أبي هريرة رضي الله عنه", "كنا جلوسا", "من هؤلاء", False)]),
    dict(id="khadija", group="women", name="خديجة بنت خويلد", laqab="أم المؤمنين الأولى",
         intro=[("r", (49,), "كانت خديجة بنت خويلد امرأة تاجرة", "ذات شرف ومال"), ("r", (102,), "توفيت أم المؤمنين خديجة الكبرى", "ولها خمس وستون سنة")],
         v=[("b", 3820, "أبي هريرة رضي الله عنه", "اتى جبريل", "ولا نصب", False),
            ("b", 3818, "عائشة رضي الله عنها", "ما غرت على احد", "وكان لي منها ولد", False)]),
    dict(id="aisha", group="women", name="عائشة بنت أبي بكر", laqab="أم المؤمنين الصدّيقة",
         intro=[("t", 8633, "عائشة بنت أبي بكر الصديق", "أم المؤمنين"), ("t", 8633, "أفقه النساء", "على الصحيح")],
         v=[("b", 3769, "أبي موسى الأشعري رضي الله عنه", "كمل من الرجال كثير", "على سائر الطعام", True),
            ("b", 3768, "عائشة رضي الله عنها", "قال رسول الله صلى الله عليه وسلم يوما", "ترى ما لا ارى", False)]),
    dict(id="fatima", group="women", name="فاطمة بنت محمد ﷺ", laqab="سيدة نساء أهل الجنة",
         intro=[("t", 8650, "فاطمة الزهراء", "جاوزت العشرين بقليل")],
         v=[("b", 3714, "المسور بن مخرمة رضي الله عنهما", "فاطمه بضعه مني", "اغضبني", True),
            ("b", 3624, "عائشة رضي الله عنها", "فسالتها فقالت اسر الي", "فضحكت لذلك", False)]),
]

# آل بيت النبي ﷺ وأزواجه: كل واحد منهم في ترجمته أو تعريفه ما يدل على ذلك
# («الهاشمي»، «عم النبي»، «بنت رسول الله»، «أم المؤمنين»، «زوج النبي»…)
BAYT = {"ali", "abbas", "hamza", "jafar", "hasan", "husain", "ibn_abbas", "fatima", "khadija", "aisha",
        "sawda", "hafsa", "umm_salama", "zainab_jahsh", "juwairiya", "safiyya", "umm_hani",
        "t4661", "t3251", "t5407", "t1904", "t8588", "t8688", "t8629"}

GROUPS = [
    ("ten", "العشرة المبشرون بالجنة"),
    ("sahaba", "من الصحابة"),
    ("women", "الصحابيات"),
]


RUMUZ = {"ع", "خ", "م", "د", "ت", "س", "ق", "بخ", "خت", "عخ", "ر", "ي", "مد", "قد", "كن", "كد", "ل", "فق", "سي", "تم", "عس", "ص", "ز", "٤", "تمييز"}


def taqrib_entries(path):
    """ترجمات التقريب: {الرقم: النص} بلا رقم الترجمة ولا رموز من أخرج له"""
    out = {}
    for line in open(path, encoding="utf8").read().split("\n"):
        m = re.match(r"^([٠-٩]+)- (.*)$", line.strip())
        if not m:
            continue
        words = m.group(2).split()
        while words and words[-1] in RUMUZ:
            words.pop()
        out[int(m.group(1).translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))] = " ".join(words)
    return out


def tidy_taqrib(t):
    t = t.replace("ففيهما [ففيها]", "ففيها").replace("[سنة]", "سنة")
    t = re.sub(r"\[([^\]]+)\]", r"(\1)", t)  # زيادات المحقق بين معقوفين
    # «ابن» بين اسمين تُكتب «بن»، إلا «وهو ابن…» و«ابن عم» و«ابن ثلاث…»
    t = re.sub(r"(?<!وهو)(?<!قيل)(?<!أو)(?<!قال)(?<!زوج)(?<!حضر)(?<!صحابي)(?<!العامري) ابن (?!عم |ثلاث|ثمان|بضع)", " بن ", t)
    return t


def full_taqrib(num, taq):
    """الترجمة كاملة بلفظها، ويُحذف منها ضبط الحروف فقط ويُعلَّم بـ «…»"""
    t = taq[num]
    for p in DROP.get(num, []):
        assert t.count(p) == 1, (num, p)
        t = t.replace(p, "…")
    t = re.sub(r"\s*…\s*", " … ", tidy_taqrib(expand_ligatures(t))).strip()
    t = re.sub(r"\s+", " ", t).rstrip(" .،")
    return t + ".", f"تقريب التهذيب لابن حجر ({str(num).translate(AR)})"


def intro_of(spec, taq, rdir, rcache, books=None):
    parts, refs = [], []
    for item in spec:
        kind, where, st, en = item
        if kind in BOOKS and kind != "t":  # مقطع من حديث، لمن ليست له ترجمة في التقريب («t» هنا التقريب)
            h = books[kind][where]
            parts.append(cut(h["text"], st, en).rstrip("."))
            n = str(int(float(h["arabicnumber"]))) if kind == "m" else str(h["hadithnumber"])
            ref = f"{BOOKS[kind][1]} ({n.translate(AR)})"
        elif kind == "t":
            parts.append(cut(tidy_taqrib(taq[where]), tidy_taqrib(" " + st).strip(), tidy_taqrib(" " + en).strip()).rstrip("."))
            ref = f"تقريب التهذيب لابن حجر ({str(where).translate(AR)})"
        else:
            if where not in rcache:
                rcache[where] = raheeq_pages(rdir, where)
            parts.append(raheeq_cut(rcache[where], st, en).rstrip("."))
            ref = "الرحيق المختوم"
        if ref not in refs:
            refs.append(ref)
    text = parts[0]
    for x in parts[1:]:
        text += " " + (x if x.startswith("…") else "… " + x)
    return text + ".", "، ".join(refs)


def load(d):
    books = {}
    for k, (f, _) in BOOKS.items():
        books[k] = {h["hadithnumber"]: h for h in json.load(open(os.path.join(d, f), encoding="utf8"))["hadiths"]}
    return books


def ref_of(book, h, narr):
    if book == "m":
        n = str(int(float(h["arabicnumber"])))
    else:
        n = str(h["hadithnumber"])
    return f"عن {narr}، {BOOKS[book][1]} ({n.translate(AR)}){NOTE.get(book, '')}"


def main(d, taqrib_path, rdir):
    books = load(d)
    taq = taqrib_entries(taqrib_path)
    rcache = {}
    out = []
    for c in C:
        virtues = []
        for book, n, narr, st, en, say in c["v"]:
            h = books[book][n]
            virtues.append({"text": cut(h["text"], st, en, say), "ref": ref_of(book, h, narr)})
        g = "f" if c["group"] == "women" else "m"
        num = next((w for k, w, *_ in c["intro"] if k == "t"), None)
        item = {"id": c["id"], "group": c["group"], "gender": g, "name": c["name"], "laqab": c["laqab"],
                "intro": None, "introRef": None, "virtues": virtues, "tags": [], "_src": taq.get(num, "")}
        item["intro"], item["introRef"] = intro_of(c["intro"], taq, rdir, rcache, books)
        out.append(item)
    ten = [c for c in out if c["group"] == "ten"]
    assert len(ten) == 10, len(ten)

    # المميَّزون: لهم فضائل، ثم الباقون أبجدياً
    for c in FEATURED:
        virtues = []
        for book, n, narr, st, en, say in c["v"]:
            h = books[book][n]
            virtues.append({"text": cut(h["text"], st, en, say), "ref": ref_of(book, h, narr)})
        if "t" in c:
            intro, iref = full_taqrib(c["t"], taq)
        else:
            intro, iref = intro_of(c["intro"], taq, rdir, rcache, books)
        out.append({"id": c["id"], "group": "women" if c["g"] == "f" else "sahaba", "gender": c["g"],
                    "name": c["name"], "laqab": c["laqab"], "intro": intro, "introRef": iref,
                    "virtues": virtues, "tags": list(c.get("tags", [])), "_src": taq.get(c.get("t"), "")})
    rest = []
    for num, name, g in LISTED:
        intro, iref = full_taqrib(num, taq)
        rest.append({"id": f"t{num}", "group": "women" if g == "f" else "sahaba", "gender": g, "name": name,
                     "laqab": "", "intro": intro, "introRef": iref, "virtues": [], "tags": [], "_src": taq[num]})
    rest.sort(key=lambda c: re.sub(r"^(ال|أبو |أم |ابن )", "", norm(c["name"])))
    out += rest
    ids = [c["id"] for c in out]
    assert len(ids) == len(set(ids)), "معرّف مكرر"

    # التصنيفات: من نص الترجمة نفسه (الأنصار والمهاجرون)، وآل البيت وأمهات المؤمنين بقائمة محددة
    for c in out:
        src = norm(c["_src"] + " " + c["intro"])
        tags = set(c["tags"])
        if c["id"] in BAYT:
            tags.add("bayt")
        if c["group"] == "ten":  # العشرة المبشرون كلهم من المهاجرين القرشيين
            tags.add("muhajir")
        if re.search(r"الانصاري|الانصاريه|انصاري|الخزرجي|الخزرجيه|الاوسي|الاوسيه|النجاري|النجاريه|الساعدي", src):
            tags.add("ansar")
        elif re.search(r"هاجر|المهاجر|هجرت|الهجرتين|السابقين الاولين|السابقين الي الاسلام", src):
            tags.add("muhajir")
        c["tags"] = [t for t in ("bayt", "muhajir", "ansar") if t in tags]
        del c["_src"]

    # حديث العشرة: نص الترمذي، والتحقق أن الأسماء العشرة كلها فيه وفي القائمة
    t = books["t"][3747]
    ten_text = cut(t["text"], "ابو بكر في الجنه", "ابو عبيده بن الجراح في الجنه", True)
    for key in ["ابو بكر", "عمر", "عثمان", "علي", "طلحه", "الزبير", "عبد الرحمن بن عوف", "سعد", "سعيد", "ابو عبيده"]:
        assert key in norm(ten_text), key
    ten_hadith = {"text": ten_text, "ref": ref_of("t", t, "عبد الرحمن بن عوف رضي الله عنه")}

    hero = books["b"][3673]
    hero_text = cut(hero["text"], "لا تسبوا اصحابي", "ولا نصيفه", True)

    ids = " | ".join(f'"{g}"' for g, _ in GROUPS)
    groups = [{"id": g, "title": t} for g, t in GROUPS]
    ts = f'''/**
 * الصحابة رضي الله عنهم: مولَّدة من scripts/gen_companions.py، لا تعدّلها يدوياً.
 * نصوص الفضائل منقولة حرفياً من البخاري ومسلم وأبي داود والترمذي، والتعريف من «تقريب التهذيب» لابن حجر (وخديجة من «الرحيق المختوم»).
 * التعريف هو دليل الصحبة: نص ابن حجر على صحبته، ومن ليس في التقريب (حمزة ومصعب) فدليله من الصحيحين.
 */
export type CompanionGroup = {ids};

export interface CompanionVirtue {{
  text: string;
  ref: string;
}}

export type CompanionTag = "bayt" | "muhajir" | "ansar";

export interface Companion {{
  id: string;
  group: CompanionGroup;
  gender: "m" | "f";
  /** التصنيف للفلترة: آل البيت وأمهات المؤمنين، المهاجرون، الأنصار */
  tags: CompanionTag[];
  name: string;
  laqab: string;
  intro: string;
  introRef: string;
  virtues: CompanionVirtue[];
}}

export const COMPANION_GROUPS: {{ id: CompanionGroup; title: string }}[] = {json.dumps(groups, ensure_ascii=False, indent=2)};

export const COMPANIONS_HERO: CompanionVirtue = {json.dumps({"text": hero_text, "ref": ref_of("b", hero, "أبي سعيد الخدري رضي الله عنه")}, ensure_ascii=False, indent=2)};

export const TEN_PROMISED_HADITH: CompanionVirtue = {json.dumps(ten_hadith, ensure_ascii=False, indent=2)};

export const COMPANIONS: Companion[] = {json.dumps(out, ensure_ascii=False, indent=2)};
'''
    open(os.path.join(ROOT, "src/data/companionsData.ts"), "w", encoding="utf8", newline="\n").write(ts)
    print("ok", len(out), sum(len(c["virtues"]) for c in out))


if __name__ == "__main__":
    main(*sys.argv[1:4])
