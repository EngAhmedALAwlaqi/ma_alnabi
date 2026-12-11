/**
 * المعجزات: كل معجزة بدليلها، آية بالرسم العثماني أو حديث من صحيح البخاري بلفظه.
 */
import React from "react";
import { Text, StyleSheet } from "react-native";
import { ClosingVerse, KnowledgeScreen, TopicHero } from "../components/KnowledgeKit";
import { EntrySheet, SectionHead } from "../components/TopicBlocks";
import { COLORS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { MIRACLES } from "../data/aboutTopics";

export default function MiraclesScreen() {
  return (
    <KnowledgeScreen title="معجزات النبي ﷺ" subtitle="آيات صدقه كما وردت في القرآن والسنة">
      <TopicHero
        icon="sparkles"
        label="المعجزة الكبرى"
        quote="«مَا مِنَ الأَنْبِيَاءِ نَبِيٌّ إِلاَّ أُعْطِيَ مَا مِثْلُهُ آمَنَ عَلَيْهِ الْبَشَرُ، وَإِنَّمَا كَانَ الَّذِي أُوتِيتُ وَحْيًا أَوْحَاهُ اللَّهُ إِلَىَّ»"
        source="عن أبي هريرة رضي الله عنه، صحيح البخاري (٤٩٨١)"
        stats={`${toArabicNumerals(MIRACLES.length)} معجزات بأدلتها`}
      />
      <SectionHead title="من دلائل نبوته" subtitle="القرآن أولاً، ثم آيات رآها الصحابة بأعينهم" />
      <EntrySheet entries={MIRACLES} />
      <Text style={styles.note}>الآيات بالرسم العثماني، والأحاديث من صحيح البخاري بلفظها. و«…» تعني أن النص جزء من حديث أطول.</Text>
      <ClosingVerse text="﴿اقْتَرَبَتِ السَّاعَةُ وَانشَقَّ الْقَمَرُ﴾" source="سورة القمر: ١" />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  note: { marginHorizontal: 24, marginTop: 14, fontSize: 12, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
