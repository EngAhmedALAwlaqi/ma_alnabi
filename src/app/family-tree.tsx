/**
 * شجرة النسب والعائلة: سلسلة النسب الشريف إلى عدنان، ومن كفله وأرضعه، وأمهات المؤمنين، وأبناؤه وأحفاده.
 * التصميم الأصلي (خط زمني وبطاقات قابلة للفتح)، والنصوص من «الرحيق المختوم» بلفظه والأحاديث من الصحيحين.
 */
import React, { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  ClosingVerse,
  ExpandableCard,
  KnowledgeScreen,
  TabsBar,
  TimelineItem,
  TopicHero,
} from "../components/KnowledgeKit";
import { FadeInView, SectionTitle } from "../components/ui";
import { COLORS, RADIUS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import type { TopicEntry, TopicEvidence } from "../data/aboutTopics";
import {
  CARE_ENTRIES,
  CHILDREN,
  CHILDREN_INTRO,
  FAMILY_HERO,
  LINEAGE,
  WIVES,
  WIVES_INTRO,
} from "../data/familyTreeData";

type IconName = keyof typeof Ionicons.glyphMap;
type TabKey = "lineage" | "care" | "wives" | "children";

const TABS: { key: TabKey; label: string; icon: IconName; count: number }[] = [
  { key: "lineage", label: "النسب الشريف", icon: "git-network", count: LINEAGE.nodes.length },
  { key: "care", label: "الوالدان والرعاية", icon: "home", count: CARE_ENTRIES.length },
  { key: "wives", label: "أمهات المؤمنين", icon: "rose", count: WIVES.length },
  { key: "children", label: "الأبناء والأحفاد", icon: "people", count: CHILDREN.length },
];

const INTRO: Record<TabKey, { title: string; subtitle: string }> = {
  lineage: { title: "سلسلة النسب الشريف", subtitle: "من رسول الله ﷺ إلى عدنان" },
  care: { title: "الوالدان وأسرة الرعاية", subtitle: "من ولده وأرضعه وحضنه وكفله ﷺ" },
  wives: { title: "أمهات المؤمنين", subtitle: "زوجاته الطاهرات رضي الله عنهن، بترتيب زواجه ﷺ بهن" },
  children: { title: "أبناؤه وأحفاده ﷺ", subtitle: "ذريته الطاهرة" },
};

const ENTRY_ICON: Record<string, IconName> = {
  abdullah: "heart-outline",
  amina: "heart",
  thuwayba: "water-outline",
  halima: "water",
  umm_ayman: "home-outline",
  abd_muttalib: "shield-outline",
  abu_talib: "shield",
  hamza: "shield-half",
  ibrahim: "male",
  hasan: "ribbon-outline",
  hasan_husayn: "ribbon",
};

const KIND_ICON: Record<TopicEvidence["kind"], IconName> = {
  quran: "book-outline",
  hadith: "chatbubble-ellipses-outline",
  seerah: "reader-outline",
};

const LINEAGE_PREVIEW = 8;

/** يحوّل مدخلاً موثّقاً إلى خصائص البطاقة القابلة للفتح: أول نص هو الملخص، والبقية أقسام بمصادرها */
function entryCardProps(entry: TopicEntry) {
  const [first, ...rest] = entry.evidence;
  const summary = first?.text ?? entry.lead ?? "";
  if (!rest.length) return { summary, source: first?.ref };
  return {
    summary,
    details: first ? `المصدر: ${first.ref}` : undefined,
    sections: rest.map((e) => ({ label: e.ref, text: e.text, icon: KIND_ICON[e.kind] })),
  };
}

/** نص تمهيدي قصير بمصدره، فوق قائمة التبويب */
const IntroNote: React.FC<{ items: TopicEvidence[] }> = ({ items }) => (
  <FadeInView style={styles.introCard}>
    {items.map((e, i) => (
      <View key={i} style={[styles.introItem, i > 0 && styles.introDivider]}>
        <Text style={[styles.introText, e.kind === "quran" && styles.introQuran]}>{e.text}</Text>
        <Text style={styles.introRef}>{e.ref}</Text>
      </View>
    ))}
  </FadeInView>
);

const EntryCards: React.FC<{ entries: TopicEntry[]; avatars?: boolean; defaultIcon?: IconName }> = ({
  entries,
  avatars,
  defaultIcon = "person-outline",
}) => (
  <>
    {entries.map((entry, i) => (
      <ExpandableCard
        key={entry.id}
        index={avatars ? toArabicNumerals(i + 1) : undefined}
        avatar={avatars ? entry.title.charAt(0) : undefined}
        icon={ENTRY_ICON[entry.id] ?? defaultIcon}
        title={entry.title}
        meta={entry.meta}
        delay={Math.min(i, 6) * 50}
        {...entryCardProps(entry)}
      />
    ))}
  </>
);

export default function FamilyTreeScreen() {
  const [tab, setTab] = useState<TabKey>("lineage");
  const [showAll, setShowAll] = useState(false);
  const nodes = LINEAGE.nodes;
  const lineage = showAll ? nodes : nodes.slice(0, LINEAGE_PREVIEW);

  return (
    <KnowledgeScreen title="شجرة النسب والعائلة" subtitle="نسبه الشريف وآل بيته الأطهار">
      <TopicHero
        icon="git-network"
        label="شرف الاصطفاء"
        quote={FAMILY_HERO.text.replace(/^قال رسول الله ﷺ: /, "")}
        source={FAMILY_HERO.ref}
      />

      <TabsBar tabs={TABS} active={tab} onChange={setTab} />
      <SectionTitle title={INTRO[tab].title} subtitle={INTRO[tab].subtitle} />

      {tab === "lineage" && (
        <>
          <IntroNote items={[{ kind: "seerah", text: LINEAGE.intro, ref: LINEAGE.source }]} />
          {lineage.map((n, i) => {
            const prophet = i === 0;
            return (
              <TimelineItem
                key={n.name + i}
                time={prophet ? "رسول الله ﷺ" : `الجد ${toArabicNumerals(i)}`}
                icon={prophet ? "star" : "person-outline"}
                title={prophet ? `${n.name} ﷺ` : n.name}
                text={n.note}
                highlight={prophet}
                last={i === lineage.length - 1}
                delay={Math.min(i, 8) * 40}
              />
            );
          })}
          <Pressable
            accessibilityRole="button"
            style={styles.moreBtn}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setShowAll((v) => !v);
            }}
          >
            <Ionicons name={showAll ? "chevron-up" : "chevron-down"} size={18} color={COLORS.goldDeep} />
            <Text style={styles.moreText}>
              {showAll ? "عرض أقل" : `عرض السلسلة كاملة (${toArabicNumerals(nodes.length)} اسماً)`}
            </Text>
          </Pressable>
        </>
      )}

      {tab === "care" && <EntryCards entries={CARE_ENTRIES} />}

      {tab === "wives" && (
        <>
          <IntroNote items={WIVES_INTRO} />
          <EntryCards entries={WIVES} avatars />
        </>
      )}

      {tab === "children" && (
        <>
          <IntroNote items={[CHILDREN_INTRO]} />
          <EntryCards entries={CHILDREN} defaultIcon="female" />
        </>
      )}

      <Text style={styles.note}>
        النصوص من «الرحيق المختوم» للمباركفوري بلفظه، والأحاديث من صحيحي البخاري ومسلم بلفظها.
      </Text>
      <ClosingVerse
        text="﴿إِنَّمَا يُرِيدُ اللَّهُ لِيُذْهِبَ عَنكُمُ الرِّجْسَ أَهْلَ الْبَيْتِ وَيُطَهِّرَكُمْ تَطْهِيرًا﴾"
        source="سورة الأحزاب: ٣٣"
      />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  introCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  introItem: { gap: 4 },
  introDivider: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  introText: { fontSize: 14, lineHeight: 24, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  introQuran: { fontSize: 17, lineHeight: 30, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "center" },
  introRef: { fontSize: 11.5, color: COLORS.goldInk, fontFamily: FONTS.semiBold, textAlign: "left" },
  moreBtn: {
    marginHorizontal: 16,
    marginTop: 4,
    height: 46,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldTint,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  moreText: { fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  note: { marginHorizontal: 24, marginTop: 14, fontSize: 12, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
