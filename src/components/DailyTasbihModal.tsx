import React, { useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { IslamicWatermark } from "./IslamicWatermark";
import { COLORS } from "../constants/theme";
import { OpacityPressable } from "./ui";

interface DailyTasbihModalProps {
  visible: boolean;
  onClose: () => void;
  onCount?: () => void;
}

export const DailyTasbihModal: React.FC<DailyTasbihModalProps> = ({
  visible,
  onClose,
  onCount,
}) => {
  const [count, setCount] = useState(0);
  const [scaleAnim] = useState(() => new Animated.Value(1));

  // تحديد الذكر والمرحلة بناءً على العدد (٣٣ سبحان الله، ٣٣ الحمد لله، ٣٣ الله أكبر، تمام المائة)
  const getDhikrData = () => {
    if (count < 33) {
      return {
        stageIndex: 0,
        stageName: "التسبيح",
        dhikr: "سُبْحَانَ اللَّهِ",
        rangeText: "١ - ٣٣",
        stageProgress: count,
        stageTotal: 33,
      };
    } else if (count < 66) {
      return {
        stageIndex: 1,
        stageName: "التحميد",
        dhikr: "الْحَمْدُ لِلَّهِ",
        rangeText: "٣٤ - ٦٦",
        stageProgress: count - 33,
        stageTotal: 33,
      };
    } else if (count < 99) {
      return {
        stageIndex: 2,
        stageName: "التكبير",
        dhikr: "اللَّهُ أَكْبَرُ",
        rangeText: "٦٧ - ٩٩",
        stageProgress: count - 66,
        stageTotal: 33,
      };
    } else {
      return {
        stageIndex: 3,
        stageName: "تمام المائة",
        dhikr: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
        rangeText: "١٠٠",
        stageProgress: count >= 100 ? 1 : 0,
        stageTotal: 1,
      };
    }
  };

  const currentData = getDhikrData();

  const handlePress = () => {
    if (count >= 100) return;

    const nextCount = count + 1;
    setCount(nextCount);
    onCount?.();

    // اهتزاز لمسي خفيف عند كل تسبيحة
    if (nextCount === 33 || nextCount === 66 || nextCount === 99 || nextCount === 100) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    // حركة نبضية سريعة
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.94, duration: 60, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setCount(0);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable accessibilityRole="button" style={styles.modalOverlay} onPress={onClose}>
        <Pressable accessibilityRole="button" style={styles.modalCard} onPress={() => {}}>
          <IslamicWatermark opacity={0.05} size={180} />

          {/* الرأس: شارة السبحة وزر الإغلاق وإعادة الضبط */}
          <View style={styles.topRow}>
            <OpacityPressable accessibilityRole="button" onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color={COLORS.brand} />
            </OpacityPressable>

            <View style={styles.badge}>
              <Ionicons name="sparkles" size={13} color={COLORS.goldDark} />
              <Text style={styles.badgeText}>السُّبْحَة النبوية، دبر الصلاة</Text>
            </View>

            <OpacityPressable accessibilityRole="button" onPress={handleReset} style={styles.resetBtn}>
              <Ionicons name="refresh" size={15} color={COLORS.goldDeep} />
              <Text style={styles.resetText}>إعادة</Text>
            </OpacityPressable>
          </View>

          {/* شريط المراحل الأربعة التفاعلي */}
          <View style={styles.stagesRow}>
            <View style={[styles.stagePill, count <= 33 && count > 0 && styles.stagePillActive, count > 33 && styles.stagePillDone]}>
              <Text style={[styles.stagePillText, (count <= 33 && count > 0) && styles.stagePillTextActive, count > 33 && styles.stagePillTextDone]}>
                {count > 33 ? "سبحان الله ✓" : "سبحان الله ٣٣"}
              </Text>
            </View>

            <View style={[styles.stagePill, count > 33 && count <= 66 && styles.stagePillActive, count > 66 && styles.stagePillDone]}>
              <Text style={[styles.stagePillText, (count > 33 && count <= 66) && styles.stagePillTextActive, count > 66 && styles.stagePillTextDone]}>
                {count > 66 ? "الحمد لله ✓" : "الحمد لله ٣٣"}
              </Text>
            </View>

            <View style={[styles.stagePill, count > 66 && count <= 99 && styles.stagePillActive, count > 99 && styles.stagePillDone]}>
              <Text style={[styles.stagePillText, (count > 66 && count <= 99) && styles.stagePillTextActive, count > 99 && styles.stagePillTextDone]}>
                {count > 99 ? "الله أكبر ✓" : "الله أكبر ٣٣"}
              </Text>
            </View>

            <View style={[styles.stagePill, count >= 100 && styles.stagePillActive]}>
              <Text style={[styles.stagePillText, count >= 100 && styles.stagePillTextActive]}>
                {count >= 100 ? "المائة ✓" : "تمام المائة"}
              </Text>
            </View>
          </View>

          {/* صندوق عرض الذكر الحالي بخط قرآني واضح ومهيب */}
          <View style={styles.dhikrDisplayBox}>
            <Text style={styles.stageTitleTag}>
              {currentData.stageName} ({toArabicNumerals(currentData.rangeText)})
            </Text>
            <Text
              style={[
                styles.dhikrText,
                currentData.stageIndex === 3 && styles.dhikrTextLong,
              ]}
            >
              {currentData.dhikr}
            </Text>
          </View>

          {/* زر العداد التفاعلي العصري */}
          {count < 100 ? (
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <Pressable accessibilityRole="button"
                style={styles.tapButton}
                onPress={handlePress}
                android_ripple={{ color: "rgba(255,255,255,0.2)" }}
              >
                <View style={styles.tapInnerContent}>
                  <Text style={styles.counterNumber}>
                    {toArabicNumerals(count)}
                  </Text>
                  <Text style={styles.counterTotal}>من ١٠٠</Text>
                </View>
                <Text style={styles.tapPrompt}>اضغط للتسبيح</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <View style={styles.completedCard}>
              <Ionicons name="checkmark-circle" size={38} color={COLORS.success} />
              <Text style={styles.completedTitle}>هنيئاً لك! تم الورد المبارك (١٠٠)</Text>
              <Text style={styles.completedHadith}>
                «غُفِرَتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ»
              </Text>
              <OpacityPressable accessibilityRole="button" style={styles.restartBtn} onPress={handleReset}>
                <Ionicons name="refresh" size={16} color={COLORS.onBrand} />
                <Text style={styles.restartBtnText}>بدء ورد جديد</Text>
              </OpacityPressable>
            </View>
          )}

          {/* شريط التقدم الكلي */}
          <View style={styles.overallProgressRow}>
            <View style={styles.overallProgressBar}>
              <View style={[styles.overallProgressFill, { width: `${count}%` }]} />
            </View>
            <Text style={styles.overallProgressPercent}>
              {toArabicNumerals(count)}٪
            </Text>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(18, 9, 2, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modalCard: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    position: "relative",
    overflow: "hidden",
    shadowColor: COLORS.shadowStrong,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 6,
  },
  badgeText: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  resetBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  resetText: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },

  /* صف المراحل */
  stagesRow: {
    flexDirection: "row-reverse",
    gap: 5,
    marginBottom: 14,
  },
  stagePill: {
    flex: 1,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  stagePillActive: {
    backgroundColor: COLORS.brandFill,
    borderColor: COLORS.brandFill,
  },
  stagePillDone: {
    backgroundColor: COLORS.cream,
    borderColor: COLORS.gold,
  },
  stagePillText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: FONTS.semiBold,
    textAlign: "center",
  },
  stagePillTextActive: {
    color: COLORS.onBrand,
    fontFamily: FONTS.bold,
  },
  stagePillTextDone: {
    color: COLORS.goldDeep,
    fontFamily: FONTS.bold,
  },

  /* مساحة عرض الذكر */
  dhikrDisplayBox: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    alignItems: "center",
    marginBottom: 14,
    minHeight: 96,
    justifyContent: "center",
  },
  stageTitleTag: {
    color: COLORS.goldDark,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
    marginBottom: 4,
  },
  dhikrText: {
    color: COLORS.brandDeep,
    fontSize: 24,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
    lineHeight: 36,
  },
  dhikrTextLong: {
    fontSize: 16.5,
    lineHeight: 28,
  },

  /* زر التسبيح */
  tapButton: {
    backgroundColor: COLORS.brandFill,
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  tapInnerContent: {
    flexDirection: "row-reverse",
    alignItems: "baseline",
    gap: 6,
  },
  counterNumber: {
    color: COLORS.onBrand,
    fontSize: 34,
    fontFamily: FONTS.extraBold,
  },
  counterTotal: {
    color: COLORS.goldDeep,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  tapPrompt: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    marginTop: 2,
  },

  /* بطاقة الإتمام */
  completedCard: {
    backgroundColor: COLORS.nightTint,
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.successOnDark,
    gap: 6,
  },
  completedTitle: {
    color: COLORS.success,
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
  completedHadith: {
    color: COLORS.success,
    fontSize: 13,
    fontFamily: FONTS.quranRegular,
    textAlign: "center",
  },
  restartBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.successFill,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 14,
    marginTop: 6,
  },
  restartBtnText: {
    color: COLORS.onBrand,
    fontSize: 13,
    fontFamily: FONTS.bold,
  },

  /* شريط التقدم الكلي */
  overallProgressRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  overallProgressBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.mapLand,
    borderRadius: 3,
    overflow: "hidden",
  },
  overallProgressFill: {
    height: "100%",
    backgroundColor: COLORS.gold,
    borderRadius: 3,
  },
  overallProgressPercent: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
    minWidth: 32,
    textAlign: "left",
  },
});
