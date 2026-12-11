/**
 * الشمائل المحمدية: صفاته ﷺ كما رواها الصحابة، من صحيحي البخاري ومسلم حرفياً.
 * قسم واحد في كل مرة، وكل وصف مدخل هادئ: عنوان قصير، ثم النص، ثم الراوي والمصدر.
 */
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ClosingVerse, KnowledgeScreen, TabsBar, TopicHero } from "../components/KnowledgeKit";
import { COLORS, RADIUS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import {
  SHAMAEL_CATEGORIES,
  SHAMAEL_ITEMS,
  type ShamaelCategoryId,
  type ShamaelItem,
} from "../data/shamaelData";
import { ReadingText } from "../utils/readingScale";
import { shareCard } from "../components/ShareCard";

type IconName = keyof typeof Ionicons.glyphMap;

const Entry: React.FC<{ item: ShamaelItem; last: boolean }> = ({ item, last }) => (
  <View style={[styles.entry, !last && styles.entryLine]}>
    <Text style={styles.entryTitle}>{item.title}</Text>
    <Text style={styles.narrator}>عن {item.narrator}</Text>
    <ReadingText style={styles.text} selectable>
      {item.text}
    </ReadingText>
    <View style={styles.foot}>
      <Text style={styles.source}>{item.source}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`مشاركة: ${item.title}`}
        hitSlop={10}
        onPress={() =>
          shareCard({
            kind: "من شمائله ﷺ",
            icon: "heart-outline",
            title: item.title,
            lead: `عن ${item.narrator}:`,
            text: item.text,
            source: item.source,
            message: `عن ${item.narrator}:\n${item.text}\n(${item.source})\n\nمن تطبيق «مع النبي ﷺ»`,
          })
        }
      >
        <Ionicons name="share-social-outline" size={17} color={COLORS.goldInk} />
      </Pressable>
    </View>
  </View>
);

export default function ShamaelScreen() {
  const [cat, setCat] = useState<ShamaelCategoryId>(SHAMAEL_CATEGORIES[0].id);
  const current = SHAMAEL_CATEGORIES.find((c) => c.id === cat) ?? SHAMAEL_CATEGORIES[0];
  const items = useMemo(() => SHAMAEL_ITEMS.filter((i) => i.category === cat), [cat]);
  const tabs = SHAMAEL_CATEGORIES.map((c) => ({
    key: c.id,
    label: c.title,
    icon: c.icon as IconName,
  }));

  return (
    <KnowledgeScreen title="الشمائل المحمدية" subtitle="صفاته ﷺ كما رآه أصحابه">
      <TopicHero
        icon="sparkles"
        label="صفة النبي ﷺ"
        quote="كَانَ رَسُولُ اللَّهِ ﷺ أَحْسَنَ النَّاسِ وَجْهًا وَأَحْسَنَهُ خَلْقًا"
        source="البراء بن عازب رضي الله عنهما، صحيح البخاري (٣٥٤٩)"
        stats={`${toArabicNumerals(SHAMAEL_ITEMS.length)} وصفاً من الصحيحين`}
      />

      <TabsBar tabs={tabs} active={cat} onChange={setCat} />

      <View style={styles.catHead}>
        <Text style={styles.catTitle}>{current.title}</Text>
        <Text style={styles.catSub}>{current.subtitle}</Text>
      </View>

      <View style={styles.sheet}>
        {items.map((it, i) => (
          <Entry key={it.id} item={it} last={i === items.length - 1} />
        ))}
      </View>

      <Text style={styles.note}>
        النصوص من صحيحي البخاري ومسلم بلفظها، من الصحابي إلى آخر الوصف. و«…» تعني أن النص جزء من حديث أطول.
      </Text>

      <ClosingVerse text="﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾" source="سورة القلم: ٤" />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  catHead: { marginHorizontal: 20, marginTop: 18, marginBottom: 2 },
  catTitle: { fontSize: 22, lineHeight: 36, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  catSub: { fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  sheet: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
  },
  entry: { paddingVertical: 18 },
  entryLine: { borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft },
  entryTitle: { fontSize: 15.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  narrator: { marginTop: 3, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  text: { marginTop: 10, fontSize: 17.5, lineHeight: 34, color: COLORS.textPrimary, fontFamily: FONTS.quranRegular, textAlign: "right" },
  foot: { marginTop: 10, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  source: { fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  note: { marginHorizontal: 24, marginTop: 14, fontSize: 12, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
