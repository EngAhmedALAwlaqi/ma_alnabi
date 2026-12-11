import React, { useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { FONTS } from "../constants/fonts";
import { COLORS } from "../constants/theme";

interface SalawatCardProps {
  initialCount?: number;
  goal?: number;
  onIncrement?: (newCount: number) => void;
}

export const SalawatCard: React.FC<SalawatCardProps> = ({
  initialCount = 0,
  goal = 100,
  onIncrement,
}) => {
  const count = initialCount;
  const [scaleAnim] = useState(() => new Animated.Value(1));

  const handlePress = () => {
    // 1. Haptic feedback
    const nextCount = count + 1;
    if (nextCount % goal === 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    // 2. Pulse animation on tap
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.97,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 9,
        tension: 140,
        useNativeDriver: true,
      }),
    ]).start();

    onIncrement?.(nextCount);
  };

  // يبدأ فاضي عند الصفر، ويمتلي لين يوصل الهدف، وبعد الهدف يبدأ دورة جديدة
  const inRound = count === 0 ? 0 : count % goal || goal;
  const progressPercent = Math.min(100, Math.round((inRound / goal) * 100));

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, styles.wrapper]}>
      <Pressable
        onPress={handlePress}
        style={styles.container}
        accessibilityRole="button"
        accessibilityLabel={`تذكير الصلاة على النبي، العداد الحالي ${count}`}
      >
        {/* الصف العلوي */}
        <View style={styles.topRow}>
          {/* الجانب الأيمن: أيقونة القلب الذهبي والمعلومات */}
          <View style={styles.rightInfo}>
            <View style={styles.heartIconCircle}>
              <Ionicons name="heart" size={20} color={COLORS.goldLight} />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.subTitle}>تذكير الصلاة على النبي ﷺ</Text>
              <Text style={styles.mainSalawatText}>
                اللهم صلّ وسلّم على نبينا محمد
              </Text>
            </View>
          </View>

          {/* الجانب الأيسر: العداد الكبير */}
          <View style={styles.counterBox}>
            <Text style={styles.counterNumber}>
              {toArabicNumerals(count)}
            </Text>
            <Text style={styles.counterLabel}>صلاة</Text>
          </View>
        </View>

        {/* خط فاصل ناعم */}
        <View style={styles.cardDivider} />

        {/* شريط التقدم ونصوص الهدف */}
        <View style={styles.progressSection}>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>

          <View style={styles.progressBottomRow}>
            <Text style={styles.reminderHint}>
              اضغط للصلاة عليه ﷺ، هدف الورد {toArabicNumerals(goal)}
            </Text>
            <Ionicons name="finger-print-outline" size={15} color={COLORS.textOnDarkMuted} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  container: {
    backgroundColor: COLORS.heroFill,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 18,
    shadowColor: COLORS.shadowStrong,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 1,
    borderColor: COLORS.heroBorder,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rightInfo: {
    flexDirection: "row-reverse",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  heartIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(215, 173, 65, 0.15)",
    borderWidth: 1.5,
    borderColor: "rgba(215, 173, 65, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  textContainer: {
    flex: 1,
    alignItems: "flex-end",
  },
  subTitle: {
    color: COLORS.goldLight,
    fontSize: 12.5,
    fontFamily: FONTS.bold,
    marginBottom: 2,
    textAlign: "right",
  },
  mainSalawatText: {
    color: COLORS.onBrand,
    fontSize: 15.5,
    fontFamily: FONTS.bold,
    lineHeight: 23,
    textAlign: "right",
  },
  counterBox: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(215, 173, 65, 0.22)",
    minWidth: 64,
  },
  counterNumber: {
    color: COLORS.onBrand,
    fontSize: 24,
    fontFamily: FONTS.extraBold,
    letterSpacing: 0.5,
  },
  counterLabel: {
    color: COLORS.textOnDarkMuted,
    fontSize: 11,
    fontFamily: FONTS.semiBold,
    marginTop: -2,
  },
  cardDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginVertical: 14,
  },
  progressSection: {
    gap: 8,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    overflow: "hidden",
    flexDirection: "row-reverse",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: COLORS.goldLight,
    borderRadius: 3,
  },
  progressBottomRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  reminderHint: {
    color: COLORS.heroLine,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    textAlign: "center",
  },
});
