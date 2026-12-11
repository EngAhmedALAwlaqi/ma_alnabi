import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ReadableCard } from "./ReadableCard";
import { FONTS } from "../constants/fonts";
import { COLORS } from "../constants/theme";
import { ReadingText } from "../utils/readingScale";

interface DailyVerseCardProps {
  surahAndAyah?: string;
  verseText?: string;
  tafsirText?: string;
  isRead?: boolean;
  onMarkRead?: () => void;
}

/** آية اليوم: أخضر هادئ، الآية في الوسط بين زخرفتين، والتفسير تحتها */
export const DailyVerseCard: React.FC<DailyVerseCardProps> = ({
  surahAndAyah = "الأحزاب ٥٦",
  verseText = "﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا﴾",
  tafsirText = "صلاة الله على نبيه ثناء عليه، وصلاة الملائكة دعاء له؛ وأمر المؤمنون بمشاركتهم هذا الشرف بالصلاة والسلام عليه ﷺ.",
  isRead = false,
  onMarkRead,
}) => (
  <ReadableCard
    tone="verse"
    label="آية اليوم"
    read={isRead}
    onRead={onMarkRead}
    accessibilityText={`${verseText} ${surahAndAyah}. ${tafsirText}`}
    headerAccessory={
      <View style={styles.refPill}>
        <Text style={styles.refText}>{surahAndAyah}</Text>
      </View>
    }
  >
    <View style={styles.ornament} accessibilityElementsHidden importantForAccessibility="no">
      <View style={styles.ornLine} />
      <Text style={styles.ornStar}>۞</Text>
      <View style={styles.ornLine} />
    </View>
    <ReadingText style={styles.verse}>{verseText}</ReadingText>
    <View style={styles.tafsir}>
      <Text style={styles.tafsirTitle}>التفسير الميسر</Text>
      <ReadingText style={styles.tafsirText}>{tafsirText}</ReadingText>
      <Text style={styles.sourceText}>المصدر: التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف</Text>
    </View>
  </ReadableCard>
);

const styles = StyleSheet.create({
  refPill: { backgroundColor: COLORS.surface, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  refText: { fontSize: 12.5, color: COLORS.sageInk, fontFamily: FONTS.semiBold, fontWeight: "600" },
  ornament: { marginTop: 14, flexDirection: "row-reverse", alignItems: "center", gap: 10, justifyContent: "center" },
  ornLine: { flex: 1, height: 1, backgroundColor: COLORS.sageBorder },
  ornStar: { fontSize: 16, color: COLORS.sageInk, opacity: 0.6 },
  verse: { marginTop: 10, fontSize: 22, lineHeight: 42, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "center" },
  tafsir: { marginTop: 14, backgroundColor: COLORS.glass, borderRadius: 16, padding: 14 },
  tafsirTitle: { fontSize: 12.5, color: COLORS.sageInk, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  tafsirText: { marginTop: 4, fontSize: 14, lineHeight: 24, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  sourceText: { marginTop: 8, fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
});
