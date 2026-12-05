/**
 * عناصر واجهة مشتركة بهوية «مع النبي ﷺ»: حركة الظهور، الضغط المرن،
 * رأس الشاشة، عنوان القسم، شريط التقدم، الشارة.
 */
import React, { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { COLORS, RADIUS } from "../../constants/theme";
import { FONTS } from "../../constants/fonts";
import { HOME_ROUTE } from "../../constants/routes";

/* ---------- احترام إعداد «تقليل الحركة» في الجهاز ---------- */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => alive && setReduced(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/* ---------- ظهور تدريجي من الأسفل ---------- */
export const FadeInView: React.FC<{
  delay?: number;
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}> = ({ delay = 0, distance = 16, duration = 450, style, children }) => {
  const [v] = useState(() => new Animated.Value(0));
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [v, delay, duration, reduceMotion]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

/* ---------- زر بضغط مرن ---------- */
export const PressableScale: React.FC<
  PressableProps & {
    style?: StyleProp<ViewStyle>;
    /** تنسيق الغلاف الخارجي (مثل flex: 1) */
    containerStyle?: StyleProp<ViewStyle>;
    scaleTo?: number;
    haptic?: boolean;
    children: React.ReactNode;
  }
> = ({ style, containerStyle, scaleTo = 0.97, haptic = true, onPress, children, ...rest }) => {
  const [s] = useState(() => new Animated.Value(1));
  const to = (val: number) =>
    Animated.spring(s, { toValue: val, friction: 10, tension: 260, useNativeDriver: true }).start();
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={containerStyle}
      onPressIn={() => to(scaleTo)}
      onPressOut={() => to(1)}
      onPress={(e) => {
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPress?.(e);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
};

/* ---------- زر بشفافية عند الضغط (بديل TouchableOpacity على Pressable) ---------- */
export const OpacityPressable: React.FC<
  PressableProps & { style?: StyleProp<ViewStyle>; activeOpacity?: number }
> = ({ style, activeOpacity = 0.7, ...rest }) => (
  <Pressable
    accessibilityRole="button"
    {...rest}
    style={({ pressed }) => [style, pressed ? { opacity: activeOpacity } : null]}
  />
);

/* ---------- رأس الشاشة ---------- */
export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: (() => void) | false;
  right?: React.ReactNode;
}> = ({ title, subtitle, onBack, right }) => (
  <View style={styles.header}>
    {onBack !== false && (
      <PressableScale
        style={styles.headerBtn}
        onPress={() => (onBack ? onBack() : router.canGoBack() ? router.back() : router.replace(HOME_ROUTE))}
        accessibilityLabel="رجوع"
      >
        <Ionicons name="chevron-forward" size={22} color={COLORS.brand} />
      </PressableScale>
    )}
    <View style={styles.headerText}>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      {!!subtitle && (
        <Text style={styles.headerSubtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      )}
    </View>
    {right ?? (onBack !== false ? <View style={{ width: 42 }} /> : null)}
  </View>
);

/* ---------- عنوان القسم ---------- */
export const SectionTitle: React.FC<{
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ title, subtitle, action, onAction, style }) => (
  <View style={[styles.section, style]}>
    <View style={{ flex: 1 }}>
      <View style={styles.sectionRow}>
        <View style={styles.sectionBar} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {!!subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
    {!!action && (
      <Pressable onPress={onAction} hitSlop={8}>
        <Text style={styles.sectionAction}>{action}</Text>
      </Pressable>
    )}
  </View>
);

/* ---------- شريط التقدم المتحرك ---------- */
export const ProgressBar: React.FC<{
  value: number; // 0..1
  height?: number;
  color?: string;
  track?: string;
  style?: StyleProp<ViewStyle>;
}> = ({ value, height = 8, color = COLORS.gold, track = COLORS.beige, style }) => {
  const [w] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(w, {
      toValue: Math.max(0, Math.min(1, value)),
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [w, value]);
  return (
    <View style={[{ height, borderRadius: height / 2, backgroundColor: track, overflow: "hidden" }, style]}>
      <Animated.View
        style={{
          height,
          borderRadius: height / 2,
          backgroundColor: color,
          width: "100%",
          // نحرّك scaleX على خيط الواجهة بدل العرض (يمتلئ من اليمين)
          transformOrigin: "right",
          transform: [{ scaleX: w }],
        }}
      />
    </View>
  );
};

/* ---------- شارة صغيرة ---------- */
export const Chip: React.FC<{
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: "gold" | "brown" | "success" | "danger" | "muted" | "dark";
  style?: StyleProp<ViewStyle>;
}> = ({ label, icon, tone = "gold", style }) => {
  const t = CHIP_TONES[tone];
  return (
    <View style={[styles.chip, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      {icon ? <Ionicons name={icon} size={12} color={t.fg} /> : null}
      <Text style={[styles.chipText, { color: t.fg }]}>{label}</Text>
    </View>
  );
};

const CHIP_TONES = {
  gold: { bg: COLORS.goldTint, border: COLORS.border, fg: COLORS.goldDeep },
  brown: { bg: COLORS.beige, border: COLORS.border, fg: COLORS.brandSoft },
  success: { bg: COLORS.successTint, border: COLORS.successBorder, fg: COLORS.success },
  danger: { bg: COLORS.dangerTint, border: COLORS.dangerBorder, fg: COLORS.danger },
  muted: { bg: COLORS.beige, border: COLORS.mapLand, fg: COLORS.textMuted },
  dark: { bg: "rgba(215,173,65,0.14)", border: "rgba(215,173,65,0.35)", fg: COLORS.goldLight },
} as const;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
    gap: 10,
  },
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: { flex: 1, alignItems: "flex-end" },
  headerTitle: {
    fontSize: 24,
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontWeight: "800",
    textAlign: "right",
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12.5,
    color: COLORS.textMid,
    fontFamily: FONTS.regular,
    textAlign: "right",
  },
  section: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    paddingHorizontal: 18,
    marginTop: 22,
    marginBottom: 12,
  },
  sectionRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  sectionBar: { width: 4, height: 18, borderRadius: 2, backgroundColor: COLORS.gold },
  sectionTitle: {
    fontSize: 17,
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontWeight: "800",
    textAlign: "right",
  },
  sectionSubtitle: {
    marginTop: 3,
    marginRight: 12,
    fontSize: 12,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    textAlign: "right",
  },
  sectionAction: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold },
  chip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  chipText: { fontSize: 11.5, fontFamily: FONTS.semiBold, fontWeight: "600" },
});
