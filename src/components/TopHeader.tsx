import React, { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { FONTS } from "../constants/fonts";
import { useUserSelector } from "../store/UserStore";
import { useReducedMotion } from "./ui";
import { COLORS } from "../constants/theme";

interface TopHeaderProps {
  userName?: string;
  points?: number;
  onPressProfile?: () => void;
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
  // يشترك في الاسم والنقاط فقط، فلا يُعاد رسمه مع كل تغيير آخر في الحساب
  const name = useUserSelector((s) => s.name);
  const statePoints = useUserSelector((s) => s.points);
  const displayName = name || "ضيف";
  // الاسم والنقاط تُقرأ من الحساب المحلي ما لم تُمرَّر صراحة
  const userName = props.userName ?? displayName;
  const points = props.points ?? statePoints;
  const { onPressProfile, onPressSettings, onPressPoints } = props;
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

  const handleProfilePress = () => {
    Haptics.selectionAsync().catch(() => {});
    if (onPressProfile) {
      onPressProfile();
    } else {
      router.push("/profile");
    }
  };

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
      {/* 1. دائرة الحرف والترحيب */}
      <Pressable
        style={styles.profileSection}
        onPress={handleProfilePress}
        accessibilityRole="button"
        accessibilityLabel={`ملف المستخدم: ${userName}`}
      >
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{userName.charAt(0)}</Text>
        </View>
        <View style={styles.greetingTextContainer}>
          <Text style={styles.welcomeSubtext}>أهلاً بك</Text>
          <Text style={styles.userNameText}>{userName}</Text>
        </View>
      </Pressable>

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

      {/* 4. أيقونة الإعدادات / التصفية على أقصى اليسار */}
      <Pressable
        style={styles.settingsButton}
        onPress={handleSettingsPress}
        accessibilityRole="button"
        accessibilityLabel="الإعدادات والتصفية"
      >
        <Ionicons name="options-outline" size={19} color={COLORS.brandMid} />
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
  profileSection: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.brandMid,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.textOnDarkMuted,
    shadowColor: COLORS.brandMid,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
  },
  avatarText: {
    color: COLORS.surface,
    fontSize: 22,
    fontFamily: FONTS.bold,
  },
  greetingTextContainer: {
    marginRight: 6,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  welcomeSubtext: {
    color: COLORS.goldDark,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    textAlign: "right",
  },
  userNameText: {
    color: COLORS.brand,
    fontSize: 15,
    fontFamily: FONTS.bold,
    textAlign: "right",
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
    shadowColor: COLORS.brandDeep,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
});
