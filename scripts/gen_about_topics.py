"""
يبني src/data/aboutTopics.ts: يوم في حياة النبي ﷺ، المعجزات، تعامله مع أهله، الدبلوماسية النبوية.
كل نص يُقص حرفياً من مصدره ويُتحقق منه:
  الحديث: hadith-api (البخاري، مسلم بترقيم فؤاد عبد الباقي، أبو داود، الترمذي)
  القرآن: الرسم العثماني (uthmani.json)
  السيرة: «الرحيق المختوم» (صفحات usul.ai محفوظة نصاً t<رقم>.txt)

    python -I -X utf8 scripts/gen_about_topics.py <مجلد الحديث> <مجلد الرحيق> <uthmani.json>
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
MARKS = re.compile("[ً-ٰٟـۖ-ۭ]")
SKIP = '،,.؛:"«»()‏'
SURAH = {4: "النساء", 8: "الأنفال", 17: "الإسراء", 33: "الأحزاب", 48: "الفتح", 54: "القمر"}
BOOKS = {
    "b": ("ara-bukhari.json", "صحيح البخاري", ""),
    "m": ("muslim.json", "صحيح مسلم", ""),
    "d": ("ara-abudawud.json", "سنن أبي داود", "، وصححه الألباني"),
    "t": ("ara-tirmidhi.json", "جامع الترمذي", "، وصححه الألباني"),
}


def norm(x):
    return MARKS.sub("", x).translate(str.maketrans("أإآٱىة", "اااايه"))


def locate(text, start, end):
    keep, flat = [], []
    for i, ch in enumerate(text):
        c = norm(ch)
        if c.strip() and c not in SKIP:
            keep.append(i)
            flat.append(c)
    flat = "".join(flat)
    st = "".join(c for c in norm(start) if c.strip() and c not in SKIP)
    en = "".join(c for c in norm(end) if c.strip() and c not in SKIP)
    a = flat.find(st)
    assert a >= 0, f"البداية مو موجودة: {start}"
    b = flat.find(en, a)
    assert b >= 0, f"النهاية مو موجودة: {end}"
    i, j = keep[a], keep[b + len(en) - 1] + 1
    while j < len(text) and MARKS.match(text[j]):
        j += 1
    return i, j


def finish(out):
    out = re.sub(r"\s+([.،:؛])", r"\1", out).strip().rstrip("،").strip()
    if out.count("«") > out.count("»"):
        out += "»"
    if not out.endswith((".", "»", "﴾")):
        out += "."
    return out


def hadith_cut(text, start, end, say=False):
    i, j = locate(text, start, end)
    out = text[i:j].replace("‏", "")
    out = re.sub(r"\s+", " ", out).strip().replace("صلى الله عليه وسلم", "ﷺ")
    for a, b in (("اهل", "مكه"), ("رجلا", "دخل"), ("اشهد", "بدرا")):  # فواصل زائدة في النسخة الرقمية
        fuzzy = lambda w: "".join({"ا": "[اأإآ]", "ه": "[هة]"}.get(c, c) + "[\u064B-\u065F\u0670]*" for c in w)
        out = re.sub(f"({fuzzy(a)})، ({fuzzy(b)})", r"\1 \2", out)
    if say:
        out = out.replace('"', "").strip(" .،")
        return f"قال رسول الله ﷺ: «{re.sub(r'\s+', ' ', out)}»."
    if out.count('"') % 2:
        out += '"'
    out = re.sub(r'"\s*(.*?)\s*"', r"«\1»", out)
    if re.match(r"^(وَ|فَ|ثُمَّ)", out):
        out = "… " + out
    return finish(out)


def raheeq_cut(text, start, end):
    i, j = locate(text, start, end)
    if i > 0 and text[i - 1] == "«":
        i -= 1  # علامة الاقتباس قبل البداية
    out = re.sub(r"\s+", " ", text[i:j]).strip()
    if i > 0 and text[i - 1] != "\n":
        out = "… " + out
    return finish(out)


# ── الرحيق: نص الصفحات بين رأس الصفحة وتذييلها، مع حذف الحواشي
LIGATURES = {"﵇": "عليه الصلاة والسلام", "﵀": "رحمه الله", "﵁": "رضي الله عنه", "﵂": "رضي الله عنها", "﵃": "رضي الله عنهم", "﵄": "رضي الله عنهما", "﷿": "عز وجل"}  # رموز الترضي والتصلية تُكتب كلمات


def expand_ligatures(s):
    for k, v in LIGATURES.items():
        s = s.replace(k, v)
    return s


def raheeq_pages(d, pages):
    parts = []
    for n in pages:
        t = open(os.path.join(d, f"t{n}.txt"), encoding="utf8").read()
        i = t.find("RegionsIndia")
        j = t.find("CopyShareAsk", i)
        assert i > 0 and j > 0, n
        body = re.sub(r"\n\d+ / \d+\s*$", "", t[i + len("RegionsIndia"):j].strip()).strip()
        parts.append(body)
    s = ""
    for p in parts:  # الصفحة التي تنتهي وسط جملة تُوصل بما بعدها
        s = (s + (" " if s and not re.search(r"[.:»)]\s*$", s) else "\n") + p) if s else p
    s = "\n".join(l for l in s.split("\n") if not re.match(r"^\(\d+\)", l.strip()))
    s = re.sub(r"\s*«\d+»", "", s)
    return expand_ligatures(s)


def terms(text, after, count):
    """البنود المرقمة (١- …) بعد عنوان معيّن"""
    seg = text[text.find(after):]
    out = []
    for k in range(1, count + 1):
        m = re.search(rf"(?m)^{str(k).translate(AR)}\s*-\s*(.+)$", seg)
        assert m, (after, k)
        out.append(finish(re.sub(r"\s+", " ", m.group(1)).replace("- ﷺ", " ﷺ")))
    return out


# ── المواد
# دليل: ("b"|"m"|"d"|"t", رقم الحديث في النسخة، الراوي، بداية، نهاية[, say]) أو ("q", سورة، من، إلى) أو ("r", صفحات، بداية، نهاية، المصدر)
DAY = [
    ("qiyam", "قبيل الفجر", "قيام الليل", [("b", 4837, "عائشة رضي الله عنها", "كان يقوم من الليل", "عبدا شكورا")]),
    ("fajr", "الفجر", "ركعتا الفجر", [("b", 1163, "عائشة رضي الله عنها", "لم يكن النبي", "على ركعتي الفجر"),
                                       ("m", 1688, "عائشة رضي الله عنها", "ركعتا الفجر خير", "وما فيها", True)]),
    ("after_fajr", "بعد الفجر", "الجلوس في المصلى حتى تطلع الشمس", [("m", 1526, "جابر بن سمرة رضي الله عنه", "كان اذا صلى الفجر", "تطلع الشمس حسنا")]),
    ("duha", "الضحى", "صلاة الضحى", [("m", 1665, "عائشة رضي الله عنها", "كان رسول الله صلى الله عليه وسلم يصلي الضحى", "ما شاء الله")]),
    ("home", "في بيته", "في خدمة أهله", [("b", 676, "الأسود بن يزيد", "سالت عائشه", "خرج الى الصلاه")]),
    ("dhuhr", "الظهر", "أربع قبل الظهر", [("b", 1182, "عائشة رضي الله عنها", "كان لا يدع", "قبل الغداه")]),
    ("asr", "بعد العصر", "يدخل على أهله", [("b", 5216, "عائشة رضي الله عنها", "كان رسول الله صلى الله عليه وسلم اذا انصرف من العصر", "من احداهن")]),
    ("isha", "العشاء", "يكره النوم قبلها والحديث بعدها", [("b", 547, "أبي برزة الأسلمي رضي الله عنه", "وكان يستحب ان يؤخر العشاء", "والحديث بعدها")]),
    ("sleep", "عند النوم", "يقرأ المعوذات ويمسح بهما جسده", [("b", 5017, "عائشة رضي الله عنها", "كان اذا اوى الى فراشه", "ثلاث مرات")]),
]

MIRACLES = [
    ("quran", "القرآن الكريم", "المعجزة الباقية", [("q", 17, 88, 88)]),
    ("isra", "الإسراء", "من المسجد الحرام إلى المسجد الأقصى", [("q", 17, 1, 1)]),
    ("moon", "انشقاق القمر", "آية رآها أهل مكة", [("q", 54, 1, 2), ("b", 3868, "أنس بن مالك رضي الله عنه", "ان اهل مكه", "حراء بينهما")]),
    ("water", "نبع الماء من بين أصابعه", "يوم الحديبية", [("b", 3576, "جابر بن عبد الله رضي الله عنهما", "عطش الناس يوم الحديبيه", "فشربنا وتوضانا")]),
    ("tasbih", "تسبيح الطعام", "كانوا يسمعونه وهو يؤكل", [("b", 3579, "عبد الله بن مسعود رضي الله عنه", "فلقد رايت الماء ينبع", "وهو يؤكل")]),
    ("jidh", "حنين الجذع", "بكى شوقاً إلى الذكر", [("b", 3584, "جابر بن عبد الله رضي الله عنهما", "كان يقوم يوم الجمعه", "من الذكر عندها")]),
    ("food", "تكثير الطعام يوم الخندق", "شبع الجيش من طعام قليل", [("b", 4101, "جابر بن عبد الله رضي الله عنهما", "فقام المهاجرون والانصار", "وبقي بقيه")]),
    ("rain", "إجابة دعائه بالسقيا", "على منبر الجمعة", [("b", 1013, "أنس بن مالك رضي الله عنه", "ان رجلا دخل يوم الجمعه", "ثم امطرت")]),
]

FAMILY = [
    ("wives", "مع زوجاته", "المودة والوفاء وحسن العشرة", [
        ("best", "خيركم لأهله", [("t", 3895, "عائشة رضي الله عنها", "خيركم خيركم لاهله", "خيركم لاهلي", True)]),
        ("khadija", "وفاؤه لخديجة بعد موتها", [("b", 3818, "عائشة رضي الله عنها", "ما غرت على احد", "وكان لي منها ولد")]),
        ("race", "يسابق عائشة في السفر", [("d", 2578, "عائشة رضي الله عنها", "فسابقته فسبقته", "بتلك السبقه")]),
        ("cup", "يشرب من موضع فمها", [("m", 692, "عائشة رضي الله عنها", "كنت اشرب وانا حائض", "فيشرب")]),
        ("habasha", "يسترها وهي تنظر إلى لعب الحبشة", [("b", 454, "عائشة رضي الله عنها", "لقد رايت رسول الله", "الى لعبهم")]),
        ("jealousy", "حلمه عند الغيرة", [("b", 5225, "أنس بن مالك رضي الله عنه", "كان النبي صلى الله عليه وسلم عند بعض نسائه", "كسرت فيه")]),
    ]),
    ("children", "مع أبنائه وأحفاده", "الرحمة والتقبيل والإكرام", [
        ("kiss", "تقبيل الحسن: من لا يرحم لا يرحم", [("b", 5997, "أبي هريرة رضي الله عنه", "قبل رسول الله", "لا يرحم")]),
        ("umama", "يحمل حفيدته أمامة في الصلاة", [("b", 516, "أبي قتادة الأنصاري رضي الله عنه", "كان يصلي وهو حامل امامه", "قام حملها")]),
        ("fatima", "إكرامه فاطمة إذا دخلت عليه", [("d", 5217, "عائشة رضي الله عنها", "كانت اذا دخلت عليه", "في مجلسه")]),
    ]),
    ("house", "في بيته", "التواضع ومشاركة أهله", [
        ("service", "في مهنة أهله", [("b", 676, "الأسود بن يزيد", "سالت عائشه", "خرج الى الصلاه")]),
        ("food", "ما عاب طعاماً قط", [("b", 3563, "أبي هريرة رضي الله عنه", "ما عاب النبي", "والا تركه")]),
    ]),
    ("servants", "مع خدمه", "عشر سنين بلا كلمة عتاب", [
        ("anas", "ما قال لأنس: أفّ", [("b", 6038, "أنس بن مالك رضي الله عنه", "خدمت النبي", "الا صنعت")]),
        ("brothers", "إخوانكم خولكم", [("b", 30, "أبي ذر رضي الله عنه", "اخوانكم خولكم", "فاعينوهم", True)]),
        ("visit", "يعود غلامه إذا مرض", [("b", 1356, "أنس بن مالك رضي الله عنه", "كان غلام يهودي", "من النار")]),
    ]),
]

R_PACT, R_HUD, R_LET = (170, 171), (305, 306, 307), tuple(range(313, 323))
DIPLOMACY = [
    ("treaties", "المعاهدات", "عهود مكتوبة حفظت الأمن والحقوق", [
        dict(id="madina", title="المعاهدة مع يهود المدينة", meta="بعد الهجرة إلى المدينة",
             lead=(R_PACT, "فعقد معهم رسول الله", "أو المصادرة والخصام"),
             terms=(R_PACT, "بنود المعاهدة", 12), src="الرحيق المختوم، نقلاً عن سيرة ابن هشام", ev=[]),
        dict(id="hudaybiya", title="صلح الحديبية", meta="ذو القعدة ٦ هـ",
             lead=(R_HUD, "وعرفت قريش حراجة الموقف", "قواعد الصلح وهي هذه"),
             terms=(R_HUD, "إبرام الصلح وبنوده", 4), src="الرحيق المختوم",
             ev=[("b", 2731, "المسور بن مخرمة ومروان", "ثم قال هذا ما قاضى", "الا رددته الينا"), ("q", 48, 1, 1)]),
    ]),
    ("letters", "الرسائل إلى الملوك", "بعد الحديبية، يدعوهم إلى الإسلام", [
        dict(id="overview", title="كتب إلى كل جبار يدعوه إلى الله", meta="أواخر ٦ هـ وأول ٧ هـ",
             ev=[("m", 4609, "أنس بن مالك رضي الله عنه", "كتب الى كسرى", "يدعوهم الى الله تعالى"),
                 ("b", 65, "أنس بن مالك رضي الله عنه", "فقيل له انهم لا يقرءون", "نقشه محمد رسول الله")]),
        dict(id="heraclius", title="إلى هرقل عظيم الروم", meta="حمله دحية بن خليفة الكلبي",
             ev=[("b", 7, "عبد الله بن عباس عن أبي سفيان رضي الله عنهم", "ثم دعا بكتاب رسول الله", "بانا مسلمون")]),
        dict(id="kisra", title="إلى كسرى عظيم فارس", meta="حمله عبد الله بن حذافة السهمي",
             ev=[("b", 4424, "عبد الله بن عباس رضي الله عنهما", "بعث بكتابه الى كسرى", "كل ممزق")]),
        dict(id="muqawqis", title="إلى المقوقس عظيم القبط", meta="حمله حاطب بن أبي بلتعة",
             ev=[("r", R_LET, "بسم الله الرحمن الرحيم من محمد عبد الله ورسوله إلى المقوقس", "فقولوا اشهدوا بأنا مسلمون", "الرحيق المختوم")]),
        dict(id="najashi", title="إلى النجاشي ملك الحبشة", meta="حمله عمرو بن أمية الضمري",
             ev=[("r", R_LET, "وهذا النجاشي اسمه أصحمة", "في المحرم سنة سبع من الهجرة", "الرحيق المختوم")]),
    ]),
    ("principles", "مبادئ ثابتة", "قواعد من هديه ﷺ في العلاقات", [
        dict(id="wafa", title="الوفاء بالعهد ولو شقّ", meta="",
             ev=[("m", 4639, "حذيفة بن اليمان رضي الله عنه", "ما منعني ان اشهد بدرا", "ونستعين الله عليهم"),
                 ("r", R_HUD, "يا أبا جندل أصبر واحتسب", "فلا نغدر بهم", "الرحيق المختوم")]),
        dict(id="rusul", title="الرسل لا تُقتل", meta="",
             ev=[("d", 2762, "عبد الله بن مسعود رضي الله عنه", "فاستتابهم غير ابن النواحه", "لضربت عنقك")]),
        dict(id="wufud", title="إكرام الوفود", meta="",
             ev=[("b", 3053, "عبد الله بن عباس رضي الله عنهما", "واجيزوا الوفد", "كنت اجيزهم", True)]),
        dict(id="salm", title="الجنوح إلى السلم", meta="", ev=[("q", 8, 61, 61)]),
    ]),
]


class Src:
    def __init__(self, hd, rd, up):
        self.books = {k: {h["hadithnumber"]: h for h in json.load(open(os.path.join(hd, f), encoding="utf8"))["hadiths"]}
                      for k, (f, _, _) in BOOKS.items()}
        self.U = json.load(open(up, encoding="utf-8-sig"))["data"]["surahs"]
        self.rd = rd
        self.pages = {}

    def raheeq(self, pages):
        if pages not in self.pages:
            self.pages[pages] = raheeq_pages(self.rd, pages)
        return self.pages[pages]

    def ev(self, e):
        if e[0] == "q":
            _, s, a1, a2 = e
            ay = []
            for x in self.U[s - 1]["ayahs"]:
                if a1 <= x["numberInSurah"] <= a2:
                    t = x["text"].replace("﻿", "")
                    if x["numberInSurah"] == 1 and s not in (1, 9) and norm(t).startswith("بسم"):
                        t = " ".join(t.split()[4:])  # البسملة مدموجة في أول آية من السورة
                    ay.append(t.replace("۞ ", "").strip())
            rng = str(a1).translate(AR) + ("" if a1 == a2 else "–" + str(a2).translate(AR))
            return {"kind": "quran", "text": "﴿" + " ۝ ".join(ay) + "﴾", "ref": f"سورة {SURAH[s]}: {rng}"}
        if e[0] == "r":
            _, pages, st, en, src = e
            return {"kind": "seerah", "text": raheeq_cut(self.raheeq(pages), st, en), "ref": src}
        book, n, narr, st, en, *say = e
        h = self.books[book][n]
        num = str(int(float(h["arabicnumber"]))) if book == "m" else str(h["hadithnumber"])
        text = hadith_cut(h["text"], st, en, bool(say and say[0]))
        _, name, note = BOOKS[book]
        return {"kind": "hadith", "text": text, "ref": f"عن {narr}، {name} ({num.translate(AR)}){note}"}


def main(hd, rd, up):
    S = Src(hd, rd, up)
    day = [{"id": i, "time": t, "title": ti, "evidence": [S.ev(e) for e in evs]} for i, t, ti, evs in DAY]
    miracles = [{"id": i, "title": t, "meta": m, "evidence": [S.ev(e) for e in evs]} for i, t, m, evs in MIRACLES]
    family = [{"id": i, "title": t, "subtitle": sub,
               "entries": [{"id": ei, "title": et, "evidence": [S.ev(e) for e in evs]} for ei, et, evs in ents]}
              for i, t, sub, ents in FAMILY]
    diplomacy = []
    for sid, st, sub, ents in DIPLOMACY:
        out = []
        for d in ents:
            item = {"id": d["id"], "title": d["title"], "meta": d["meta"]}
            if "lead" in d:
                pages, a, b = d["lead"]
                item["lead"] = raheeq_cut(S.raheeq(pages), a, b)
                pages, after, cnt = d["terms"]
                item["terms"] = terms(S.raheeq(pages), after, cnt)
                item["source"] = d["src"]
            item["evidence"] = [S.ev(e) for e in d["ev"]]
            out.append(item)
        diplomacy.append({"id": sid, "title": st, "subtitle": sub, "entries": out})

    ts = f'''/**
 * يوم في حياته ﷺ، المعجزات، تعامله مع أهله، الدبلوماسية: مولَّدة من scripts/gen_about_topics.py، لا تعدّلها يدوياً.
 * الأحاديث بلفظها من البخاري ومسلم (وأبي داود والترمذي فيما صححه الألباني)، والآيات بالرسم العثماني،
 * ونصوص السيرة من «الرحيق المختوم» بلفظها.
 */
export interface TopicEvidence {{
  kind: "quran" | "hadith" | "seerah";
  text: string;
  ref: string;
}}

export interface DayMoment {{
  id: string;
  time: string;
  title: string;
  evidence: TopicEvidence[];
}}

export interface TopicEntry {{
  id: string;
  title: string;
  meta?: string;
  lead?: string;
  terms?: string[];
  source?: string;
  evidence: TopicEvidence[];
}}

export interface TopicSection {{
  id: string;
  title: string;
  subtitle: string;
  entries: TopicEntry[];
}}

export const DAY_IN_LIFE: DayMoment[] = {json.dumps(day, ensure_ascii=False, indent=2)};

export const MIRACLES: TopicEntry[] = {json.dumps(miracles, ensure_ascii=False, indent=2)};

export const FAMILY_SECTIONS: TopicSection[] = {json.dumps(family, ensure_ascii=False, indent=2)};

export const DIPLOMACY_SECTIONS: TopicSection[] = {json.dumps(diplomacy, ensure_ascii=False, indent=2)};
'''
    open(os.path.join(ROOT, "src/data/aboutTopics.ts"), "w", encoding="utf8", newline="\n").write(ts)
    n = len(day) + len(miracles) + sum(len(s["entries"]) for s in family + diplomacy)
    print("ok", n)


if __name__ == "__main__":
    main(*sys.argv[1:4])
