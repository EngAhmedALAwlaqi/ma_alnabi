/**
 * لبنات صفحات «عن النبي ﷺ» الموثقة: الدليل (آية / حديث / نص سيرة)، ومدخل موضوع داخل صفحة واحدة.
 * الآية على خلفية خضراء هادئة، والحديث بخط النسخ مع خط ذهبي جانبي، ونص السيرة بخط عادي ومصدره.
 */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, RADIUS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import type { TopicEntry, TopicEvidence } from "../data/aboutTopics";
import { ReadingText, scaleText, useReadingScale } from "../utils/readingScale";

export const Evidence: React.FC<{ e: TopicEvidence }> = ({ e }) => {
  const fs = useReadingScale();
  if (e.kind === "quran") {
    return (
      <View style={styles.quran}>
        <Text style={scaleText(styles.quranText, fs)}>{e.text}</Text>
        <Text style={styles.quranRef}>{e.ref}</Text>
      </View>
    );
  }
  if (e.kind === "seerah") {
    return (
      <View style={styles.seerah}>
        <Text style={scaleText(styles.seerahText, fs)}>{e.text}</Text>
        <Text style={styles.ref}>{e.ref}</Text>
      </View>
    );
  }
  return (
    <View style={styles.hadith}>
      <Text style={scaleText(styles.hadithText, fs)} selectable>
        {e.text}
      </Text>
      <Text style={styles.ref}>{e.ref}</Text>
    </View>
  );
};

/** مدخل واحد: عنوان، وسطر وصفي، ثم نص السيرة وبنودها، ثم الأدلة */
export const EntryBlock: React.FC<{ entry: TopicEntry; last: boolean }> = ({ entry, last }) => (
  <View style={[styles.entry, !last && styles.entryLine]}>
    <Text style={styles.title}>{entry.title}</Text>
    {!!entry.meta && <Text style={styles.meta}>{entry.meta}</Text>}
    {!!entry.lead && <ReadingText style={styles.lead}>{entry.lead}</ReadingText>}
    {!!entry.terms && (
      <View style={styles.terms}>
        {entry.terms.map((t, i) => (
          <View key={t} style={styles.term}>
            <Text style={styles.termNo}>{toArabicNumerals(i + 1)}</Text>
            <ReadingText style={styles.termText}>{t}</ReadingText>
          </View>
        ))}
        {!!entry.source && <Text style={styles.ref}>{entry.source}</Text>}
      </View>
    )}
    {entry.evidence.map((e) => (
      <Evidence key={e.ref + e.text.slice(0, 16)} e={e} />
    ))}
  </View>
);

/** صفحة واحدة تجمع مداخل القسم، بدل بطاقات متكررة */
export const EntrySheet: React.FC<{ entries: TopicEntry[] }> = ({ entries }) => (
  <View style={styles.sheet}>
    {entries.map((en, i) => (
      <EntryBlock key={en.id} entry={en} last={i === entries.length - 1} />
    ))}
  </View>
);

export const SectionHead: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <View style={styles.head}>
    <Text style={styles.headTitle}>{title}</Text>
    {!!subtitle && <Text style={styles.headSub}>{subtitle}</Text>}
  </View>
);

const styles = StyleSheet.create({
  head: { marginHorizontal: 20, marginTop: 18, marginBottom: 2 },
  headTitle: { fontSize: 22, lineHeight: 36, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  headSub: { fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },

  sheet: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
  },
  entry: { paddingVertical: 18, gap: 10 },
  entryLine: { borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft },
  title: { fontSize: 16.5, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  meta: { marginTop: -6, fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  lead: { fontSize: 14, lineHeight: 25, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },

  terms: { padding: 14, borderRadius: RADIUS.md, backgroundColor: COLORS.goldTint, borderWidth: 1, borderColor: COLORS.borderSoft, gap: 8 },
  term: { flexDirection: "row-reverse", gap: 10 },
  termNo: { width: 20, fontSize: 13, lineHeight: 24, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "center" },
  termText: { flex: 1, fontSize: 13.5, lineHeight: 24, color: COLORS.textPrimary, fontFamily: FONTS.regular, textAlign: "right" },

  quran: { padding: 14, borderRadius: RADIUS.md, backgroundColor: COLORS.sageTint, borderWidth: 1, borderColor: COLORS.sageBorder },
  quranText: { fontSize: 17, lineHeight: 34, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  quranRef: { marginTop: 4, fontSize: 11.5, color: COLORS.sageInk, fontFamily: FONTS.semiBold, textAlign: "right" },
  hadith: { paddingRight: 12, borderRightWidth: 2, borderRightColor: COLORS.gold },
  hadithText: { fontSize: 16, lineHeight: 31, color: COLORS.textPrimary, fontFamily: FONTS.quranRegular, textAlign: "right" },
  seerah: { paddingRight: 12, borderRightWidth: 2, borderRightColor: COLORS.border },
  seerahText: { fontSize: 14, lineHeight: 25, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  ref: { marginTop: 4, fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
});
