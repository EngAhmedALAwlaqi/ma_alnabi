"""
يبني src/data/sunanDuas.ts من نصوص «رياض الصالحين» الموجودة في التطبيق (src/data/riyadh/books).
كل نص يُنقل حرفياً، والسكربت يتأكد أن الاقتباس والتخريج موجودان في الحديث نفسه.

    python -I -X utf8 scripts/gen_sunan_duas.py
"""
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")

H = {}
for f in glob.glob(os.path.join(ROOT, "src/data/riyadh/books/b*.json")):
    for h in json.load(open(f, encoding="utf8"))["hadiths"]:
        H[h["n"]] = h


def full(n):
    h = H[n]
    return (h["t"] + " " + h.get("s", "")).strip()


def norm(x):
    x = re.sub("[ً-ٰٟۖ-ۭـ]", "", x)
    return re.sub(r"\s+", " ", x.translate(str.maketrans("أإآٱىة", "اااايه"))).strip()


def quote(n, q):
    """يرجع اقتباس «…» من نص الحديث نفسه (حرفياً من الكتاب)، والمطلوب يُطابَق بعد إزالة التشكيل"""
    want = norm(q.strip("«»"))
    for m in re.finditer(r"«([^»]+)»", H[n]["t"]):
        if norm(m.group(1)).startswith(want[:25]):
            got = m.group(0)
            assert norm(got.strip("«»")) == want, f"{n}: الاقتباس يختلف عن الكتاب: {got} / {q}"
            return got
    # جزء من كلام الراوي (بدون «»): نقصّه من نص الكتاب نفسه بعد مطابقته بلا تشكيل
    t = H[n]["t"]
    keep = [i for i, ch in enumerate(t) if norm(ch) or ch == " "]
    flat = "".join(norm(t[i]) if t[i] != " " else " " for i in keep)
    pos = flat.find(want)
    assert pos >= 0, f"{n}: الاقتباس مو في الحديث: {q[:40]}"
    a, b = keep[pos], keep[pos + len(want) - 1] + 1
    while b < len(t) and not norm(t[b]) and t[b] != " ":
        b += 1  # التشكيل اللي على آخر حرف
    return "«" + t[a:b] + "»"


def grade(n, g):
    assert g in full(n), f"{n}: التخريج «{g}» مو في الحديث"
    return f"{g}، رياض الصالحين ({str(n).translate(AR)})"


# الحديث اللي يبدأ بـ«وعنها/وعنه» يرجع للراوي في الحديث اللي قبله في الكتاب، فنكتب اسمه
NARRATOR = {1115: "عائشة رضي الله عنها", 1101: "عائشة رضي الله عنها", 1172: "عائشة رضي الله عنها",
            1452: "أبي هريرة رضي الله عنه", 1409: "أبي هريرة رضي الله عنه", 1472: "أبي هريرة رضي الله عنه"}


def named(n, t):
    m = re.match(r"^وَ?عَ?نْ?(هَا|ها|هُ|ه)\s+(رضي الله عنه\s+)?", t)
    if not m:
        return t
    assert n in NARRATOR, f"{n}: يبدأ بضمير بدون اسم الراوي"
    return f"عن {NARRATOR[n]} " + t[m.end():]


def body(n, cut=None):
    """نص الحديث بلا التخريج؛ cut يقص الروايات الإضافية بعد موضع معيّن"""
    t = H[n]["t"].strip()
    if cut:
        assert cut in t, f"{n}: {cut}"
        t = t[: t.index(cut)].strip()
    t = re.sub(r"^وَ?(?=عَ?نْ?\s)", "", t)  # «وعن» في أول الحديث → «عن»
    return named(n, t)


