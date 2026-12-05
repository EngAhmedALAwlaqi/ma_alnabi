import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { ClosingVerse, KnowledgeScreen, TimelineItem, TopicHero } from "../components/KnowledgeKit";
import { SectionTitle } from "../components/ui";

interface Moment {
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  source?: string;
  highlight?: boolean;
}

/** يوم في حياة النبي ﷺ — من الأحاديث الصحيحة (يُراجع شرعياً قبل الإطلاق) */
const DAY: Moment[] = [
  {
    time: "قبيل الفجر",
    icon: "moon",
    title: "قيام الليل",
    text: "كان ﷺ يقوم من الليل حتى تتفطّر قدماه، فلما سُئل قال: «أفلا أكون عبداً شكوراً».",
    source: "متفق عليه عن عائشة رضي الله عنها",
    highlight: true,
  },
  {
    time: "الفجر",
    icon: "partly-sunny",
    title: "ركعتا الفجر ثم الصلاة",
    text: "لم يكن ﷺ على شيء من النوافل أشدّ تعاهداً منه على ركعتي الفجر، وقال: «ركعتا الفجر خير من الدنيا وما فيها».",
    source: "متفق عليه، ورواه مسلم",
  },
  {
    time: "بعد الفجر",
    icon: "sunny-outline",
    title: "الجلوس في المصلى",
    text: "كان ﷺ إذا صلى الفجر جلس في مصلاه حتى تطلع الشمس حسناً، يذكر الله ويتحدث مع أصحابه.",
    source: "رواه مسلم عن جابر بن سمرة رضي الله عنه",
  },
  {
    time: "الضحى",
    icon: "sunny",
    title: "صلاة الضحى",
    text: "كان ﷺ يصلي الضحى أربعاً ويزيد ما شاء الله، وأوصى بها أبا هريرة رضي الله عنه.",
    source: "رواه مسلم عن عائشة رضي الله عنها",
  },
  {
    time: "في بيته",
    icon: "home",
    title: "في خدمة أهله",
    text: "سُئلت عائشة: ما كان يصنع في بيته؟ قالت: «كان يكون في مهنة أهله، فإذا حضرت الصلاة خرج إلى الصلاة».",
    source: "رواه البخاري",
  },
  {
    time: "الظهر",
    icon: "time",
    title: "صلاة الظهر وسننها",
    text: "كان ﷺ لا يدع أربعاً قبل الظهر، ويصلي بعدها ركعتين.",
    source: "رواه البخاري عن عائشة رضي الله عنها",
  },
  {
    time: "بعد العصر",
    icon: "people",
    title: "زيارة أهله",
    text: "كان ﷺ إذا انصرف من العصر دخل على نسائه فيدنو من إحداهن، يتفقد أحوالهن ويؤنسهن.",
    source: "متفق عليه عن عائشة رضي الله عنها",
  },
  {
    time: "العشاء",
    icon: "cloudy-night",
    title: "النوم المبكر",
    text: "كان ﷺ يكره النوم قبل العشاء والحديث بعدها، ليقوم لصلاة الليل نشيطاً.",
    source: "متفق عليه عن أبي برزة رضي الله عنه",
  },
  {
    time: "عند النوم",
    icon: "bed",
    title: "أذكار النوم",
    text: "كان ﷺ إذا أوى إلى فراشه جمع كفيه ثم نفث فيهما وقرأ الإخلاص والمعوذتين، ثم مسح بهما ما استطاع من جسده، ونام على شقه الأيمن.",
    source: "رواه البخاري عن عائشة رضي الله عنها",
    highlight: true,
  },
];

export default function DayInLifeScreen() {
  return (
    <KnowledgeScreen title="يوم في حياة النبي ﷺ" subtitle="من قيام الليل حتى المنام الشريف">
      <TopicHero
        icon="time"
        label="الهدي اليومي"
        quote="﴿لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ﴾"
        source="سورة الأحزاب: ٢١"
      />
      <SectionTitle title="برنامجه اليومي ﷺ" subtitle="اختر سنة واحدة وأحيِها في يومك" />
      {DAY.map((m, i) => (
        <TimelineItem key={m.title} {...m} last={i === DAY.length - 1} delay={i * 70} />
      ))}
      <ClosingVerse text="«كان خُلُقه القرآن»" source="رواه مسلم عن عائشة رضي الله عنها" />
    </KnowledgeScreen>
  );
}
