/**
 * تعامله ﷺ مع أهله وبيته: زوجاته، أبناؤه وأحفاده، بيته، خدمه.
 * قسم واحد في كل مرة، ومواقفه في صفحة واحدة بالحديث ومصدره.
 */
import React, { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { ClosingVerse, KnowledgeScreen, TabsBar, TopicHero } from "../components/KnowledgeKit";
import { EntrySheet, SectionHead } from "../components/TopicBlocks";
import { COLORS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { FAMILY_SECTIONS } from "../data/aboutTopics";

const TOTAL = FAMILY_SECTIONS.reduce((n, s) => n + s.entries.length, 0);

export default function DealingsScreen() {
  const [tab, setTab] = useState(FAMILY_SECTIONS[0].id);
  const section = FAMILY_SECTIONS.find((s) => s.id === tab) ?? FAMILY_SECTIONS[0];

  return (
    <KnowledgeScreen title="تعامله مع أهله وبيته" subtitle="المودة والوفاء وحسن العشرة">
      <TopicHero
        icon="home"
        label="خير الناس لأهله"
        quote="«خَيْرُكُمْ خَيْرُكُمْ لأَهْلِهِ وَأَنَا خَيْرُكُمْ لأَهْلِي»"
        source="عن عائشة رضي الله عنها، جامع الترمذي (٣٨٩٥)، وصححه الألباني"
        stats={`${toArabicNumerals(TOTAL)} موقفاً`}
      />
      <TabsBar
        tabs={FAMILY_SECTIONS.map((s) => ({ key: s.id, label: s.title, count: s.entries.length }))}
        active={tab}
        onChange={setTab}
      />
      <SectionHead title={section.title} subtitle={section.subtitle} />
      <EntrySheet entries={section.entries} />
      <Text style={styles.note}>
        الأحاديث من صحيحي البخاري ومسلم بلفظها، وما كان من أبي داود والترمذي فقد صححه الألباني. و«…» تعني أن النص جزء من حديث أطول.
      </Text>
      <ClosingVerse text="﴿وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ﴾" source="سورة النساء: ١٩" />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  note: { marginHorizontal: 24, marginTop: 14, fontSize: 12, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
