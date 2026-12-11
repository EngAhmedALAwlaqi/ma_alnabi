/**
 * رأس «رحلتي»: شريط علوي (العنوان والإعدادات)، ثم بطاقة فاتحة ناعمة:
 * سطر الهوية (الاسم والرتبة وتاريخ العضوية، وبجانبه ختم المستوى على شكل نجمة ثمانية)،
 * ثم الأرقام والتقدّم. البطاقة كلها تنضغط وتفتح «معلوماتي».
 * الحركة الوحيدة: شريط التقدّم يتعبّى عند الظهور.
 */
import React, { useEffect, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { PressableScale, useReducedMotion } from "../ui";
import { RanksSheet } from "./RanksSheet";
import { RANKS, getLevelInfo } from "../../store/UserStore";
import { COLORS, RADIUS, SHADOW } from "../../constants/theme";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals as ar } from "../../utils/arabicNumerals";

const PEARL = COLORS.surfaceWarm;
const SAND = COLORS.mapLand;
const POINTS_PER_LEVEL = 200;

/* ختم المستوى: نجمة ثمانية (مربعان متراكبان) */
const SEAL = 78;
function starPoints(c: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 8) * i - Math.PI / 2;
    pts.push(`${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}
const STAR_OUTER = starPoints(SEAL / 2, 38, 31.5);
const STAR_INNER = starPoints(SEAL / 2, 32, 26.5);

type Props = {
  fullName: string;
  points: number;
  streak: number;
  salawatTotal: number;
  memberSince: string;
};

export function ProfileHeader(p: Props) {
  const level = getLevelInfo(p.points);
  const nextRank = RANKS.find((r) => r.min > p.points);
  // هدف المستوى التالي بمجموع النقاط، عشان يطابق رقم «نقطة» فوق
  const nextAt = level.level * POINTS_PER_LEVEL;
  const reduceMotion = useReducedMotion();
  const [fill] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) {
      fill.setValue(level.progress);
      return;
    }
    Animated.timing(fill, { toValue: level.progress, duration: 900, delay: 200, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [fill, level.progress, reduceMotion]);

  const width = fill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  const editAccount = () => router.push("/account");
  const [ranksOpen, setRanksOpen] = useState(false);

  return (
    <View>
      {/* الشريط العلوي */}
      <View style={styles.topBar}>
        <Text style={styles.title} accessibilityRole="header">
          رحلتي
        </Text>
        <PressableScale style={styles.iconBtn} onPress={() => router.push("/settings")} accessibilityLabel="الإعدادات">
          <Ionicons name="settings-outline" size={20} color={COLORS.textMid} />
        </PressableScale>
      </View>

      {/* البطاقة: تضغطها وتفتح معلوماتي */}
      <Pressable
        onPress={editAccount}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        accessibilityRole="button"
        accessibilityLabel={`${p.fullName}، ${level.rank}. اضغط لتعديل معلوماتي`}
      >
        <View style={styles.editHint} pointerEvents="none">
          <Ionicons name="create-outline" size={14} color={COLORS.goldDeep} />
          <Text style={styles.editHintText}>تعديل</Text>
        </View>
        <View style={styles.identity}>
          <View style={styles.who}>
            <Text style={styles.name} numberOfLines={2}>
              {p.fullName}
            </Text>
            <View style={styles.rankRow}>
              <Text style={styles.rank}>{level.rank}</Text>
              <Pressable
                onPress={() => setRanksOpen(true)}
                hitSlop={10}
                style={({ pressed }) => [styles.bulb, pressed && { opacity: 0.6 }]}
                accessibilityRole="button"
                accessibilityLabel="عرض سلّم الرتب كاملاً"
              >
                <Ionicons name="bulb-outline" size={14} color={COLORS.goldDeep} />
              </Pressable>
            </View>
            <Text style={styles.since}>عضو منذ {p.memberSince}</Text>
          </View>

          <View style={styles.seal} accessible accessibilityLabel={`المستوى ${ar(level.level)}`}>
            <Svg width={SEAL} height={SEAL} style={StyleSheet.absoluteFill}>
              <Polygon points={STAR_OUTER} fill={COLORS.goldTint} stroke={COLORS.gold} strokeWidth={1.2} />
              <Polygon points={STAR_INNER} fill="none" stroke={COLORS.gold} strokeOpacity={0.45} strokeWidth={0.8} />
            </Svg>
            <Text style={styles.sealNum}>{ar(level.level)}</Text>
            <Text style={styles.sealCap}>المستوى</Text>
          </View>
        </View>

        <View style={styles.stats}>
          {[
            { v: p.points, l: "نقطة" },
            { v: p.streak, l: "أيام متتالية" },
            { v: p.salawatTotal, l: "صلاة على النبي ﷺ" },
          ].map((s, i) => (
            <View key={s.l} style={[styles.stat, i > 0 && styles.statSep]}>
              <Text style={styles.statValue}>{ar(s.v)}</Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                {s.l}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.levelBox}>
          <View style={styles.levelHead}>
            <Text style={styles.levelTitle}>التقدّم للمستوى {ar(level.level + 1)}</Text>
            <Text style={styles.levelCount}>
              {ar(p.points)} من {ar(nextAt)} نقطة
            </Text>
          </View>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: nextAt - POINTS_PER_LEVEL, max: nextAt, now: p.points }}
          >
            <Animated.View style={[styles.bar, { width }]} />
          </View>
          {nextRank ? <Text style={styles.nextRank}>الرتبة التالية «{nextRank.title}» عند {ar(nextRank.min)} نقطة</Text> : null}
        </View>
      </Pressable>

      <RanksSheet visible={ranksOpen} points={p.points} onClose={() => setRanksOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { marginTop: 6, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 26, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800" },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    marginTop: 14,
    backgroundColor: PEARL,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: SAND,
    padding: 20,
    ...SHADOW.card,
  },
  cardPressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  editHint: {
    position: "absolute",
    top: 14,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: SAND,
  },
  editHintText: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, fontWeight: "600" },
  identity: { marginTop: 18, flexDirection: "row-reverse", alignItems: "center", gap: 16 },
  who: { flex: 1, alignItems: "flex-end" },
  name: { fontSize: 26, lineHeight: 38, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "right" },
  rankRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6, marginTop: 2 },
  bulb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  rank: { fontSize: 15, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, fontWeight: "600", textAlign: "right" },
  since: { marginTop: 4, fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },

  seal: { width: SEAL, height: SEAL, alignItems: "center", justifyContent: "center" },
  sealNum: { fontSize: 24, lineHeight: 28, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
  sealCap: { fontSize: 9.5, color: COLORS.textMid, fontFamily: FONTS.semiBold, fontWeight: "600" },

  stats: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: SAND, flexDirection: "row-reverse" },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  statSep: { borderRightWidth: 1, borderRightColor: COLORS.borderSoft },
  statValue: { fontSize: 22, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", fontVariant: ["tabular-nums"] },
  statLabel: { fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.regular },

  levelBox: { marginTop: 18, backgroundColor: COLORS.goldTint, borderRadius: RADIUS.md, padding: 14, gap: 8 },
  levelHead: { flexDirection: "row-reverse", alignItems: "baseline", justifyContent: "space-between" },
  levelTitle: { fontSize: 14, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700" },
  levelCount: { fontSize: 12.5, color: COLORS.textMid, fontFamily: FONTS.semiBold, fontWeight: "600", fontVariant: ["tabular-nums"] },
  track: { height: 6, borderRadius: 3, backgroundColor: SAND, overflow: "hidden", flexDirection: "row-reverse" },
  bar: { height: 6, borderRadius: 3, backgroundColor: COLORS.gold },
  nextRank: { fontSize: 12, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },

});