# ── السنن: (المعرّف، الاسم، الوقت، الأيقونة، (رقم الفضل، الاقتباس، التخريج)، [(رقم دليل، التخريج، قصّ)], رابط)
SUNAN = [
    ("rawatib", "السنن الرواتب", "مع الصلوات المفروضة", "layers-outline",
     (1097, "«مَا مِنْ عَبْدٍ مُسْلِمٍ يُصَلِّي لله تعالىٰ كُلَّ يَوْمٍ ثِنْتَيْ عَشَرَةَ رَكْعَةً تَطَوُّعاً غَيْرَ الفَرِيضَةِ، إلَّا بَنَىٰ اللهُ لهُ بَيْتاً في الجَنَّةِ ــ أَوْ ــ إلَّا بُنِيَ لَه بَيْتٌ في الجَنَّةِ»", "رواه مسلم"),
     [(1115, "رواه مسلم", None), (1100, "رواه البخاري", None)], None),
    ("fajr", "ركعتا الفجر", "قبل صلاة الفجر", "partly-sunny-outline",
     (1102, "«رَكْعَتا الفَجْرِ خَيْرٌ مِنَ الدُّنْيا وَمَا فِيهَا»", "رواه مسلم"),
     [(1101, "متفق عليه", None), (1108, "رواه مسلم", None)], None),
    ("duha", "صلاة الضحى", "من ارتفاع الشمس إلى قبيل الظهر", "sunny-outline",
     (1140, "«يصبح علىٰ كُلِّ سُلامىٰ من أحَدِكُمْ صَدَقَةٌ: فكُلُّ تحميدةٍ صَدَقةٌ، وكُلُّ تهليلَةٍ صَدَقَةٌ، وكلُّ تكبيرةٍ صَدَقَةٌ، وأمرٌ بالمَعْرُوفِ صَدَقَةٌ، ونهيٌ عَنِ المُنكَرِ صدَقَةٌ، ويُجزئ من ذلك ركعَتَان يَركَعُهُما منَ الضُّحىٰ»", "رواه مسلم"),
     [(1139, "متفق عليه", None), (1141, "رواه مسلم", None), (1143, "رواه مسلم", ". رواه مسلم")], None),
    ("witr", "صلاة الوتر", "بعد العشاء إلى طلوع الفجر", "moon-outline",
     (1134, "«اجْعَلُوا آخِرَ صَلاتِكُمْ بِاللَّيْلِ وِتْراً»", "متفقٌ عليه"),
     [(1133, "متفقٌ عليه", None), (1138, "رواه مسلم", None)], None),
    ("qiyam", "قيام الليل", "في الليل، وآخره أفضل", "star-outline",
     (1167, "«أفضلُ الصِّيامِ بعْدَ رَمَضَانَ شَهْرُ اللهِ المُحرَّمُ، وأفضلُ الصَّلاةِ بعدَ الفَريضةِ صلاةُ اللَّيلِ»", "رواه مسلم"),
     [(1160, "متفقٌ عليه", None), (1172, "متفق عليه", None)], None),
    ("tahiyya", "تحية المسجد", "عند دخول المسجد", "enter-outline",
     (1144, "«إذا دَخَلَ أَحَدُكُمُ المَسْجِدَ فَلا يَجْلِسْ حَتَّىٰ يُصَلِّيَ رَكْعَتَيْنِ»", "متفقٌ عليه"),
     [(1145, "متفق عليه", None)], None),
    ("wudu", "ركعتان بعد الوضوء", "بعد كل وضوء", "water-outline",
     (1146, None, "متفق عليه"),
     [(1146, "متفق عليه", ". متفق عليه")], None),
    ("home", "النافلة في البيت", "في كل نافلة", "home-outline",
     (1128, "«صلُّوا أيُّها النَّاسُ في بُيُوتِكُمْ، فإنَّ أفْضَلَ الصَّلاةِ صَلاةُ المَرْءِ في بَيْتِهِ إلَّا المَكْتوبة»", "متفق عليه"),
     [(1130, "رواه مسلم", None)], None),
    ("adhkar", "أذكار الصباح والمساء", "بعد الفجر وبعد العصر", "sunny",
     (1451, "«مَنْ قَالَ حين يُصبحُ وحين يُمسي: سُبْحَانَ اللهِ وبحمدِهِ مائةَ مرَّةٍ، لم يأتِ أحدٌ يومَ القيامةِ بأفضَلَ ممَّا جاء به، إلَّا أحدٌ قَالَ مثلَ مَا قَالَ أوْ زَادَ»", "رواه مسلم"),
     [(1452, "رواه مسلم", None)], "/adhkar"),
    ("dhikr", "ذكر الله في كل حين", "طوال اليوم", "leaf-outline",
     (1408, "«كلمَتَان خَفيفتان عَلَىٰ اللِّسانِ، ثقيلتان في الميزانِ، حَبيبَتَان إلىٰ الرَّحمنِ: سُبْحَانَ اللهِ وبحمدِهِ، سُبْحَانَ اللهِ العظيمِ»", "متفق عليه"),
     [(1409, "رواه مسلم", None)], None),
    ("siwak", "السواك", "عند كل صلاة وعند القيام من الليل", "brush-outline",
     (1196, "«لَوْلا أن أشُقَّ علىٰ أمَّتي، أو علىٰ النَّاس، لأمرْتُهُم بالسِّوَاك مع كُلِّ صَلاةٍ»", "متفق عليه"),
     [(1197, "متفق عليه", ". متفق عليه"), (1199, "رواه البخاري", None)], None),
]

