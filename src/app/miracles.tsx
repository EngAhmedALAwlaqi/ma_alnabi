import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { ClosingVerse, ExpandableCard, KnowledgeScreen, TopicHero } from "../components/KnowledgeKit";
import { SectionTitle } from "../components/ui";
import { toArabicNumerals } from "../utils/arabicNumerals";

interface Miracle {
  title: string;
  tag: string;
  icon: keyof typeof Ionicons.glyphMap;
  summary: string;
  evidence?: string;
  details?: string;
  source: string;
}

const MIRACLES: Miracle[] = [
  {
    title: "القرآن الكريم",
    tag: "المعجزة الخالدة",
    icon: "book",
    summary: "المعجزة الباقية التي تحدّى الله بها العرب أن يأتوا بسورة من مثله، وهو محفوظ بحفظ الله إلى يوم الدين.",
    evidence: "﴿قُل لَّئِنِ اجْتَمَعَتِ الْإِنسُ وَالْجِنُّ عَلَىٰ أَن يَأْتُوا بِمِثْلِ هَٰذَا الْقُرْآنِ لَا يَأْتُونَ بِمِثْلِهِ﴾",
    details: "تميّزت معجزات الأنبياء السابقين بأنها حسية تنتهي بانتهاء زمانها، أما القرآن فمعجزة عقلية باقية يراها كل جيل.",
    source: "سورة الإسراء: ٨٨",
  },
  {
    title: "الإسراء والمعراج",
    tag: "رحلة سماوية",
    icon: "moon",
    summary: "أُسري به ﷺ ليلاً من المسجد الحرام إلى المسجد الأقصى، ثم عُرج به إلى السماوات العلا حتى سدرة المنتهى.",
    evidence: "﴿سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى﴾",
    details: "وفي هذه الرحلة فُرضت الصلوات الخمس، وصلّى ﷺ إماماً بالأنبياء في المسجد الأقصى.",
    source: "سورة الإسراء: ١، وحديث المعراج في الصحيحين",
  },
  {
    title: "انشقاق القمر",
    tag: "آية كونية",
    icon: "contrast",
    summary: "سأل أهل مكة النبي ﷺ أن يريهم آية، فانشق القمر فرقتين حتى رأوا حراء بينهما.",
    evidence: "﴿اقْتَرَبَتِ السَّاعَةُ وَانشَقَّ الْقَمَرُ﴾",
    source: "سورة القمر: ١، متفق عليه عن أنس وابن مسعود رضي الله عنهما",
  },
  {
    title: "نبع الماء من بين أصابعه",
    tag: "بركة",
    icon: "water",
    summary: "وضع ﷺ يده الشريفة في إناء فيه ماء قليل، فجعل الماء ينبع من بين أصابعه حتى توضأ القوم جميعاً.",
    details: "تكرر ذلك في مواطن عدة منها يوم الحديبية، وكان الصحابة نحو ألف وأربعمائة.",
    source: "متفق عليه عن أنس وجابر رضي الله عنهما",
  },
  {
    title: "حنين الجذع",
    tag: "شوق الجماد",
    icon: "heart",
    summary: "لما اتُّخذ المنبر حنّ الجذع الذي كان يخطب عليه ﷺ حنيناً سمعه الصحابة، فنزل ﷺ فضمّه حتى سكن.",
    details: "كان الحسن البصري إذا حدّث بهذا الحديث بكى وقال: يا عباد الله، الخشبة تحنّ إلى رسول الله ﷺ شوقاً إليه، فأنتم أحق أن تشتاقوا إليه.",
    source: "رواه البخاري عن جابر رضي الله عنه",
  },
  {
    title: "تكثير الطعام يوم الخندق",
    tag: "بركة",
    icon: "restaurant",
    summary: "أطعم ﷺ أهل الخندق جميعاً من صاعٍ من شعير وعَناقٍ صغيرة صنعها جابر، فأكلوا حتى شبعوا والطعام كما هو.",
    source: "متفق عليه عن جابر بن عبد الله رضي الله عنهما",
  },
  {
    title: "تسبيح الطعام",
    tag: "آية حسية",
    icon: "leaf",
    summary: "قال ابن مسعود رضي الله عنه: «ولقد كنا نسمع تسبيح الطعام وهو يؤكل» بين يدي النبي ﷺ.",
    source: "رواه البخاري",
  },
  {
    title: "إجابة دعائه في الاستسقاء",
    tag: "دعاء مستجاب",
    icon: "rainy",
    summary: "دعا ﷺ على المنبر يوم الجمعة بالغيث والسماء صافية، فما نزل حتى نشأ السحاب ومُطروا أسبوعاً كاملاً.",
    source: "متفق عليه عن أنس رضي الله عنه",
  },
];

export default function MiraclesScreen() {
  return (
    <KnowledgeScreen title="المعجزات النبوية" subtitle="دلائل النبوة وآياتها الباهرة">
      <TopicHero
        icon="sparkles"
        label="دلائل النبوة"
        stats={`${toArabicNumerals(MIRACLES.length)} معجزات`}
        quote="«ما من الأنبياء نبيٌّ إلا أُعطي ما مثله آمن عليه البشر، وإنما كان الذي أوتيته وحياً أوحاه الله إليّ»"
        source="متفق عليه عن أبي هريرة رضي الله عنه"
      />
      <SectionTitle title="من معجزاته ﷺ" subtitle="اضغط على أي معجزة لقراءة الدليل والتفصيل" />
      {MIRACLES.map((m, i) => (
        <ExpandableCard
          key={m.title}
          index={i + 1}
          icon={m.icon}
          title={m.title}
          tag={m.tag}
          summary={m.summary}
          evidence={m.evidence}
          details={m.details}
          source={m.source}
          delay={60 * i}
        />
      ))}
      <ClosingVerse text="﴿وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ﴾" source="سورة الأنبياء: ١٠٧" />
    </KnowledgeScreen>
  );
}
