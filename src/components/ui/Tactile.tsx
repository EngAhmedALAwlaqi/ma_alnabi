/**
 * لغة «الإعدادات» الملموسة: بطاقات بظل خفيف، مربعات أيقونات ملونة،
 * صفوف تضغط بمرونة واهتزاز، ومفاتيح تشغيل — لاستخدامها في حسابي والتحديات.
 */
import React, { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleProp, StyleSheet, Switch, Text, View, ViewStyle } from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SHADOW } from "../../constants/theme";
import { FONTS } from "../../constants/fonts";
import { PressableScale, useReducedMotion } from "./index";

type IconName = keyof typeof Ionicons.glyphMap;

export type TileTone = "gold" | "rose" | "fire" | "night" | "success" | "brand" | "danger";

const TONES: Record<TileTone, { bg: string; fg: string }> = {
  gold: { bg: COLORS.goldTint, fg: COLORS.goldInk },
  rose: { bg: COLORS.roseTint, fg: COLORS.rose },
  fire: { bg: COLORS.roseTint, fg: COLORS.fire },
  night: { bg: COLORS.nightTint, fg: COLORS.nightInk },
  success: { bg: COLORS.successTint, fg: COLORS.success },
  brand: { bg: COLORS.beige, fg: COLORS.brand },
  danger: { bg: COLORS.dangerTint, fg: COLORS.danger },
};

/* ---------- مربع أيقونة ملون ---------- */
export const IconTile: React.FC<{ icon: IconName; tone?: TileTone; size?: number }> = ({ icon, tone = "gold", size = 38 }) => {
  const t = TONES[tone];
  return (
    <View
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.32, backgroundColor: t.bg }]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Ionicons name={icon} size={size * 0.5} color={t.fg} />
    </View>
  );
};

/* ---------- بطاقة بظل ---------- */
export const Card: React.FC<{ children: React.ReactNode; style?: StyleProp<ViewStyle> }> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

/* ---------- صف قائمة ملموس ---------- */
export const ListRow: React.FC<{
  icon: IconName;
  tone?: TileTone;
  title: string;
  subtitle?: string;
  value?: string;
  valueTone?: "default" | "success" | "danger";
  first?: boolean;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitch?: (v: boolean) => void;
  right?: React.ReactNode;
  danger?: boolean;
}> = ({ icon, tone = "gold", title, subtitle, value, valueTone = "default", first, onPress, switchValue, onSwitch, right, danger }) => {
  const body = (
    <View style={[styles.row, !first && styles.rowBorder]}>
      <IconTile icon={icon} tone={danger ? "danger" : tone} />
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, danger && { color: COLORS.danger }]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      {value ? (
        <Text
          style={[
            styles.rowValue,
            valueTone === "success" && { color: COLORS.success },
            valueTone === "danger" && { color: COLORS.danger },
          ]}
        >
          {value}
        </Text>
      ) : null}
      {right}
      {onSwitch ? (
        <Switch
          value={!!switchValue}
          onValueChange={onSwitch}
          trackColor={{ true: COLORS.gold, false: COLORS.border }}
          thumbColor={COLORS.surface}
          accessibilityLabel={title}
        />
      ) : onPress ? (
        <Ionicons name="chevron-back" size={18} color={COLORS.textMuted} />
      ) : null}
    </View>
  );
  return onPress && !onSwitch ? (
    <PressableScale onPress={onPress} scaleTo={0.98} accessibilityLabel={title}>
      {body}
    </PressableScale>
  ) : (
    body
  );
};

/* ---------- زر «تمت القراءة» ---------- */
export const ReadToggle: React.FC<{ read: boolean; onPress: () => void; label?: string }> = ({ read, onPress, label = "علّم كمقروء" }) => {
  const [pop] = useState(() => new Animated.Value(1));
  const reduceMotion = useReducedMotion();
  const wasRead = useRef(read);
  // نبضة صغيرة للعلامة لحظة التسجيل فقط
  useEffect(() => {
    if (read && !wasRead.current && !reduceMotion) {
      Animated.sequence([
        Animated.timing(pop, { toValue: 1.25, duration: 140, useNativeDriver: true }),
        Animated.timing(pop, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();
    }
    wasRead.current = read;
  }, [read, pop, reduceMotion]);

  return (
    <Pressable
      disabled={read}
      onPress={() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ checked: read, disabled: read }}
      accessibilityLabel={read ? "تمت القراءة" : label}
      style={({ pressed }) => [styles.read, read ? styles.readDone : null, pressed ? { transform: [{ scale: 0.97 }] } : null]}
    >
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <Ionicons name={read ? "checkmark-circle" : "ellipse-outline"} size={19} color={read ? COLORS.success : COLORS.goldInk} />
      </Animated.View>
      <Text style={[styles.readText, read ? { color: COLORS.success } : null]}>{read ? "تمت القراءة" : label}</Text>
      {!read ? <Text style={styles.readPoints}>+٢</Text> : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center" },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    ...SHADOW.card,
  },
  row: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingVertical: 13, minHeight: 60 },
  rowBorder: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  rowText: { flex: 1, alignItems: "flex-end" },
  rowTitle: { fontSize: 15, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  rowSub: { marginTop: 2, fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  read: {
    marginTop: 14,
    alignSelf: "stretch",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.goldTint,
  },
  readDone: { borderColor: COLORS.successBorder, backgroundColor: COLORS.successTint },
  readText: { fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  readPoints: { fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.semiBold },
  rowValue: { fontSize: 14.5, color: COLORS.textMid, fontFamily: FONTS.bold, fontWeight: "700", fontVariant: ["tabular-nums"] },
});
