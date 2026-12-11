import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Ellipse, Path } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { ReadableCard } from "./ReadableCard";
import { HadithCommentary } from "./HadithCommentary";
import { WeakHadithNotice } from "./WeakHadithNotice";
import type { RiyadhHadith } from "../data/riyadh";
import { FONTS } from "../constants/fonts";
import { COLORS } from "../constants/theme";
import { ReadingText } from "../utils/readingScale";

/* نبتة صغيرة تخرج من حجر: رمز للنمو والمداومة (بلا ذوات أرواح) */
const LEAF_DARK = "#6f8a4a";
const Sprout: React.FC = () => (
  <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.sprout}>
    <Svg width="100%" height="100%" viewBox="80 20 140 160">
      <Ellipse cx="150" cy="172" rx="60" ry="7" fill={COLORS.beige} />
      <Path d="M100 170 Q106 152 124 150 L176 150 Q194 152 200 170 Z" fill="#e6dccb" />
      <Path d="M150 150 C148 120 152 95 150 60" stroke={LEAF_DARK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M150 112 C128 108 112 92 110 72 C132 76 148 92 150 112 Z" fill="#8aa35c" />
      <Path d="M150 96 C170 92 186 76 188 56 C166 60 152 76 150 96 Z" fill="#9db56b" />
      <Path d="M150 64 C140 52 140 38 150 26 C160 38 160 52 150 64 Z" fill="#a9c27a" />
    </Svg>
  </View>
);

function splitHighlight(text: string, highlight?: string): [string, string, string] {
  if (!highlight) return [text, "", ""];
  const i = text.indexOf(highlight);
  if (i < 0) return [text, "", ""];
  return [text.slice(0, i), highlight, text.slice(i + highlight.length)];
}

interface HadithCardProps {
  hadithText?: string;
  sourceText?: string;
  authenticity?: string;
  /** عبارة من نص الحديث تُلوَّن بالذهبي */
  highlight?: string;
  themeEmoji?: string;
  themeLabel?: string;
  onPressShare?: () => void;
  onPressBookmark?: () => void;
  isBookmarked?: boolean;
  isRead?: boolean;
  onMarkRead?: () => void;
  /** السطر قبل النص؛ null يخفيه (لما يكون النص من الكتاب وفيه الراوي) */
  intro?: string | null;
  /** موقع الحديث في رحلة الختم، مثل «حديث ٦٨٣ من ١٨٩٦» */
  progressLabel?: string;
  /** نسبة التقدم في الكتاب (٠..١) */
  progress?: number;
  /** رابط «تابع في الكتاب» */
  onOpenBook?: () => void;
  /** الشرح المختصر للحديث (إن وُجد) */
  commentary?: RiyadhHadith["c"];
  /** تنبيه المحقق على ضعف الإسناد (إن وُجد) */
  weakNote?: string;
}

/** الحديث الطويل يُطوى بعد هذا العدد من الأحرف */
const LONG_TEXT = 240;

