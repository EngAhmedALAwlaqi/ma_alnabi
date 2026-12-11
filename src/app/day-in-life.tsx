/**
 * يوم في حياة النبي ﷺ: خط زمني من قيام الليل إلى المنام، بلون واحد هادئ،
 * وتحت كل محطة الحديث بلفظه ومصدره.
 */
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { ClosingVerse, KnowledgeScreen, TimelineItem, TopicHero } from "../components/KnowledgeKit";
import { SectionTitle } from "../components/ui";
import { Evidence } from "../components/TopicBlocks";
import { DAY_IN_LIFE } from "../data/aboutTopics";

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  qiyam: "moon",
  fajr: "partly-sunny",
  after_fajr: "sunny-outline",
  duha: "sunny",
  home: "home",
  dhuhr: "time",
  asr: "people",
  isha: "cloudy-night",
  sleep: "bed",
};

export default function DayInLifeScreen() {
  return (
    <KnowledgeScreen title="يوم في حياة النبي ﷺ" subtitle="من قيام الليل حتى المنام">
      <TopicHero
        icon="time"
        label="الهدي اليومي"
        quote="﴿لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ﴾"
        source="سورة الأحزاب: ٢١"
      />
      <SectionTitle title="برنامجه اليومي ﷺ" subtitle="اختر سنة واحدة وأحيِها في يومك" />
      {DAY_IN_LIFE.map((m, i) => (
        <TimelineItem
          key={m.id}
          time={m.time}
          icon={ICONS[m.id] ?? "time"}
          title={m.title}
          last={i === DAY_IN_LIFE.length - 1}
          delay={Math.min(i, 6) * 60}
        >
          {m.evidence.map((e) => (
            <Evidence key={e.ref} e={e} />
          ))}
        </TimelineItem>
      ))}
      <ClosingVerse text="﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾" source="سورة القلم: ٤" />
    </KnowledgeScreen>
  );
}
