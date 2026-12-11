/**
 * سلّم الرتب: يفتح من علامة اللمبة بجانب الرتبة في «رحلتي».
 * يعرض كل الرتب بالترتيب على خط واحد (المنجزة، والحالية، والقادمة)، وكم باقي للرتبة التالية،
 * وطرق جمع النقاط، حتى يتحمس المستخدم للاستمرار.
 */
import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SHADOW } from "../../constants/theme";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals as ar } from "../../utils/arabicNumerals";
import {
  READ_ALL_BONUS,
  READ_POINTS,
  RANKS,
  SEERAH_CORRECT_POINTS,
  SEERAH_STAGE_POINTS,
  getLevelInfo,
} from "../../store/UserStore";

type IconName = keyof typeof Ionicons.glyphMap;

/** طرق جمع النقاط (نفس القيم المستخدمة في المتجر) */
const WAYS: { icon: IconName; text: string; pts: string }[] = [
  { icon: "reader-outline", text: "قراءة حديث اليوم أو آيته أو اسم من الأسماء الحسنى", pts: `+${ar(READ_POINTS)}` },
  { icon: "checkmark-done-outline", text: "إكمال ورد اليوم كاملاً", pts: `+${ar(READ_ALL_BONUS)}` },
  { icon: "help-circle-outline", text: "إجابة سؤال اليوم صحيحة", pts: "+١٠" },
  { icon: "heart-outline", text: "كل ٥ صلوات على النبي ﷺ", pts: "+١" },
  { icon: "map-outline", text: "كل إجابة صحيحة في درب السيرة", pts: `+${ar(SEERAH_CORRECT_POINTS)}` },
  { icon: "flag-outline", text: "إنهاء مرحلة في درب السيرة", pts: `+${ar(SEERAH_STAGE_POINTS)}` },
  { icon: "library-outline", text: "إتمام باب من رياض الصالحين", pts: "+٢٠" },
];

