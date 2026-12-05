/**
 * بطاقة محتوى اليوم القابلة للقراءة: الضغط على البطاقة نفسها يسجّل القراءة.
 * لكل نوع لونه الخفيف الخاص، وعند القراءة: إطار أخضر، شارة ✓ تنبض، و«+٢» تطفو وتختفي.
 * البطاقة نفسها ليست «زراً» (accessible={false}) لأن بداخلها أزراراً (مشاركة، حفظ، الشرح…):
 * زر داخل زر ممنوع على الويب، وعلى iOS يخفي الأزرار الداخلية عن قارئ الشاشة.
 * لقارئ الشاشة: عنوان البطاقة هو زر «علّم كمقروء».
 */
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useReducedMotion } from "./ui";
import { COLORS, RADIUS } from "../constants/theme";
import { FONTS } from "../constants/fonts";

export type ReadableTone = "hadith" | "verse" | "name" | "sunnah";

export const READABLE_THEME: Record<
  ReadableTone,
  { bg: string; border: string; ink: string; soft: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  hadith: { bg: COLORS.surface, border: COLORS.border, ink: COLORS.goldInk, soft: COLORS.goldTint, icon: "chatbubble-ellipses" },
  verse: { bg: COLORS.sageTint, border: COLORS.sageBorder, ink: COLORS.sageInk, soft: COLORS.surface, icon: "book" },
  name: { bg: COLORS.nightTint, border: COLORS.nightBorder, ink: COLORS.nightInk, soft: COLORS.surface, icon: "sparkles" },
  sunnah: { bg: COLORS.roseTint, border: COLORS.roseBorder, ink: COLORS.rose, soft: COLORS.surface, icon: "leaf" },
};

interface ReadableCardProps {
  tone: ReadableTone;
  label: string;
  read: boolean;
  onRead?: () => void;
  /** عنصر على يسار الرأس (أزرار مشاركة، رقم الآية...) */
  headerAccessory?: React.ReactNode;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** نص البطاقة كاملاً (غير مستخدم الآن: قارئ الشاشة يقرأ المحتوى نفسه) */
  accessibilityText?: string;
}

export const ReadableCard: React.FC<ReadableCardProps> = ({
  tone,
  label,
  read,
  onRead,
  headerAccessory,
  children,
  style,
}) => {
  const theme = READABLE_THEME[tone];
  const reduceMotion = useReducedMotion();
  const [press] = useState(() => new Animated.Value(1));
  const [badge] = useState(() => new Animated.Value(read ? 1 : 0));
  const [float] = useState(() => new Animated.Value(0));
  const wasRead = useRef(read);

  useEffect(() => {
    if (read && !wasRead.current) {
      if (reduceMotion) {
        badge.setValue(1);
      } else {
        badge.setValue(0);
        float.setValue(0);
        Animated.parallel([
          Animated.sequence([
            Animated.timing(badge, { toValue: 1.25, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(badge, { toValue: 1, duration: 160, useNativeDriver: true }),
          ]),
          Animated.timing(float, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ]).start();
      }
    }
    if (!read) badge.setValue(0);
    wasRead.current = read;
  }, [read, badge, float, reduceMotion]);

  const pressTo = (v: number) =>
    Animated.timing(press, { toValue: v, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();

  const handlePress = () => {
    if (read || !onRead) {
      Haptics.selectionAsync().catch(() => {});
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onRead();
  };

  return (
    <Pressable onPress={handlePress} onPressIn={() => pressTo(0.98)} onPressOut={() => pressTo(1)} accessible={false}>
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: theme.bg, borderColor: read ? COLORS.successBorder : theme.border },
          read ? styles.cardRead : null,
          style,
          { transform: [{ scale: press }] },
        ]}
      >
        <View style={styles.head}>
          <Pressable
            style={styles.headRight}
            onPress={handlePress}
            accessibilityRole="button"
            accessibilityState={{ checked: read }}
            accessibilityLabel={`${label}${read ? "، مقروء" : ""}`}
            accessibilityHint={read ? undefined : "اضغط بعد القراءة لتسجيلها"}
          >
            <View style={[styles.iconDot, { backgroundColor: read ? COLORS.successTint : theme.soft }]}>
              {read ? (
                <Animated.View style={{ transform: [{ scale: badge }] }}>
                  <Ionicons name="checkmark" size={15} color={COLORS.success} />
                </Animated.View>
              ) : (
                <Ionicons name={theme.icon} size={14} color={theme.ink} />
              )}
            </View>
            <Text style={[styles.label, { color: read ? COLORS.success : theme.ink }]}>{read ? `${label}، مقروء` : label}</Text>
          </Pressable>
          {headerAccessory}
        </View>

        {children}

        {!read ? <Text style={[styles.hint, { color: theme.ink }]}>اضغط على البطاقة بعد القراءة</Text> : null}

        {/* «+٢» تطفو لحظة القراءة */}
        {read ? (
          <Animated.Text
            pointerEvents="none"
            style={[
              styles.float,
              {
                opacity: float.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [6, -26] }) }],
              },
            ]}
          >
            +٢
          </Animated.Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: 18,
    overflow: "hidden",
  },
  cardRead: { borderWidth: 1.5 },
  head: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", minHeight: 32 },
  headRight: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  iconDot: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 14, fontFamily: FONTS.bold, fontWeight: "700" },
  hint: { marginTop: 14, fontSize: 11.5, fontFamily: FONTS.regular, textAlign: "center", opacity: 0.75 },
  float: {
    position: "absolute",
    top: 14,
    left: 18,
    fontSize: 15,
    color: COLORS.success,
    fontFamily: FONTS.bold,
    fontWeight: "800",
  },
});
