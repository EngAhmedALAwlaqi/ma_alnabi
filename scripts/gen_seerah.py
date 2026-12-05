import re, json, sys
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()
body = s.split('## ملاحظات التحقق')[0]
parts = re.split(r'^## المحطة ([٠-٩]+): (.+?) \(([٠-٩]+)\)(.*)$', body, flags=re.M)
ORDER = ['mawlid','khadija','kaaba','hira','sirriya','jahr','adha','habasha','umar','qamar',
         'huzn','isra','aqaba','hijra','madina','adhan','siyam','badr','uhud','khandaq',
         'hudaybiya','khaybar','mutah','fath','hunayn','tabuk','wufud','kusuf','wada','wafat']
# key: (short, icon)
meta = {
 'mawlid':("المولد","moon"),'khadija':("خديجة","rose"),'kaaba':("بناء الكعبة","cube"),
 'hira':("غار حراء","book"),'sirriya':("دار الأرقم","home"),'jahr':("الصفا","megaphone"),
 'adha':("الصبر","shield-half"),'habasha':("الحبشة","boat"),'umar':("إسلام عمر","flame"),
 'qamar':("انشقاق القمر","contrast"),'huzn':("الطائف","rainy"),'isra':("الإسراء والمعراج","star"),
 'aqaba':("العقبة","hand-left"),'hijra':("الهجرة","footsteps"),'madina':("المدينة","leaf"),
 'adhan':("الأذان والقبلة","compass"),'siyam':("الصيام","hourglass"),'badr':("بدر","shield"),
 'uhud':("أحد","triangle"),'khandaq':("الخندق","construct"),'hudaybiya':("الحديبية","document-text"),
 'khaybar':("خيبر","mail"),'mutah':("مؤتة","medal"),'fath':("فتح مكة","flag"),
 'hunayn':("حنين","shield-checkmark"),'tabuk':("تبوك","thermometer"),'wufud':("الوفود","earth"),
 'kusuf':("الكسوف","cloudy-night"),'wada':("حجة الوداع","sunny"),'wafat':("الوفاة","heart")}
# ما تدخل لعبة الترتيب (تاريخها مختلف فيه أو متداخل)
NOT_ORDER_SAFE = {'adha','umar','qamar','isra','siyam','wufud','kusuf'}
d = str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')
stations=[]
for i in range(1,len(parts),5):
    num=int(parts[i].translate(d)); title=parts[i+1].strip(); n=int(parts[i+2].translate(d)); chunk=parts[i+4]
    card=re.search(r'\*\*بطاقة المحطة:\*\* (.+)', chunk).group(1).strip()
    teaser=re.search(r'\*\*نبذة \(قبل الأسئلة، بلا إجابات\):\*\* (.+)', chunk).group(1).strip()
    qs=[]
    for m in re.finditer(r'^\d+\. \*\*(.+?)\*\*\n\s+(.+)\n\s+المصدر: (.+)$', chunk, flags=re.M):
        q, opts, srcl = m.group(1).strip(), m.group(2).strip(), m.group(3).strip()
        o=[x.strip() for x in opts.split(' · ')]
        assert len(o)==4 and o[0].endswith('✓'), (num,q,o)
        o[0]=o[0][:-1].strip()
        kinds=[]
        if '[حديث' in srcl: kinds.append('hadith')
        if '[قرآن]' in srcl: kinds.append('quran')
        if '[سيرة]' in srcl: kinds.append('seerah')
        clean=re.sub(r'\[(حديث ✓|قرآن|سيرة)\]\s*','',srcl).strip()
        qs.append({"q":q,"options":o,"source":clean,"kinds":kinds})
    assert len(qs)==n,(num,len(qs),n)
    def src_of(srcl):
        kinds=[]
        if '[حديث' in srcl: kinds.append('hadith')
        if '[قرآن]' in srcl: kinds.append('quran')
        if '[سيرة]' in srcl: kinds.append('seerah')
        return re.sub(r'\[(حديث ✓|قرآن|سيرة)\]\s*','',srcl).strip(), kinds
    sts=[]
    tf=re.search(r'\*\*صح أو خطأ:\*\*\n\n((?:- .*\n?)+)', chunk)
    if tf:
        for line in tf.group(1).strip().split('\n'):
            m=re.match(r'^- (صح|خطأ) · (.+?) — المصدر: (.+)$', line)
            assert m,(num,line)
            body=m.group(2); corr=None
            if ' ← الصواب: ' in body: body,corr=body.split(' ← الصواب: ',1)
            assert (m.group(1)=='خطأ')==(corr is not None),(num,line)
            src,kinds=src_of(m.group(3))
            sts.append({"text":body.strip(),"truth":m.group(1)=='صح',"correction":corr,"source":src,"kinds":kinds})
    chs=[]
    ch=re.search(r'\*\*تحدّي:\*\*\n\n((?:- .*\n?)+)', chunk)
    if ch:
        for line in ch.group(1).strip().split('\n'):
            m=re.match(r'^- (اكتب|رتّب) · (.+?) — المصدر: (.+)$', line)
            assert m,(num,line)
            src,kinds=src_of(m.group(3))
            if m.group(1)=='اكتب':
                prompt,ans=m.group(2).rsplit(' = ',1)
                assert '___' in prompt,(num,line)
                chs.append({"type":"write","prompt":prompt.strip(),"answers":[x.strip() for x in ans.split('|')],"source":src,"kinds":kinds})
            else:
                prompt,pieces=m.group(2).split(' :: ',1)
                pieces=[x.strip() for x in pieces.split(' / ')]
                assert len(pieces)>=3,(num,line)
                chs.append({"type":"arrange","prompt":prompt.strip(),"parts":pieces,"source":src,"kinds":kinds})
    assert (len(sts)==0)==(len(chs)==0),(num,'stages 2 and 3 go together')
    key=ORDER[num-1]
    stations.append({"id":num,"key":key,"title":title,"short":meta[key][0],"icon":meta[key][1],"card":card,"teaser":teaser,
                     "big":n==7,"calm":key=='wafat',"orderSafe":key not in NOT_ORDER_SAFE,
                     "questions":qs,"statements":sts,"challenges":chs})