/** حديث اليوم: بطاقة بيضاء بعلامة اقتباس كبيرة خافتة ونبتة صغيرة */
export const HadithCard: React.FC<HadithCardProps> = ({
  hadithText = "«إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى»",
  sourceText = "عن عمر بن الخطاب رضي الله عنه",
  authenticity = "متفق عليه",
  highlight,
  themeLabel = "الأعمال بالنيات",
  onPressShare,
  onPressBookmark,
  isBookmarked = false,
  isRead = false,
  onMarkRead,
  intro = "قال رسول الله ﷺ:",
  progressLabel,
  progress,
  onOpenBook,
  commentary,
  weakNote,
}) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = hadithText.length > LONG_TEXT;
  const tap = (fn?: () => void) => () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    fn?.();
  };
  const [before, marked, after] = splitHighlight(hadithText, highlight);

  return (
    <ReadableCard
      tone="hadith"
      label="حديث اليوم"
      read={isRead}
      onRead={onMarkRead}
      accessibilityText={`${hadithText} ${authenticity}`}
      headerAccessory={
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" accessibilityLabel="مشاركة الحديث" style={styles.actionBtn} onPress={tap(onPressShare)} hitSlop={6}>
            <Ionicons name="share-social-outline" size={17} color={COLORS.textMuted} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isBookmarked ? "إزالة من المحفوظات" : "حفظ الحديث"}
            style={styles.actionBtn}
            onPress={tap(onPressBookmark)}
            hitSlop={6}
          >
            <Ionicons name={isBookmarked ? "bookmark" : "bookmark-outline"} size={17} color={isBookmarked ? COLORS.goldInk : COLORS.textMuted} />
          </Pressable>
        </View>
      }
    >
      <Text style={styles.quoteMark} accessibilityElementsHidden importantForAccessibility="no">
        ”
      </Text>
      {intro ? <Text style={styles.intro}>{intro}</Text> : <View style={styles.introSpace} />}
      {progressLabel ? (
        <View style={styles.journey}>
          <Text style={styles.journeyText}>{progressLabel}</Text>
          {progress !== undefined ? (
            <View style={styles.journeyTrack}>
              <View style={[styles.journeyFill, { width: `${Math.max(2, Math.round(progress * 100))}%` }]} />
            </View>
          ) : null}
        </View>
      ) : null}
      <ReadingText style={styles.text} numberOfLines={isLong && !expanded ? 6 : undefined}>
        {before}
        {marked ? <Text style={styles.highlight}>{marked}</Text> : null}
        {after}
      </ReadingText>
      {isLong ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? "عرض أقل" : "اقرأ الحديث كاملاً"}
          onPress={tap(() => setExpanded((e) => !e))}
          style={styles.moreBtn}
          hitSlop={8}
        >
          <Text style={styles.moreText}>{expanded ? "عرض أقل" : "اقرأ المزيد"}</Text>
          <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={14} color={COLORS.goldInk} />
        </Pressable>
      ) : null}
      <View style={styles.foot}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.source, weakNote ? styles.sourceWeak : null]}>{authenticity}</Text>
          {sourceText ? <Text style={styles.narrator}>{sourceText}</Text> : null}
          {themeLabel ? (
            <View style={styles.themePill}>
              <Text style={styles.themeText}>{themeLabel}</Text>
            </View>
          ) : null}
        </View>
        <Sprout />
      </View>
      {weakNote ? <WeakHadithNotice note={weakNote} /> : null}
      {commentary ? <HadithCommentary c={commentary} /> : null}
      {onOpenBook ? (
        <Pressable accessibilityRole="link" accessibilityLabel="تابع القراءة في رياض الصالحين" onPress={tap(onOpenBook)} style={styles.openBook} hitSlop={6}>
          <Text style={styles.openBookText}>تابع في رياض الصالحين</Text>
          <Ionicons name="chevron-back" size={14} color={COLORS.goldDeep} />
        </Pressable>
      ) : null}
    </ReadableCard>
  );
};

const styles = StyleSheet.create({
  actions: { flexDirection: "row-reverse", gap: 2 },
  actionBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
  quoteMark: { position: "absolute", top: 34, left: 14, fontSize: 110, lineHeight: 120, color: COLORS.goldTintStrong, fontFamily: FONTS.quranBold },
  introSpace: { height: 10 },
  intro: { marginTop: 14, fontSize: 13.5, color: COLORS.textMuted, fontFamily: FONTS.semiBold, textAlign: "right" },
  text: { marginTop: 6, fontSize: 21, lineHeight: 38, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  highlight: { color: COLORS.goldInk },
  journey: { marginTop: 12, flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  journeyText: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  journeyTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: COLORS.goldTintStrong, overflow: "hidden", flexDirection: "row-reverse" },
  journeyFill: { height: 4, borderRadius: 2, backgroundColor: COLORS.gold },
  moreBtn: { marginTop: 4, flexDirection: "row-reverse", alignItems: "center", gap: 4, alignSelf: "flex-end", minHeight: 32 },
  moreText: { fontSize: 13.5, color: COLORS.goldInk, fontFamily: FONTS.bold, fontWeight: "700" },
  openBook: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.borderSoft, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 4, minHeight: 40 },
  openBookText: { fontSize: 13.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  foot: { marginTop: 10, flexDirection: "row-reverse", alignItems: "flex-end", gap: 10 },
  source: { fontSize: 13, color: COLORS.success, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  sourceWeak: { color: COLORS.textMid },
  narrator: { marginTop: 2, fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  themePill: { marginTop: 10, alignSelf: "flex-end", backgroundColor: COLORS.goldTint, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  themeText: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, fontWeight: "600" },
  sprout: { width: 78, height: 88 },
});