export function RanksSheet({ visible, points, onClose }: { visible: boolean; points: number; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { rankIndex } = getLevelInfo(points);
  const current = RANKS[rankIndex];
  const next = RANKS[rankIndex + 1];
  const span = next ? next.min - current.min : 1;
  const progress = next ? Math.min(1, (points - current.min) / span) : 1;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="إغلاق" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.grabber} />
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} accessibilityRole="header">
                سلّم الرتب
              </Text>
              <Text style={styles.subtitle}>اجمع النقاط، وارتقِ درجة بعد درجة</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn} accessibilityRole="button" accessibilityLabel="إغلاق">
              <Ionicons name="close" size={18} color={COLORS.textMid} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
            {/* رتبتك الحالية */}
            <View style={styles.now}>
              <View style={styles.nowIcon}>
                <Ionicons name={current.icon as IconName} size={24} color={COLORS.onGold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.nowCap}>رتبتك الحالية</Text>
                <Text style={styles.nowTitle}>{current.title}</Text>
              </View>
              <View style={styles.nowPts}>
                <Text style={styles.nowPtsNum}>{ar(points)}</Text>
                <Text style={styles.nowPtsCap}>نقطة</Text>
              </View>
            </View>
            <View style={styles.nextBox}>
              <View style={styles.track}>
                <View style={[styles.bar, { width: `${Math.round(progress * 100)}%` }]} />
              </View>
              <Text style={styles.nextText}>
                {next
                  ? `باقي لك ${ar(next.min - points)} نقطة على رتبة «${next.title}»`
                  : "وصلت لأعلى رتبة، بارك الله فيك وفي استمرارك"}
              </Text>
            </View>

            {/* السلّم */}
            <Text style={styles.section}>كل الرتب</Text>
            <View>
              {RANKS.map((r, i) => {
                const done = i < rankIndex;
                const on = i === rankIndex;
                const last = i === RANKS.length - 1;
                return (
                  <View key={r.title} style={styles.row}>
                    <View style={styles.rail}>
                      <View style={[styles.railLine, i === 0 && styles.hidden, (done || on) && styles.railOn]} />
                      <View style={[styles.dot, done && styles.dotDone, on && styles.dotOn]}>
                        <Ionicons
                          name={done ? "checkmark" : i > rankIndex ? "lock-closed" : (r.icon as IconName)}
                          size={on ? 18 : 14}
                          color={on ? COLORS.onGold : done ? COLORS.goldDeep : COLORS.textMuted}
                        />
                      </View>
                      <View style={[styles.railLine, last && styles.hidden, done && styles.railOn]} />
                    </View>
                    <View style={[styles.card, on && styles.cardOn, i > rankIndex && styles.cardLocked]}>
                      <View style={styles.cardHead}>
                        <Text style={[styles.rankTitle, i > rankIndex && styles.mutedText]}>{r.title}</Text>
                        <Text style={[styles.rankMin, on && styles.rankMinOn]}>
                          {r.min === 0 ? "البداية" : `${ar(r.min)} نقطة`}
                        </Text>
                      </View>
                      <Text style={styles.rankDesc}>{r.desc}</Text>
                      {on && <Text style={styles.youTag}>أنت هنا</Text>}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* طرق جمع النقاط */}
            <Text style={styles.section}>كيف تجمع النقاط؟</Text>
            <View style={styles.ways}>
              {WAYS.map((w, i) => (
                <View key={w.text} style={[styles.way, i > 0 && styles.wayLine]}>
                  <View style={styles.wayIcon}>
                    <Ionicons name={w.icon} size={16} color={COLORS.goldInk} />
                  </View>
                  <Text style={styles.wayText}>{w.text}</Text>
                  <Text style={styles.wayPts}>{w.pts}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(15,12,8,0.45)" },
  sheet: {
    maxHeight: "90%",
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  grabber: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: COLORS.border, marginBottom: 12 },
  head: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 12, marginBottom: 14 },
  title: { fontSize: 24, lineHeight: 40, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "right" },
  subtitle: { fontSize: 13, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.beige, alignItems: "center", justifyContent: "center" },

  now: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    ...SHADOW.card,
  },
  nowIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.gold, alignItems: "center", justifyContent: "center" },
  nowCap: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  nowTitle: { fontSize: 20, lineHeight: 34, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "right" },
  nowPts: { alignItems: "center" },
  nowPtsNum: { fontSize: 20, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800" },
  nowPtsCap: { fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.regular },
  nextBox: { marginTop: 12, marginBottom: 4, gap: 8 },
  track: { height: 8, borderRadius: 4, backgroundColor: COLORS.beige, overflow: "hidden", flexDirection: "row-reverse" },
  bar: { height: 8, borderRadius: 4, backgroundColor: COLORS.gold },
  nextText: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.semiBold, textAlign: "right" },

  section: { marginTop: 22, marginBottom: 10, fontSize: 17, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },

  row: { flexDirection: "row-reverse", gap: 10 },
  rail: { width: 36, alignItems: "center" },
  railLine: { flex: 1, width: 2, minHeight: 8, backgroundColor: COLORS.border },
  railOn: { backgroundColor: COLORS.gold },
  hidden: { opacity: 0 },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { borderColor: COLORS.gold, backgroundColor: COLORS.goldTint },
  dotOn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.gold, borderColor: COLORS.goldTintStrong, borderWidth: 3 },
  card: {
    flex: 1,
    marginVertical: 5,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    gap: 3,
  },
  cardOn: { borderColor: COLORS.gold, backgroundColor: COLORS.goldTint, ...SHADOW.card },
  cardLocked: { backgroundColor: COLORS.surfaceWarm },
  cardHead: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  rankTitle: { flex: 1, fontSize: 15.5, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  mutedText: { color: COLORS.textMid },
  rankMin: { fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.semiBold },
  rankMinOn: { color: COLORS.goldDeep },
  rankDesc: { fontSize: 12.5, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  youTag: {
    alignSelf: "flex-end",
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.gold,
    color: COLORS.onGold,
    fontSize: 11,
    fontFamily: FONTS.bold,
    fontWeight: "700",
    overflow: "hidden",
  },

  ways: { borderRadius: RADIUS.lg, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.borderSoft, paddingHorizontal: 14 },
  way: { flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingVertical: 11 },
  wayLine: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  wayIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  wayText: { flex: 1, fontSize: 13.5, lineHeight: 21, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  wayPts: { fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
});
