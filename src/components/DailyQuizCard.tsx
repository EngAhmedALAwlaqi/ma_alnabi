/**
 * سؤال اليوم: يتغيّر كل يوم ويتناوب نوعه (اختيارات، صح أو خطأ، اكتب الكلمة).
 * بعد الإجابة يظهر نص الحديث كما هو في «رياض الصالحين» مع مصدره.
 * إذا أجاب اليوم وفتح التطبيق مرة ثانية، تظهر النتيجة بدل السؤال.
 */
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { FONTS } from "../constants/fonts";
import { IslamicWatermark } from "./IslamicWatermark";
import { COLORS } from "../constants/theme";
import type { DailyQuizItem } from "../data/dailyQuiz";
import { normalizeArabic } from "./seerah/StationQuiz";
import { dayOfYear } from "../store/UserStore";
import { toArabicNumerals as ar } from "../utils/arabicNumerals";

const LETTERS = ["أ", "ب", "ج", "د"];
const TYPE_LABEL: Record<DailyQuizItem["type"], string> = { mcq: "اختر الإجابة", tf: "صح أو خطأ", write: "اكتب الكلمة الناقصة" };

/** خلط ثابت طوال اليوم (ما يتغيّر ترتيب الخيارات مع كل إعادة رسم) */
function dailyShuffle<T>(list: T[], seed: number): T[] {
  const a = [...list];
  let s = seed * 9301 + 49297;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface DailyQuizCardProps {
  item: DailyQuizItem;
  /** أجاب اليوم مسبقاً (من المتجر) */
  answered: boolean;
  correct: boolean;
  pointsReward?: number;
  onAnswer: (correct: boolean) => void;
}

export const DailyQuizCard: React.FC<DailyQuizCardProps> = ({ item, answered, correct, pointsReward = 10, onAnswer }) => {
  // اختيار المستخدم في هذه الجلسة (للتلوين)، والنتيجة نفسها محفوظة في المتجر
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");

  const options = useMemo(
    () => (item.type === "mcq" ? dailyShuffle(item.options, dayOfYear()) : []),
    [item],
  );
  const rightText = item.type === "mcq" ? item.options[0] : item.type === "tf" ? (item.answer ? "صح" : "خطأ") : item.answers[0];

  const submit = (value: string, ok: boolean) => {
    if (answered) return;
    setPicked(value);
    Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    onAnswer(ok);
  };

  const checkWrite = () => {
    if (item.type !== "write" || !typed.trim()) return;
    const ok = item.answers.some((a) => normalizeArabic(a) === normalizeArabic(typed));
    submit(typed.trim(), ok);
  };

  const choiceStyle = (value: string) => {
    if (!answered) return null;
    if (value === rightText) return styles.correctOption;
    if (value === picked) return styles.wrongOption;
    return styles.dimOption;
  };

  return (
    <View style={styles.container}>
      <IslamicWatermark opacity={0.05} size={180} />

      <View style={styles.topRow}>
        <Text style={styles.badgeText}>سؤال اليوم</Text>
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsRewardText}>+{ar(pointsReward)} نقاط</Text>
        </View>
      </View>
      <Text style={styles.typeLabel}>{TYPE_LABEL[item.type]}</Text>

      <Text style={styles.questionText}>{item.type === "write" ? item.prompt.replace("___", "ـــــــ") : item.prompt}</Text>

      {item.type === "mcq" && (
        <View style={styles.optionsGrid}>
          {options.map((opt, i) => (
            <Pressable
              key={opt}
              style={[styles.optionCard, choiceStyle(opt)]}
              onPress={() => submit(opt, opt === item.options[0])}
              disabled={answered}
              accessibilityRole="button"
              accessibilityLabel={`الخيار ${LETTERS[i]}: ${opt}`}
            >
              <View style={styles.letterBadge}>
                <Text style={styles.letterText}>{LETTERS[i]}</Text>
              </View>
              <Text style={styles.optionText} numberOfLines={2}>
                {opt}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {item.type === "tf" && (
        <View style={styles.tfRow}>
          {["صح", "خطأ"].map((v) => (
            <Pressable
              key={v}
              style={[styles.tfBtn, choiceStyle(v)]}
              onPress={() => submit(v, (v === "صح") === item.answer)}
              disabled={answered}
              accessibilityRole="button"
              accessibilityLabel={v}
            >
              <Ionicons name={v === "صح" ? "checkmark-circle-outline" : "close-circle-outline"} size={20} color={COLORS.textMid} />
              <Text style={styles.tfText}>{v}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {item.type === "write" && !answered && (
        <View style={styles.writeRow}>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={checkWrite}
            placeholder="اكتب الكلمة"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
            returnKeyType="done"
            accessibilityLabel="اكتب الكلمة الناقصة"
          />
          <Pressable style={[styles.checkBtn, !typed.trim() && styles.checkBtnOff]} onPress={checkWrite} disabled={!typed.trim()} accessibilityRole="button">
            <Text style={styles.checkText}>تحقّق</Text>
          </Pressable>
        </View>
      )}

      {answered && (
        <View style={[styles.feedbackCard, correct ? styles.feedbackCardCorrect : styles.feedbackCardWrong]}>
          <View style={styles.feedbackHeader}>
            <Ionicons name={correct ? "checkmark-circle" : "information-circle"} size={17} color={correct ? COLORS.success : COLORS.danger} />
            <Text style={[styles.feedbackTitle, { color: correct ? COLORS.success : COLORS.danger }]}>
              {correct ? `أحسنت، +${ar(pointsReward)} نقاط` : "إجابة غير صحيحة"}
            </Text>
          </View>
          {item.type === "write" ? <Text style={styles.answerLine}>الإجابة: {item.answers[0]}{picked && !correct ? ` (كتبت: ${picked})` : ""}</Text> : null}
          {item.type === "tf" && !item.answer && item.fix ? <Text style={styles.answerLine}>الصواب: {item.fix}</Text> : null}
          <Text style={styles.hadithText}>{item.text}</Text>
          <Text style={styles.sourceText}>{item.source}</Text>
          <Text style={styles.tomorrow}>سؤال جديد بكرة إن شاء الله</Text>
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
    overflow: "hidden",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  badgeText: { fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  pointsBadge: {
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 14,
  },
  pointsRewardText: { color: COLORS.goldDeep, fontSize: 11.5, fontFamily: FONTS.bold },
  typeLabel: { marginTop: 2, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.semiBold, textAlign: "right" },
  questionText: { marginTop: 10, marginBottom: 16, color: COLORS.brandDeep, fontSize: 18, lineHeight: 30, fontFamily: FONTS.extraBold, textAlign: "right" },

  optionsGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 },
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
  letterText: { color: COLORS.textMid, fontSize: 13, fontFamily: FONTS.bold },
  optionText: { flex: 1, color: COLORS.brand, fontSize: 13.5, fontFamily: FONTS.bold, textAlign: "right" },
  correctOption: { backgroundColor: COLORS.successTint, borderColor: COLORS.success },
  wrongOption: { backgroundColor: COLORS.roseTint, borderColor: COLORS.danger },
  dimOption: { opacity: 0.55 },

  tfRow: { flexDirection: "row-reverse", gap: 10 },
  tfBtn: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.goldTint,
  },
  tfText: { fontSize: 15, color: COLORS.brand, fontFamily: FONTS.bold, fontWeight: "700" },

  writeRow: { flexDirection: "row-reverse", gap: 8 },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.goldTint,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    textAlign: "right",
  },
  checkBtn: { height: 48, paddingHorizontal: 18, borderRadius: 14, backgroundColor: COLORS.brandFill, alignItems: "center", justifyContent: "center" },
  checkBtnOff: { opacity: 0.4 },
  checkText: { color: COLORS.textOnDark, fontSize: 14.5, fontFamily: FONTS.bold, fontWeight: "700" },

  feedbackCard: { marginTop: 14, borderRadius: 16, padding: 12, borderWidth: 1, gap: 6 },
  feedbackCardCorrect: { backgroundColor: COLORS.successTint, borderColor: COLORS.successBorder },
  feedbackCardWrong: { backgroundColor: COLORS.roseTint, borderColor: COLORS.dangerBorder },
  feedbackHeader: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  feedbackTitle: { fontSize: 13.5, fontFamily: FONTS.bold, fontWeight: "700" },
  answerLine: { fontSize: 13.5, color: COLORS.textPrimary, fontFamily: FONTS.semiBold, fontWeight: "600", textAlign: "right" },
  hadithText: { fontSize: 15, lineHeight: 27, color: COLORS.textPrimary, fontFamily: FONTS.quranRegular, textAlign: "right" },
  sourceText: { fontSize: 12, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  tomorrow: { fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center", marginTop: 2 },
});
