import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { FONTS } from "../constants/fonts";
import { IslamicWatermark } from "./IslamicWatermark";
import { COLORS } from "../constants/theme";

interface QuizOption {
  id: string;
  letter: string;
  text: string;
  isCorrect?: boolean;
}

const DEFAULT_OPTIONS: QuizOption[] = [
  { id: "a", letter: "أ", text: "عام الحزن", isCorrect: false },
  { id: "b", letter: "ب", text: "عام الفيل", isCorrect: true },
  { id: "c", letter: "ج", text: "عام الفتح", isCorrect: false },
  { id: "d", letter: "د", text: "عام الوفود", isCorrect: false },
];

interface DailyQuizCardProps {
  question?: string;
  pointsReward?: number;
  onCorrectAnswer?: (points: number) => void;
  onWrongAnswer?: () => void;
}

export const DailyQuizCard: React.FC<DailyQuizCardProps> = ({
  question = "في أي عام وُلد النبي ﷺ؟",
  pointsReward = 10,
  onCorrectAnswer,
  onWrongAnswer,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);

  const handleSelectOption = (option: QuizOption) => {
    if (hasAnswered) return;

    setSelectedId(option.id);
    setHasAnswered(true);

    if (option.isCorrect) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onCorrectAnswer?.(pointsReward);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      onWrongAnswer?.();
    }
  };

  const selectedOption = DEFAULT_OPTIONS.find((o) => o.id === selectedId);

  return (
    <View style={styles.container}>
      <IslamicWatermark opacity={0.05} size={180} />

      {/* الشريط العلوي الفخم */}
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Ionicons name="trophy" size={13} color={COLORS.goldInk} />
          <Text style={styles.badgeText}>سؤال اليوم للتحدي</Text>
        </View>

        <View style={styles.pointsBadge}>
          <Ionicons name="sparkles" size={12} color={COLORS.goldInk} />
          <Text style={styles.pointsRewardText}>+{pointsReward} نقاط</Text>
        </View>
      </View>

      {/* نص السؤال البارز والمتقن */}
      <Text style={styles.questionText}>{question}</Text>

      {/* شبكة الخيارات 2x2 العصرية */}
      <View style={styles.optionsGrid}>
        {DEFAULT_OPTIONS.map((option) => {
          const isSelected = selectedId === option.id;
          const isCorrect = option.isCorrect;

          const showCorrect = hasAnswered && isCorrect;
          const showWrong = hasAnswered && isSelected && !isCorrect;

          return (
            <Pressable
              key={option.id}
              style={[
                styles.optionCard,
                showCorrect && styles.correctOption,
                showWrong && styles.wrongOption,
              ]}
              onPress={() => handleSelectOption(option)}
              disabled={hasAnswered}
              accessibilityRole="button"
              accessibilityLabel={`الخيار ${option.letter}: ${option.text}`}
            >
              {/* دائرة الحرف */}
              <View
                style={[
                  styles.letterBadge,
                  showCorrect && styles.correctLetterBadge,
                  showWrong && styles.wrongLetterBadge,
                ]}
              >
                <Text
                  style={[
                    styles.letterText,
                    showCorrect && styles.correctLetterText,
                    showWrong && styles.wrongLetterText,
                  ]}
                >
                  {option.letter}
                </Text>
              </View>

              {/* نص الخيار */}
              <Text
                style={[
                  styles.optionText,
                  showCorrect && styles.correctOptionText,
                  showWrong && styles.wrongOptionText,
                ]}
                numberOfLines={2}
              >
                {option.text}
              </Text>

              {/* أيقونة النتيجة */}
              {showCorrect && (
                <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              )}
              {showWrong && (
                <Ionicons name="close-circle" size={18} color={COLORS.danger} />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* بطاقة الشرح والمعلومة الإثرائية تظهر بعد الإجابة */}
      {hasAnswered && (
        <View
          style={[
            styles.feedbackCard,
            selectedOption?.isCorrect ? styles.feedbackCardCorrect : styles.feedbackCardWrong,
          ]}
        >
          <View style={styles.feedbackHeader}>
            <Ionicons
              name={selectedOption?.isCorrect ? "checkmark-circle" : "information-circle"}
              size={17}
              color={selectedOption?.isCorrect ? COLORS.success : COLORS.danger}
            />
            <Text
              style={[
                styles.feedbackTitle,
                selectedOption?.isCorrect ? styles.feedbackTitleCorrect : styles.feedbackTitleWrong,
              ]}
            >
              {selectedOption?.isCorrect
                ? "إجابة مباركة وصحيحة!"
                : "إجابة غير صحيحة، حاول في الغد!"}
            </Text>
          </View>
          <Text style={styles.feedbackExplanation}>
            معلومة مباركة: وُلد النبي ﷺ يوم الاثنين في عام الفيل بمكة المكرمة، وهو العام الذي أهلك الله فيه أبرهة الحبشي وجيشه عند محاولتهم هدم الكعبة.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    position: "relative",
    overflow: "hidden",
    shadowColor: COLORS.brandMid,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  badge: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  badgeText: { fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  pointsBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 14,
  },
  pointsRewardText: {
    color: COLORS.goldDeep,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
  },
  categoryRow: {
    alignItems: "flex-end",
    marginBottom: 8,
  },
  categoryText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: FONTS.semiBold,
  },
  questionText: {
    color: COLORS.brandDeep,
    fontSize: 19,
    fontFamily: FONTS.extraBold,
    textAlign: "right",
    marginBottom: 16,
    lineHeight: 28,
  },
  optionsGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 10,
  },
  optionCard: {
    flexBasis: "45%",
    flexGrow: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.goldTint,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    gap: 8,
  },
  letterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  letterText: {
    color: COLORS.textMid,
    fontSize: 13,
    fontFamily: FONTS.bold,
  },
  optionText: {
    color: COLORS.brand,
    fontSize: 13.5,
    fontFamily: FONTS.bold,
    flex: 1,
    textAlign: "right",
  },
  correctOption: {
    backgroundColor: COLORS.successTint,
    borderColor: COLORS.success,
  },
  correctLetterBadge: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  correctLetterText: {
    color: COLORS.surface,
  },
  correctOptionText: {
    color: COLORS.success,
  },
  wrongOption: {
    backgroundColor: COLORS.roseTint,
    borderColor: COLORS.danger,
  },
  wrongLetterBadge: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  wrongLetterText: {
    color: COLORS.surface,
  },
  wrongOptionText: {
    color: COLORS.danger,
  },

  /* بطاقة الشرح والمعلومة الإثرائية */
  feedbackCard: {
    marginTop: 14,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    gap: 6,
  },
  feedbackCardCorrect: {
    backgroundColor: COLORS.nightTint,
    borderColor: COLORS.successOnDark,
  },
  feedbackCardWrong: {
    backgroundColor: COLORS.roseTint,
    borderColor: COLORS.dangerBorder,
  },
  feedbackHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  feedbackTitle: {
    fontSize: 13,
    fontFamily: FONTS.bold,
  },
  feedbackTitleCorrect: {
    color: COLORS.success,
  },
  feedbackTitleWrong: {
    color: COLORS.danger,
  },
  feedbackExplanation: {
    color: COLORS.brandSoft,
    fontSize: 12.5,
    fontFamily: FONTS.regular,
    lineHeight: 20,
    textAlign: "right",
  },
});
