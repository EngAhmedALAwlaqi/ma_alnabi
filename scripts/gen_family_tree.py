"""
يبني src/data/familyTreeData.ts: النسب الشريف، والوالدان ومن كفله وأرضعه، وأمهات المؤمنين، والأبناء والأحفاد.
النصوص من «الرحيق المختوم» بلفظه (فصل «نسب النبي ﷺ وأسرته» و«المولد» و«البيت النبوي»)،
والأحاديث من الصحيحين بلفظها. يستعمل أدوات gen_about_topics.py نفسها.

    python -I -X utf8 scripts/gen_family_tree.py <مجلد الحديث> <مجلد الرحيق> <uthmani.json>
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_about_topics import AR, Src, finish, locate, norm  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P_NASAB = tuple(range(37, 43))   # نسب النبي ﷺ وأسرته
P_MAWLID = tuple(range(43, 51))  # المولد وما بعده
P_KHADIJA = (49,)                # زواجه بخديجة وأولاده منها
P_HOUSE = tuple(range(427, 433)) # البيت النبوي
SRC = "الرحيق المختوم"


def r(pages, start, end):
    return ("r", pages, start, end, SRC)


def plain_cut(S, pages, start, end):
    """مقطع من الرحيق بلا علامة «…» (بداية جملة داخل فقرة مرقمة)"""
    text = S.raheeq(pages)
    i, j = locate(text, start, end)
    return finish(re.sub(r"\s+", " ", text[i:j]).strip())


CARE = [
    ("abdullah", "عبد الله بن عبد المطلب", "والده", [
        r(P_NASAB, "وكان عبد الله أحسن أولاد عبد المطلب", "وأحبهم إليه"),
        r(P_NASAB, "فبنى بها عبد الله في مكة", "وبه يقول أكثر المؤرخين")]),
    ("amina", "آمنة بنت وهب", "أمه", [
        r(P_NASAB, "واختار عبد المطلب لولده عبد الله آمنة بنت وهب", "نسبا وشرفا"),
        r(P_MAWLID, "ورأت آمنة وفاء لذكرى زوجها", "بين مكة والمدينة")]),
    ("thuwayba", "ثويبة", "أول من أرضعته بعد أمه", [
        r(P_MAWLID, "وأول من أرضعته من المراضع", "المخزومي"),
        ("b", 5101, "أم حبيبة رضي الله عنها", "ارضعتني وابا سلمه ثويبه", "ثويبه", True)]),
    ("halima", "حليمة السعدية", "مرضعته في بني سعد", [
        r(P_MAWLID, "فالتمس عبد المطلب لرسول الله", "من نفس القبيلة"),
        ("m", 413, "أنس بن مالك رضي الله عنه", "ان رسول الله صلى الله عليه وسلم اتاه جبريل", "في صدره"),
        r(P_MAWLID, "وخشيت عليه حليمة", "إلى أن بلغ ست سنين")]),
    ("umm_ayman", "أم أيمن (بركة)", "حاضنته", [
        r(P_NASAB, "وجميع ما خلفه عبد الله", "وهي حاضنة رسول الله ﷺ")]),
    ("abd_muttalib", "عبد المطلب بن هاشم", "جده وكافله", [
        r(P_MAWLID, "وعاد به عبد المطلب إلى مكة", "بل يؤثره على أولاده"),
        r(P_MAWLID, "ولثماني سنوات وشهرين", "إلى عمه أبي طالب شقيق أبيه")]),
    ("abu_talib", "أبو طالب", "عمه وكافله", [
        r(P_MAWLID, "ونهض أبو طالب بحق ابن أخيه", "ويصادق ويخاصم من أجله")]),
    ("hamza", "حمزة بن عبد المطلب", "عمه وأخوه من الرضاعة", [
        r(P_MAWLID, "وكان عمه حمزة بن عبد المطلب مسترضعا", "ومن جهة السعدية"),
        ("b", 5100, "عبد الله بن عباس رضي الله عنهما", "قيل للنبي", "من الرضاعه")]),
]

# (المعرّف، الاسم كما في عنوان الكتاب، سطر وصفي، بداية، نهاية)
WIVES = [
    ("khadija", "خديجة بنت خويلد", "أول زوجاته، ولم يتزوج عليها غيرها", "تزوجها وهو في خمس وعشرين", "ولم يتزوج عليها غيرها"),
    ("sawda", "سودة بنت زمعة", "شوال سنة ١٠ من النبوة", "تزوجها رسول الله ﷺ في شوال سنة عشر من النبوة", "فمات عنها"),
    ("aisha", "عائشة بنت أبي بكر الصديق", "شوال سنة ١١ من النبوة", "تزوجها في شوال سنة إحدى عشرة", "وأعلمهن على الإطلاق"),
    ("hafsa", "حفصة بنت عمر بن الخطاب", "سنة ٣ هـ", "تأيمت من زوجها خنيس", "سنة ٣ هـ"),
    ("zaynab_k", "زينب بنت خزيمة", "أم المساكين، سنة ٤ هـ", "وكانت تسمى أم المساكين", "بشهرين أو ثلاثة أشهر"),
    ("umm_salama", "أم سلمة هند بنت أبي أمية", "شوال سنة ٤ هـ", "كانت تحت أبي سلمة", "في شوال من نفس السنة"),
    ("zaynab_j", "زينب بنت جحش", "ذو القعدة سنة ٥ هـ", "وهي بنت عمة رسول الله", "فصلت قضية التبني"),
    ("juwayriya", "جويرية بنت الحارث", "شعبان سنة ٦ هـ", "كانت في سبي بني المصطلق", "في شعبان سنة ٦ هـ"),
    ("umm_habiba", "أم حبيبة رملة بنت أبي سفيان", "المحرم سنة ٧ هـ", "كانت تحت عبيد الله بن جحش", "مع شرحبيل بن حسنة"),
    ("safiyya", "صفية بنت حيي بن أخطب", "سنة ٧ هـ", "كانت من سبي خيبر", "بعد فتح خيبر سنة ٧ هـ"),
    ("maymuna", "ميمونة بنت الحارث", "ذو القعدة سنة ٧ هـ", "أخت أم الفضل", "بعد أن حل منها على الصحيح"),
]

CHILDREN = [
    ("zaynab", "زينب", "كبرى بناته", [
        r(P_HOUSE, "فأما زينب فتزوجها", "أبو العاص بن الربيع"),
        ("b", 516, "أبي قتادة الأنصاري رضي الله عنه", "كان يصلي وهو حامل امامه", "قام حملها")]),
    ("ruqayya", "رقية وأم كلثوم", "زوجتا عثمان رضي الله عنه", [
        r(P_HOUSE, "وأما رقية وأم كلثوم", "الواحدة بعد الآخرى")]),
    ("fatima", "فاطمة", "بضعة منه ﷺ", [
        r(P_HOUSE, "وأما فاطمة فتزوجها", "والحسين وزينب وأم كلثوم"),
        ("b", 3714, "المسور بن مخرمة رضي الله عنهما", "فاطمه بضعه مني", "اغضبني", True)]),
    ("ibrahim", "إبراهيم", "ابنه من مارية القبطية", [
        r(P_HOUSE, "مارية القبطية، أهداها له المقوقس", "في حياته ﷺ"),
        ("b", 1303, "أنس بن مالك رضي الله عنه", "فقال صلى الله عليه وسلم ان العين تدمع", "لمحزونون")]),
    ("hasan", "الحسن بن علي", "سبطه", [
        ("b", 2704, "أبي بكرة رضي الله عنه", "ان ابني هذا سيد", "عظيمتين من المسلمين", True)]),
    ("hasan_husayn", "الحسن والحسين", "ريحانتاه من الدنيا", [
        ("b", 3753, "عبد الله بن عمر رضي الله عنهما", "هما ريحانتاي", "من الدنيا", True)]),
]


def lineage(S):
    """سلسلة النسب كما في الرحيق: «محمد بن عبد الله بن عبد المطلب- واسمه شيبة- …بن عدنان»"""
    text = S.raheeq(P_NASAB)
    i, j = locate(text, "محمد بن عبد الله بن عبد المطلب", "بن معد بن عدنان")
    chain = re.sub(r"\s+", " ", text[i:j])
    nodes = []
    for piece in re.split(r"\s+بن\s+", chain):
        parts = [p.strip() for p in piece.split("-") if p.strip()]
        nodes.append({"name": parts[0], **({"note": parts[1]} if len(parts) > 1 else {})})
    names = [n["name"] for n in nodes]
    assert names[0] == "محمد" and names[-1] == "عدنان" and len(names) == 22, names
    intro = finish(re.sub(r"\s+", " ", text[locate(text, "لنسب النبي ﷺ ثلاثة أجزاء", "وهو إلى عدنان")[0]:
                                             locate(text, "لنسب النبي ﷺ ثلاثة أجزاء", "وهو إلى عدنان")[1]]))
    return {"intro": intro, "source": SRC + "، نقلاً عن سيرة ابن هشام وغيرها", "nodes": nodes}


def quran_fragment(S, s, a, upto):
    """جزء من آية حتى الكلمة المطلوبة"""
    t = S.U[s - 1]["ayahs"][a - 1]["text"].replace("﻿", "")
    words = t.split()
    k = next(i for i, w in enumerate(words) if norm(w).replace("ۥ", "").startswith(upto))
    return {"kind": "quran", "text": "﴿" + " ".join(words[:k + 1]) + "﴾", "ref": f"سورة الأحزاب: {str(a).translate(AR)}"}


def main(hd, rd, up):
    S = Src(hd, rd, up)
    hero = S.ev(("m", 5938, "واثلة بن الأسقع رضي الله عنه", "ان الله اصطفى كنانه", "من بني هاشم", True))
    care = [{"id": i, "title": t, "meta": m, "evidence": [S.ev(e) for e in evs]} for i, t, m, evs in CARE]
    for c in care:  # الرمز ﷺ خاص بالنبي ﷺ؛ في الأصل بعد جبريل «صلى الله عليه وسلم»
        for e in c["evidence"]:
            e["text"] = e["text"].replace("جِبْرِيلُ ﷺ", "جِبْرِيلُ صلى الله عليه وسلم")

    wives = []
    for wid, name, meta, st, en in WIVES:
        pages = P_HOUSE
        wives.append({"id": wid, "title": name, "meta": meta,
                      "evidence": [{"kind": "seerah", "text": plain_cut(S, pages, st, en), "ref": SRC}]})
    assert len(wives) == 11
    wives_intro = [
        quran_fragment(S, 33, 6, "امهتهم"),
        {"kind": "seerah", "text": plain_cut(S, P_HOUSE, "فهؤلاء إحدى عشرة سيدة", "عن التسع البواقي"), "ref": SRC},
        {"kind": "seerah", "text": plain_cut(S, P_HOUSE, "وأما السراري فالمعروف أنه تسرى باثنتين", "مارية القبطية، أهداها له المقوقس"), "ref": SRC},
    ]

    children_intro = {"kind": "seerah", "text": plain_cut(S, P_KHADIJA, "وكل أولاده ﷺ منها سوى إبراهيم", "ثم لحقت به"), "ref": SRC}
    children = [{"id": i, "title": t, "meta": m, "evidence": [S.ev(e) for e in evs]} for i, t, m, evs in CHILDREN]

    data = dict(hero=hero, lineage=lineage(S), care=care, wives=wives, wivesIntro=wives_intro,
                childrenIntro=children_intro, children=children)
    ts = f'''/**
 * شجرة النسب والعائلة: مولَّدة من scripts/gen_family_tree.py، لا تعدّلها يدوياً.
 * النصوص من «الرحيق المختوم» بلفظه، والأحاديث من الصحيحين بلفظها.
 */
import type {{ TopicEntry, TopicEvidence }} from "./aboutTopics";

export interface LineageNode {{
  name: string;
  note?: string;
}}

export const FAMILY_HERO: TopicEvidence = {json.dumps(data["hero"], ensure_ascii=False, indent=2)};

export const LINEAGE: {{ intro: string; source: string; nodes: LineageNode[] }} = {json.dumps(data["lineage"], ensure_ascii=False, indent=2)};

export const CARE_ENTRIES: TopicEntry[] = {json.dumps(care, ensure_ascii=False, indent=2)};

export const WIVES_INTRO: TopicEvidence[] = {json.dumps(wives_intro, ensure_ascii=False, indent=2)};

export const WIVES: TopicEntry[] = {json.dumps(wives, ensure_ascii=False, indent=2)};

export const CHILDREN_INTRO: TopicEvidence = {json.dumps(children_intro, ensure_ascii=False, indent=2)};

export const CHILDREN: TopicEntry[] = {json.dumps(children, ensure_ascii=False, indent=2)};
'''
    open(os.path.join(ROOT, "src/data/familyTreeData.ts"), "w", encoding="utf8", newline="\n").write(ts)
    print("ok", len(data["lineage"]["nodes"]), len(care), len(wives), len(children))


if __name__ == "__main__":
    main(*sys.argv[1:4])
