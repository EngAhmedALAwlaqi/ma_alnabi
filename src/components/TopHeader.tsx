import React, { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { TextLogo } from "./TextLogo";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { FONTS } from "../constants/fonts";
import { useUserSelector } from "../store/UserStore";
import { useReducedMotion } from "./ui";
import { COLORS } from "../constants/theme";

interface TopHeaderProps {
  points?: number;
  onPressSettings?: () => void;
  onPressPoints?: () => void;
}

const DEFAULT_ADHKAR = [
  "لا حول ولا قوة إلا بالله",
  "الحمد لله رب العالمين",
  "سبحان الله وبحمده",
  "سبحان الله العظيم",
  "أستغفر الله وأتوب إليه",
  "لا إله إلا الله وحده",
  "حسبي الله ونعم الوكيل",
];

export const TopHeader: React.FC<TopHeaderProps> = (props) => {
  // يشترك في النقاط فقط، فلا يُعاد رسمه مع كل تغيير آخر في الحساب
  const statePoints = useUserSelector((s) => s.points);
  // النقاط تُقرأ من الحساب المحلي ما لم تُمرَّر صراحة
  const points = props.points ?? statePoints;
  const { onPressSettings, onPressPoints } = props;
  const [dhikrIndex, setDhikrIndex] = useState(0);
  const [fadeAnim] = useState(() => new Animated.Value(1));
  const [slideAnim] = useState(() => new Animated.Value(0));

  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // الشريط يتوقف بالضغط عليه، ولا يتحرك إذا فعّل المستخدم «تقليل الحركة»
    if (reduceMotion || paused) return;
    let isActive = true;

    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 8,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished || !isActive) return;

        setDhikrIndex((prev) => (prev + 1) % DEFAULT_ADHKAR.length);
        slideAnim.setValue(-8);

        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 3800);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [fadeAnim, slideAnim, reduceMotion, paused]);

  const handleSettingsPress = () => {
    Haptics.selectionAsync().catch(() => {});
    if (onPressSettings) {
      onPressSettings();
    } else {
      router.push("/settings");
    }
  };

  const handlePointsPress = () => {
    Haptics.selectionAsync().catch(() => {});
    onPressPoints?.();
  };

  return (
    <View style={styles.container}>
      {/* 1. الشعار: «مع النبي ﷺ» كتابة فقط بلا إطار */}
      <TextLogo size={96} />

      {/* 2. كبسولة الأذكار المرنة في المنتصف */}
      <Pressable
        style={styles.dhikrCapsule}
        onPress={() => setPaused((p) => !p)}
        accessibilityRole="button"
        accessibilityLabel={`ذكر: ${DEFAULT_ADHKAR[dhikrIndex]}`}
        accessibilityHint={
          paused ? "اضغط لاستئناف تبديل الأذكار" : "اضغط لإيقاف تبديل الأذكار"
        }
      >
        <Animated.Text
          numberOfLines={1}
          style={[
            styles.dhikrText,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {DEFAULT_ADHKAR[dhikrIndex]}
        </Animated.Text>
      </Pressable>

      {/* 3. شارة النقاط */}
      <Pressable
        style={styles.pointsBadge}
        onPress={handlePointsPress}
        accessibilityRole="button"
        accessibilityLabel={`النقاط: ${points}`}
      >
        <Ionicons name="sparkles" size={13} color={COLORS.goldInk} />
        <Text style={styles.pointsText}>{toArabicNumerals(points)}</Text>
      </Pressable>

      {/* 4. الإعدادات على أقصى اليسار (نفس أيقونة الترس في «رحلتي») */}
      <Pressable
        style={styles.settingsButton}
        onPress={handleSettingsPress}
        accessibilityRole="button"
        accessibilityLabel="الإعدادات"
      >
        <Ionicons name="settings-outline" size={19} color={COLORS.brandMid} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 8,
  },
  dhikrCapsule: {
    flex: 1,
    minHeight: 38,
    borderRadius: 20,
    backgroundColor: COLORS.mapLandLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  dhikrText: {
    color: COLORS.brandSoft,
    fontSize: 12.5,
    fontFamily: FONTS.bold,
    textAlign: "center",
  },
  pointsBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  pointsText: {
    color: COLORS.goldDeep,
    fontSize: 13,
    fontFamily: FONTS.bold,
  },
  settingsButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.shadowStrong,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
});