# ── جدول الرواتب: كل خانة ومعها رقم الحديث اللي يثبتها
RAWATIB = [
    ("الفجر", "ركعتان", "", [1100]),
    ("الظهر", "أربع", "ركعتان", [1115]),
    ("العصر", "", "", []),
    ("المغرب", "", "ركعتان", [1115]),
    ("العشاء", "", "ركعتان", [1115]),
]
# المجموع ٢+٤+٢+٢+٢ = ١٢، وهو عدد حديث أم حبيبة (١٠٩٧)
assert sum({"ركعتان": 2, "أربع": 4, "": 0}[b] + {"ركعتان": 2, "": 0}[a] for _, b, a, _ in RAWATIB) == 12
for kw, n in [("أَرْبعاً", 1115), ("المَغْربَ", 1115), ("العِشَاءَ", 1115), ("الغَدَاةِ", 1100)]:
    assert kw in H[n]["t"], (kw, n)

RAWATIB_NOTES = [
    ("وقد يصلي ﷺ قبل الظهر ركعتين", 1113, "«ركعتَيْن قبلَ الظُّهرِ، ورَكْعَتَين بَعدَهَا»", "متفق عليه"),
    ("وبعد الجمعة", 1127, "«فيُصلِّي ركعتَيْن في بَيْتِهِ»", "رواه مسلم"),
    ("وأمر بأربع بعد الجمعة", 1126, "«إذَا صَلَّىٰ أَحَدُكُمُ الجُمُعَةَ، فَلْيُصَلِّ بَعْدَهَا أَرْبَعاً»", "رواه مسلم"),
    ("وقبل المغرب، وقال في الثالثة: «لمن شاء»", 1122, "«صلُّوها قبلَ المغربِ»", "رواه البخاري"),
    ("وأربع قبل العصر", 1120, "«رَحِمَ اللهُ امرأً صَلَّىٰ قَبْلَ العَصْرِ أَرْبَعاً»", "رواهُ أَبو داود، والترمذي وقالَ: حديثٌ حسنٌ"),
]

# ── أدعية النبي ﷺ: (رقم الحديث، التخريج)؛ الدعاء = أول اقتباس «…» في الحديث
DUAS = [
    (1467, "متفق عليه"), (1468, "رواه مسلم"), (1472, "رواه مسلم"), (1470, "رواه مسلم"),
    (1489, "رواه الترمذي وقال: حديث حسن"), (1476, "متفق عليه"), (1480, "متفق عليه"),
    (1475, "متفق عليه"), (1479, "رواه مسلم"), (1474, "رواه مسلم"), (1478, "رواه مسلم"),
    (1477, "رواه مسلم"), (1473, "رواه مسلم"), (1469, "رواه مسلم"), (1471, "متفق عليه"),
    (1488, "رواه الترمذي وقال: حديث حسن صحيح"), (1481, "رواه أبو داود والترمذي وقال: حديث حسن صحيح"),
    (1484, "رواه أبو داود بإسناد صحيح"), (1485, "رواه أبو داود بإسناد صحيح"),
]


