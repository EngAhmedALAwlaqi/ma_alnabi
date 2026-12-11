/**
 * بطاقة «سنة اليوم»: إطار مزدوج رفيع مثل حواشي المصحف، على سطح فاتح.
 * للقراءة والتعرّف على هديه ﷺ، بدون علامة إنجاز.
 */
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import type { Sunnah } from "../data/sunanDuas";

type IconName = keyof typeof Ionicons.glyphMap;

export const SunnahOfDayCard: React.FC<{ sunnah: Sunnah; onPress?: () => void }> = ({ sunnah, onPress }) => {
  const proof = sunnah.proofs[0];
  const quote = sunnah.virtue || proof?.text || "";
  const ref = sunnah.virtue ? sunnah.virtueRef : proof?.ref;
  const content = (
    <View style={styles.inner}>
      <View style={styles.top}>
        <Text style={styles.kicker}>سنة اليوم</Text>
        <View style={styles.whenPill}>
          <Ionicons name={sunnah.icon as IconName} size={12} color={COLORS.goldInk} />
          <Text style={styles.when}>{sunnah.when}</Text>
        </View>
      </View>
      <Text style={styles.title}>{sunnah.title}</Text>
      <View style={styles.rule}>
        <View style={styles.ruleLine} />
        <View style={styles.ruleDiamond} />
        <View style={styles.ruleLine} />
      </View>
      <Text style={styles.quote} numberOfLines={onPress ? 5 : undefined}>
        {quote}
      </Text>
      {!!ref && <Text style={styles.ref}>{ref}</Text>}
      {onPress ? (
        <View style={styles.more}>
          <Text style={styles.moreText}>فضلها ودليلها</Text>
          <Ionicons name="chevron-back" size={14} color={COLORS.goldDeep} />
        </View>
      ) : null}
    </View>
  );
  return onPress ? (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.frame, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityLabel={`سنة اليوم: ${sunnah.title}`}
      accessibilityHint="يفتح فضلها ودليلها"
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.frame}>{content}</View>
  );
};

const styles = StyleSheet.create({
  frame: {
    marginHorizontal: 16,
    marginBottom: 6,
    padding: 5,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    ...SHADOW.card,
  },
  inner: {
    borderRadius: RADIUS.lg - 5,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.goldTint,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 16,
  },
  top: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 8 },
  kicker: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  whenPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    flexShrink: 1,
  },
  when: { fontSize: 11, color: COLORS.textMid, fontFamily: FONTS.semiBold, flexShrink: 1 },
  title: { marginTop: 10, fontSize: 25, lineHeight: 40, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "center" },
  rule: { flexDirection: "row", alignItems: "center", alignSelf: "center", width: "46%", gap: 6, marginTop: 2, marginBottom: 10 },
  ruleLine: { flex: 1, height: 1, backgroundColor: COLORS.successBorder },
  ruleDiamond: { width: 6, height: 6, backgroundColor: COLORS.gold, transform: [{ rotate: "45deg" }] },
  quote: { fontSize: 16, lineHeight: 30, color: COLORS.brandSoft, fontFamily: FONTS.quranRegular, textAlign: "center" },
  ref: { marginTop: 8, fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "center" },
  more: { marginTop: 12, flexDirection: "row-reverse", alignSelf: "center", alignItems: "center", gap: 2 },
  moreText: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
});
