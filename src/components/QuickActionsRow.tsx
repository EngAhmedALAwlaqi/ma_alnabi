import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { FONTS } from "../constants/fonts";
import { COLORS } from "../constants/theme";
import { EVENING_ADHKAR, MORNING_ADHKAR } from "../data/adhkar";

interface QuickActionsRowProps {
  onPressAdhkar?: () => void;
  onPressSubha?: () => void;
}

export const QuickActionsRow: React.FC<QuickActionsRowProps> = ({
  onPressAdhkar,
  onPressSubha,
}) => {
  const hour = new Date().getHours();
  const isMorning = hour >= 6 && hour < 18;
  const adhkarCount = (isMorning ? MORNING_ADHKAR : EVENING_ADHKAR).length;
  const adhkarLabel = isMorning ? "أذكار الصباح" : "أذكار المساء";
  const adhkarIcon = isMorning ? "sunny" : "moon";
  const iconColor = isMorning ? COLORS.gold : COLORS.goldLight;
  const iconBg = isMorning ? COLORS.cream : COLORS.brandFillDeep;
  const iconBorder = isMorning ? COLORS.border : COLORS.brandFillDeep;

  const handleAdhkarPress = () => {
    Haptics.selectionAsync().catch(() => {});
    onPressAdhkar?.();
  };

  const handleSubhaPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onPressSubha?.();
  };

  return (
    <View style={styles.container}>
      {/* 1. بطاقة الأذكار حسب الوقت */}
      <Pressable
        style={styles.adhkarCard}
        onPress={handleAdhkarPress}
        accessibilityRole="button"
        accessibilityLabel={adhkarLabel}
      >
        <View style={styles.adhkarRightContent}>
          <View style={[styles.iconCircle, { backgroundColor: iconBg, borderColor: iconBorder }]}>
            <Ionicons name={adhkarIcon as any} size={20} color={iconColor} />
          </View>
          <View style={styles.adhkarTextContainer}>
            <Text style={styles.adhkarTitle}>{adhkarLabel}</Text>
            <Text style={styles.adhkarSubtitle}>
              {toArabicNumerals(adhkarCount)} ذكراً، اضغط للقراءة
            </Text>
          </View>
        </View>

        <View style={styles.arrowContainer}>
          <Ionicons name="chevron-back" size={18} color={COLORS.textMuted} />
        </View>
      </Pressable>

      {/* 2. عنصر السُّبْحَة الدائري المميز */}
      <Pressable
        style={styles.subhaCard}
        onPress={handleSubhaPress}
        accessibilityRole="button"
        accessibilityLabel="السُّبْحَة"
      >
        <View style={styles.subhaGraphic}>
          <View style={styles.beadRing}>
            <View style={[styles.bead, { top: 0, alignSelf: "center" }]} />
            <View style={[styles.bead, { top: 4, right: 6 }]} />
            <View style={[styles.bead, { top: 16, right: 0 }]} />
            <View style={[styles.bead, { bottom: 4, right: 6 }]} />
            <View style={[styles.bead, { bottom: 0, alignSelf: "center" }]} />
            <View style={[styles.bead, { bottom: 4, left: 6 }]} />
            <View style={[styles.bead, { top: 16, left: 0 }]} />
            <View style={[styles.bead, { top: 4, left: 6 }]} />
          </View>
          <MaterialCommunityIcons
            name="dots-circle"
            size={22}
            color={COLORS.brandMid}
          />
        </View>
        <Text style={styles.subhaText}>السُّبْحَة</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row-reverse",
    alignItems: "stretch",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  adhkarCard: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  adhkarRightContent: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  adhkarTextContainer: {
    alignItems: "flex-end",
    flex: 1,
  },
  adhkarTitle: {
    color: COLORS.brand,
    fontSize: 15,
    fontFamily: FONTS.bold,
    textAlign: "right",
  },
  adhkarSubtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    marginTop: 2,
    textAlign: "right",
  },
  arrowContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.goldTint,
    alignItems: "center",
    justifyContent: "center",
  },
  subhaCard: {
    width: 90,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  subhaGraphic: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  beadRing: {
    position: "absolute",
    width: 38,
    height: 38,
  },
  bead: {
    position: "absolute",
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.gold,
  },
  subhaText: {
    color: COLORS.brand,
    fontSize: 13,
    fontFamily: FONTS.bold,
    marginTop: 6,
    textAlign: "center",
  },
});