assert len(stations)==30 and sum(len(x["questions"]) for x in stations)==162
hdr='''/**
 * درب السيرة: ٣٠ محطة و١٦٢ سؤالاً بالترتيب الزمني.
 * مراحل المحطة: اختيارات (questions)، صح أو خطأ (statements)، تحدّي (challenges). كل مرحلة بمعلومات جديدة.
 * مولَّد من «درب السيرة - الأسئلة والمصادر.md» (لا تعدّل النصوص هنا يدوياً، عدّل الملف ثم أعد التوليد).
 * الإجابة الصحيحة دائماً options[0]، والشاشة تخلط ترتيب الخيارات.
 * kinds: hadith = حديث متحقَّق منه في sunnah.com · quran = آية برقمها · seerah = من الرحيق المختوم (يحتاج مراجعة).
 */
import type { Ionicons } from "@expo/vector-icons";

export type SourceKind = "hadith" | "quran" | "seerah";
export interface SeerahQuestion {
  q: string;
  options: [string, string, string, string];
  source: string;
  kinds: SourceKind[];
}
/** جملة «صح أو خطأ» بمعلومة جديدة؛ الخطأ معها «الصواب» بنص المصدر */
export interface SeerahStatement {
  text: string;
  truth: boolean;
  correction: string | null;
  source: string;
  kinds: SourceKind[];
}
/** تحدّي: يكتب الكلمة الناقصة (___) بنفسه، أو يرتّب أجزاء النص */
export type SeerahChallenge =
  | { type: "write"; prompt: string; answers: string[]; source: string; kinds: SourceKind[] }
  | { type: "arrange"; prompt: string; parts: string[]; source: string; kinds: SourceKind[] };
export interface SeerahStation {
  id: number;
  /** معرّف ثابت ما يتغير لو تغيّر ترتيب المحطات */
  key: string;
  title: string;
  short: string;
  icon: keyof typeof Ionicons.glyphMap;
  card: string;
  /** نبذة تظهر قبل الأسئلة: موضوع المحطة بلا أي إجابة */
  teaser: string;
  big: boolean;
  /** محطة هادئة: بلا مؤقّت ولا خسارة قلوب */
  calm: boolean;
  /** تدخل لعبة «رتّب الأحداث» (تاريخها ثابت وغير متداخل) */
  orderSafe: boolean;
  questions: SeerahQuestion[];
  /** فاضية = المحطة لها مرحلة «اختيارات» بس (لين يُكتب محتواها) */
  statements: SeerahStatement[];
  challenges: SeerahChallenge[];
}

export const SEERAH_STATIONS: SeerahStation[] = '''
foot='''

export const SEERAH_TOTAL = SEERAH_STATIONS.length;

/** شاشة الختام بعد محطة الوفاة */
export const SEERAH_CLOSING = {
  ayah: "إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا",
  ayahRef: "الأحزاب: ٥٦",
  salawat:
    "اللهم صلِّ على محمد وعلى آل محمد، كما صليت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد. اللهم بارك على محمد وعلى آل محمد، كما باركت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.",
  salawatRef: "صحيح البخاري ٣٣٧٠",
  line: "أتممت درب السيرة",
  ayah2: "لَقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ",
  ayah2Ref: "الأحزاب: ٢١",
};
'''
open(out,'w',encoding='utf8').write(hdr+json.dumps(stations,ensure_ascii=False,indent=2)+' as SeerahStation[];'+foot)
print('ok', len(stations))
