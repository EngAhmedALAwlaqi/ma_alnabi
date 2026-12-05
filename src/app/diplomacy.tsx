import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ClosingVerse, ExpandableCard, KnowledgeScreen, TabsBar, TopicHero } from "../components/KnowledgeKit";
import { SectionTitle } from "../components/ui";
import { DIPLOMATIC_PRINCIPLES, ENVOYS_DATA, ROYAL_LETTERS, TREATIES_DATA } from "../data/diplomacyData";
import { toArabicNumerals } from "../utils/arabicNumerals";

type TabKey = "letters" | "treaties" | "envoys" | "principles";

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap; count: number }[] = [
  { key: "letters", label: "رسائل الملوك", icon: "mail", count: ROYAL_LETTERS.length },
  { key: "treaties", label: "العهود", icon: "document-text", count: TREATIES_DATA.length },
  { key: "envoys", label: "السفراء", icon: "people", count: ENVOYS_DATA.length },
  { key: "principles", label: "المبادئ", icon: "shield-checkmark", count: DIPLOMATIC_PRINCIPLES.length },
];

const INTRO: Record<TabKey, { title: string; subtitle: string }> = {
  letters: { title: "رسائل الملوك والأمراء", subtitle: "دعوة عالمية بلغت قصور الروم وفارس والحبشة ومصر" },
  treaties: { title: "العهود والمواثيق", subtitle: "عقود أرست السلم والعدل والتعايش" },
  envoys: { title: "سفراء الإسلام", subtitle: "صحابة حملوا الرسالة بحكمة ولباقة" },
  principles: { title: "المبادئ الدبلوماسية", subtitle: "قواعد نبوية في التعامل بين الأمم" },
};

const asIcon = (name: string) => name as keyof typeof Ionicons.glyphMap;

export default function DiplomacyScreen() {
  const [tab, setTab] = useState<TabKey>("letters");

  return (
    <KnowledgeScreen title="دبلوماسية النبي ﷺ" subtitle="الرسائل والسفراء والعهود والمواثيق">
      <TopicHero
        icon="mail-open"
        label="الدعوة العالمية"
        stats={`${toArabicNumerals(ROYAL_LETTERS.length)} رسائل، ${toArabicNumerals(TREATIES_DATA.length)} عهود`}
        quote="«اتخذ النبي ﷺ خاتماً من فضة نقشه: محمد رسول الله، يختم به كتبه إلى الملوك»"
        source="متفق عليه عن أنس رضي الله عنه"
      />

      <TabsBar tabs={TABS} active={tab} onChange={setTab} />
      <SectionTitle title={INTRO[tab].title} subtitle={INTRO[tab].subtitle} />

      {tab === "letters" &&
        ROYAL_LETTERS.map((l, i) => (
          <ExpandableCard
            key={l.id}
            icon={asIcon(l.icon)}
            title={l.kingName}
            meta={`${l.realm}، ${l.yearHijri}`}
            tag={`السفير: ${l.envoyName}`}
            summary={l.outcome}
            evidence={l.letterText}
            sections={[{ label: "موقفه من الرسالة", text: l.reaction, icon: "chatbubbles-outline" }]}
            shareText={`رسالة النبي ﷺ إلى ${l.kingName} (${l.realm}):\n\n${l.letterText}`}
            delay={Math.min(i, 6) * 50}
          />
        ))}

      {tab === "treaties" &&
        TREATIES_DATA.map((t, i) => (
          <ExpandableCard
            key={t.id}
            icon="document-text"
            title={t.title}
            meta={`${t.yearHijri}، ${t.parties}`}
            summary={t.significance}
            evidence={t.quranicContext}
            points={t.keyTerms}
            pointsTitle="أبرز البنود"
            delay={Math.min(i, 6) * 50}
          />
        ))}

      {tab === "envoys" &&
        ENVOYS_DATA.map((e, i) => (
          <ExpandableCard
            key={e.id}
            avatar={e.name.charAt(0)}
            title={e.name}
            meta={e.title}
            tag={e.destinations}
            summary={e.traits}
            sections={[{ label: "موقف مشهور", text: e.famousStory, icon: "bookmark-outline" }]}
            delay={Math.min(i, 6) * 50}
          />
        ))}

      {tab === "principles" &&
        DIPLOMATIC_PRINCIPLES.map((p, i) => (
          <ExpandableCard
            key={p.id}
            index={i + 1}
            icon="shield-checkmark"
            title={p.title}
            summary={p.rule}
            evidence={p.hadithOrAction}
            sections={[{ label: "القيمة العملية", text: p.practicalValue, icon: "bulb-outline" }]}
            delay={Math.min(i, 6) * 50}
          />
        ))}

      <ClosingVerse
        text="﴿وَمَا أَرْسَلْنَاكَ إِلَّا كَافَّةً لِّلنَّاسِ بَشِيرًا وَنَذِيرًا﴾"
        source="سورة سبأ: ٢٨"
      />
    </KnowledgeScreen>
  );
}
