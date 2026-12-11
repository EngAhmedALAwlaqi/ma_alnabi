import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ReadableCard } from "./ReadableCard";
import { FONTS } from "../constants/fonts";
import { COLORS } from "../constants/theme";

interface SunnahCardProps {
  title?: string;
  hadithText?: string;
  source?: string;
  isRead?: boolean;
  onMarkRead?: () => void;
}

/** سنة مهجورة: وردي خفيف، عنوان السنة بارز، والدليل باقتباس جانبي */
export const SunnahCard: React.FC<SunnahCardProps> = ({
  title = "إفشاء السلام على من تعرف ومن لا تعرف",
  hadithText = "عن عبد الله بن عمرو بن العاص رضي الله عنهما أنَّ رجلاً سأل رسول الله صلى الله عليه وسلم: أيُّ الإسلام خير؟ قال: «تُطعم الطعام، وتقرأ السلام على من عرفت ومن لم تعرف»",
  source = "رياض الصالحين (٥٥٠)، متفقٌ عليه",
  isRead = false,
  onMarkRead,
}) => (
  <ReadableCard tone="sunnah" label="سنة مهجورة، أحيِها اليوم" read={isRead} onRead={onMarkRead} accessibilityText={`${title}. ${hadithText}. ${source}`}>
    <Text style={styles.title}>{title}</Text>
    <View style={styles.quote}>
      <Text style={styles.hadith}>{hadithText}</Text>
      <Text style={styles.source}>{source}</Text>
    </View>
  </ReadableCard>
);

const styles = StyleSheet.create({
  title: { marginTop: 14, fontSize: 19, lineHeight: 30, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  quote: { marginTop: 10, borderRightWidth: 2, borderRightColor: COLORS.roseBorder, paddingRight: 12 },
  hadith: { fontSize: 14.5, lineHeight: 25, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  source: { marginTop: 6, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
});
