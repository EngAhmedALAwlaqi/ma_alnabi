"""
يولّد قائمة «آية اليوم» (DAILY_VERSES) في src/data/dailyContent.ts من ملفات منزّلة:
- نص الآية: الرسم العثماني من Tanzil عبر api.alquran.cloud (edition: quran-uthmani)
- التفسير: «التفسير الميسر» (مجمع الملك فهد) عبر api.quran.com (tafsir 16)،
  مع مطابقته بنسخة alquran.cloud (ar.muyassar) والتوقف إذا اختلفتا كثيراً.

التنزيل (مرة وحدة، في مجلد مستقل):
  curl "https://api.alquran.cloud/v1/ayah/<s:a>/editions/quran-uthmani,ar.muyassar" -o a_<s>_<a>.json
  curl "https://api.quran.com/api/v4/tafsirs/16/by_ayah/<s:a>" -o q_<s>_<a>.json

usage: python scripts/gen_daily_verses.py <download_dir>
"""
import difflib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = os.path.join(ROOT, "src", "data", "dailyContent.ts")

# آيات عن النبي ﷺ، بالترتيب اللي تظهر فيه
KEYS = [
    "33:56", "68:4", "33:21", "21:107", "3:31", "9:128", "3:159", "3:164", "33:40", "33:45",
    "48:29", "94:4", "93:5", "108:1", "4:80", "49:2", "33:6", "34:28", "3:144", "53:3",
    "48:8", "62:2", "4:65", "8:33", "17:1", "5:67", "9:40", "48:1", "3:132", "36:3",
]
SURAH = {
    3: "آل عمران", 4: "النساء", 5: "المائدة", 8: "الأنفال", 9: "التوبة", 17: "الإسراء", 21: "الأنبياء",
    33: "الأحزاب", 34: "سبأ", 36: "يس", 48: "الفتح", 49: "الحجرات", 53: "النجم", 62: "الجمعة",
    68: "القلم", 93: "الضحى", 94: "الشرح", 108: "الكوثر",
}
AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")

def words(s: str):
    s = re.sub(r"<[^>]+>", "", s)
    s = re.sub(r"[ً-ٰٟۖ-ۭـ]", "", s)
    s = re.sub(r"[أإآٱ]", "ا", s).replace("ة", "ه").replace("ى", "ي")
    return re.sub(r"[^ء-ي ]", " ", s).split()

def main(d: str):
    out = []
    for k in KEYS:
        f = k.replace(":", "_")
        a = json.load(open(os.path.join(d, f"a_{f}.json"), encoding="utf8"))["data"]
        q = json.load(open(os.path.join(d, f"q_{f}.json"), encoding="utf8"))["tafsir"]
        quran, muy_alt = a[0], a[1]
        assert quran["edition"]["identifier"] == "quran-uthmani" and muy_alt["edition"]["identifier"] == "ar.muyassar", k
        assert q["resource_id"] == 16 and f"{k}" in q["verses"], k
        s, n = map(int, k.split(":"))
        assert quran["surah"]["number"] == s and quran["numberInSurah"] == n, k
        tafsir = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", q["text"])).strip()
        ratio = difflib.SequenceMatcher(None, words(tafsir), words(muy_alt["text"])).ratio()
        assert ratio > 0.95, f"{k}: نسختا التفسير الميسر مختلفتان ({ratio:.2f})"
        text = quran["text"].strip()
        if s != 1 and n == 1:
            # alquran.cloud يلصق البسملة بأول آية في السورة؛ نشيل أول ٤ كلمات بعد التأكد إنها البسملة
            w = text.split(" ")
            assert words(" ".join(w[:4])) == ["بسم", "الله", "الرحمن", "الرحيم"], k
            text = " ".join(w[4:])
        out.append({"ref": f"{SURAH[s]} {str(n).translate(AR)}", "text": f"﴿{text}﴾", "tafsir": tafsir})

    src = open(TARGET, encoding="utf8").read()
    start = src.index("export const DAILY_VERSES: DailyVerse[] = [")
    end = src.index("];", start) + 2
    body = "export const DAILY_VERSES: DailyVerse[] = " + json.dumps(out, ensure_ascii=False, indent=2) + ";"
    src = src[:start] + body + src[end:]
    open(TARGET, "w", encoding="utf8", newline="\n").write(src)
    print("ok", len(out))

if __name__ == "__main__":
    main(sys.argv[1])