def first_quote(n):
    t = H[n]["t"]
    m = re.search(r"«([^»]+)»", t)
    assert m, n
    q = m.group(1).strip()
    q = re.sub(r"^قُ?لْ?:\s*", "", q)  # «قُل: اللهم…» → «اللهم…»
    ctx = t[: m.start()].strip().rstrip(":").strip()
    return q, ctx


def ts(v):
    return json.dumps(v, ensure_ascii=False, indent=2)


def main():
    sunan = []
    for sid, title, when, icon, (fn, fq, fg), proofs, link in SUNAN:
        item = {
            "id": sid, "title": title, "when": when, "icon": icon,
            "virtue": quote(fn, fq) if fq else "",
            "virtueRef": grade(fn, fg),
            "proofs": [{"text": body(n, cut), "ref": grade(n, g)} for n, g, cut in proofs],
        }
        if link:
            item["link"] = link
        sunan.append(item)

    rawatib = [{"prayer": p, "before": b, "after": a, "refs": [str(n).translate(AR) for n in r]} for p, b, a, r in RAWATIB]
    notes = [{"label": lab, "text": quote(n, q), "ref": grade(n, g)} for lab, n, q, g in RAWATIB_NOTES]

    duas = []
    for n, g in DUAS:
        q, ctx = first_quote(n)
        duas.append({"id": n, "text": q, "context": named(n, re.sub(r"^وعن\s", "عن ", ctx)), "ref": grade(n, g)})

    out = f'''/**
 * سنن النبي ﷺ اليومية وأدعيته: مولَّدة من scripts/gen_sunan_duas.py، لا تعدّلها يدوياً.
 * كل النصوص منقولة حرفياً من «رياض الصالحين» (الموجود في التطبيق)، ومعها رقم الحديث وتخريجه كما في الكتاب.
 */
export interface SunnahProof {{
  text: string;
  ref: string;
}}

export interface Sunnah {{
  id: string;
  title: string;
  when: string;
  icon: string;
  /** قول النبي ﷺ في فضلها، وقد يكون فاضياً إذا الدليل يكفي */
  virtue: string;
  virtueRef: string;
  proofs: SunnahProof[];
  /** صفحة في التطبيق لها علاقة، مثل الأذكار */
  link?: string;
}}

export interface RawatibRow {{
  prayer: string;
  before: string;
  after: string;
  /** أرقام الأحاديث في رياض الصالحين */
  refs: string[];
}}

export interface Dua {{
  id: number;
  text: string;
  /** أول الحديث كما رواه الصحابي */
  context: string;
  ref: string;
}}

export const SUNAN: Sunnah[] = {ts(sunan)};

/** اثنتا عشرة ركعة، كما في حديث أم حبيبة (رياض الصالحين ١٠٩٧) */
export const RAWATIB: RawatibRow[] = {ts(rawatib)};

export const RAWATIB_NOTES: {{ label: string; text: string; ref: string }}[] = {ts(notes)};

export const PROPHETIC_DUAS: Dua[] = {ts(duas)};

/** سنة اليوم: تتغيّر يومياً بالترتيب */
export function getSunnahOfDay(date: Date = new Date()): Sunnah {{
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86400000);
  return SUNAN[day % SUNAN.length];
}}
'''
    open(os.path.join(ROOT, "src/data/sunanDuas.ts"), "w", encoding="utf8", newline="\n").write(out)
    print("ok", len(sunan), len(duas))


if __name__ == "__main__":
    main()
