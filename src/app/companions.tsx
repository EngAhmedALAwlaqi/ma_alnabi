import React, { useMemo, useState } from "react";
import {
  ClosingVerse,
  EmptyState,
  ExpandableCard,
  KnowledgeScreen,
  SearchBox,
  TabsBar,
  TopicHero,
} from "../components/KnowledgeKit";
import { SectionTitle } from "../components/ui";
import { COMPANIONS_DATA, CompanionCategory } from "../data/companionsData";
import { toArabicNumerals } from "../utils/arabicNumerals";

const TABS: { key: CompanionCategory; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "caliphs", label: "الخلفاء الراشدون" },
  { key: "ten_promised", label: "العشرة المبشرون" },
  { key: "muhajirun", label: "المهاجرون" },
  { key: "ansar", label: "الأنصار" },
  { key: "women", label: "الصحابيات" },
];

export default function CompanionsScreen() {
  const [tab, setTab] = useState<CompanionCategory>("all");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim();
    return COMPANIONS_DATA.filter(
      (c) =>
        (tab === "all" || c.category === tab) &&
        (!q || c.name.includes(q) || c.title.includes(q) || c.bio.includes(q))
    );
  }, [tab, query]);

  const tabs = TABS.map((t) => ({
    ...t,
    count: t.key === "all" ? COMPANIONS_DATA.length : COMPANIONS_DATA.filter((c) => c.category === t.key).length,
  })).filter((t) => t.count > 0);

  return (
    <KnowledgeScreen title="الصحابة رضي الله عنهم" subtitle="سِيَر من أحبّوه ونصروه ﷺ">
      <TopicHero
        icon="people"
        label="فضل الصحابة"
        stats={`${toArabicNumerals(COMPANIONS_DATA.length)} سيرة`}
        quote="«لا تسبّوا أصحابي، فلو أن أحدكم أنفق مثل أُحُدٍ ذهباً ما بلغ مُدَّ أحدهم ولا نصيفه»"
        source="متفق عليه عن أبي سعيد الخدري رضي الله عنه"
      />

      <SearchBox value={query} onChange={setQuery} placeholder="ابحث باسم الصحابي أو لقبه…" />
      <TabsBar tabs={tabs} active={tab} onChange={setTab} />

      <SectionTitle
        title={TABS.find((t) => t.key === tab)?.label ?? "الكل"}
        subtitle="اضغط على البطاقة لقراءة السيرة والمواقف"
      />

      {list.length === 0 ? (
        <EmptyState text="لا توجد نتائج مطابقة" />
      ) : (
        list.map((c, i) => (
          <ExpandableCard
            key={c.id}
            avatar={c.initial}
            title={c.name}
            meta={c.title}
            tag={c.badge}
            summary={c.propheticPraise}
            source={c.praiseSource}
            sections={[
              { label: "سيرته الموجزة", text: c.bio, icon: "reader-outline" },
              { label: "فضيلته الكبرى", text: c.virtue, icon: "star-outline" },
            ]}
            points={c.keyMoments}
            pointsTitle="أبرز مواقفه"
            shareText={`${c.name}، ${c.title}\n\n${c.propheticPraise}\n(${c.praiseSource})`}
            delay={Math.min(i, 6) * 50}
          />
        ))
      )}

      <ClosingVerse
        text="﴿رَّضِيَ اللَّهُ عَنْهُمْ وَرَضُوا عَنْهُ﴾"
        source="سورة التوبة: ١٠٠"
      />
    </KnowledgeScreen>
  );
}
