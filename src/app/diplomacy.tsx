/**
 * الدبلوماسية النبوية: المعاهدات ببنودها، والرسائل إلى الملوك، ومبادئ ثابتة في العلاقات.
 * البنود ونصوص السيرة من «الرحيق المختوم» بلفظه، والأدلة من الصحيحين والقرآن.
 */
import React, { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { ClosingVerse, KnowledgeScreen, TabsBar, TopicHero } from "../components/KnowledgeKit";
import { EntrySheet, SectionHead } from "../components/TopicBlocks";
import { COLORS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { DIPLOMACY_SECTIONS } from "../data/aboutTopics";

export default function DiplomacyScreen() {
  const [tab, setTab] = useState(DIPLOMACY_SECTIONS[0].id);
  const section = DIPLOMACY_SECTIONS.find((s) => s.id === tab) ?? DIPLOMACY_SECTIONS[0];

  return (
    <KnowledgeScreen title="الدبلوماسية النبوية" subtitle="العهود والرسائل والوفاء">
      <TopicHero
        icon="ribbon-outline"
        label="أسلم تسلم"
        quote="«بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، مِنْ مُحَمَّدٍ عَبْدِ اللَّهِ وَرَسُولِهِ إِلَى هِرَقْلَ عَظِيمِ الرُّومِ، سَلاَمٌ عَلَى مَنِ اتَّبَعَ الْهُدَى»"
        source="من كتابه ﷺ إلى هرقل، صحيح البخاري (٧)"
      />
      <TabsBar
        tabs={DIPLOMACY_SECTIONS.map((s) => ({ key: s.id, label: s.title, count: s.entries.length }))}
        active={tab}
        onChange={setTab}
      />
      <SectionHead title={section.title} subtitle={section.subtitle} />
      <EntrySheet entries={section.entries} />
      <Text style={styles.note}>
        نصوص السيرة والبنود من «الرحيق المختوم» بلفظه، والأحاديث من الصحيحين، وما كان من أبي داود فقد صححه الألباني.
      </Text>
      <ClosingVerse text="﴿وَمَا أَرْسَلْنَاكَ إِلَّا كَافَّةً لِّلنَّاسِ بَشِيرًا وَنَذِيرًا﴾" source="سورة سبأ: ٢٨" />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  note: { marginHorizontal: 24, marginTop: 14, fontSize: 12, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
