import React, { useState, useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { octagramPath } from "./AppLogo";
import { useReducedMotion } from "./ui";
import { COLORS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { startScheme } from "../utils/appearance";

interface LoadingScreenProps {
  /** هل انتهى تحميل البيانات؟ */
  ready: boolean;
  /** يُستدعى بعد انتهاء حركة الخروج */
  onFinish: () => void;
  minDuration?: number;
}

/**
 * واجهة التحميل: خلفية كريمية فاتحة بنقش نجوم خفيف، الشعار الجديد يظهر بحركة نابضة،
 * وهالة ذهبية تدور حوله، ثم تتلاشى الشاشة بعد جاهزية البيانات.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({ ready, onFinish, minDuration = 3000 }) => {
  const [logoScale] = useState(() => new Animated.Value(0.6));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [haloRotate] = useState(() => new Animated.Value(0));
  const [haloOpacity] = useState(() => new Animated.Value(0));
  const [textOpacity] = useState(() => new Animated.Value(0));
  const [textShift] = useState(() => new Animated.Value(12));
  const [progress] = useState(() => new Animated.Value(0));
  const [screenOpacity] = useState(() => new Animated.Value(1));
  const [pulse] = useState(() => new Animated.Value(1));
  const startedAt = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const finished = useRef(false);

  useEffect(() => {
    startedAt.current = Date.now();
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, friction: 7, tension: 90, useNativeDriver: true }),
      Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(haloOpacity, { toValue: 1, duration: 800, delay: 150, useNativeDriver: true }),
      Animated.timing(textOpacity, { toValue: 1, duration: 500, delay: 450, useNativeDriver: true }),
      Animated.timing(textShift, { toValue: 0, duration: 500, delay: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();

    Animated.timing(progress, {
      toValue: 0.85,
      duration: minDuration,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [haloOpacity, haloRotate, logoOpacity, logoScale, minDuration, progress, pulse, textOpacity, textShift]);

  // الحركات المستمرة تتوقف إذا فعّل المستخدم «تقليل الحركة»
  useEffect(() => {
    if (reduceMotion) return;
    const halo = Animated.loop(
      Animated.timing(haloRotate, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: true })
    );
    const beat = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.04, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    halo.start();
    beat.start();
    return () => {
      halo.stop();
      beat.stop();
    };
  }, [reduceMotion, haloRotate, pulse]);

  useEffect(() => {
    if (!ready || finished.current) return;
    const wait = Math.max(0, minDuration - (Date.now() - (startedAt.current ?? Date.now())));
    const t = setTimeout(() => {
      finished.current = true;
      Animated.sequence([
        Animated.timing(progress, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(screenOpacity, { toValue: 0, duration: 450, useNativeDriver: true }),
      ]).start(() => onFinish());
    }, wait);
    // صمّام أمان: لا تبقى شاشة التحميل أكثر من اللازم مهما كان الجهاز مشغولاً
    const safety = setTimeout(onFinish, wait + 1500);
    return () => {
      clearTimeout(t);
      clearTimeout(safety);
    };
  }, [ready, minDuration, onFinish, progress, screenOpacity]);

  const spin = haloRotate.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, { opacity: screenOpacity }]}>
      {/* نقش النجوم الخفيف في الخلفية */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%">
          {PATTERN.map((p, i) => (
            <Path key={i} d={octagramPath(p.x, p.y, p.r)} fill="none" stroke={COLORS.gold} strokeOpacity={0.12} strokeWidth={1} />
          ))}
        </Svg>
      </View>

      <View style={styles.center}>
        <Animated.View style={[styles.halo, { opacity: haloOpacity, transform: [{ rotate: spin }] }]}>
          <Svg width={250} height={250} viewBox="0 0 250 250">
            <Path d={octagramPath(125, 125, 118)} fill="none" stroke={COLORS.gold} strokeOpacity={0.28} strokeWidth={1} />
            <Path d={octagramPath(125, 125, 104)} fill="none" stroke={COLORS.gold} strokeOpacity={0.16} strokeWidth={1} strokeDasharray="4 6" />
          </Svg>
        </Animated.View>

        <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: Animated.multiply(logoScale, pulse) }] }}>
          <Image source={LOGO} style={styles.logo} contentFit="contain" accessibilityLabel="مع النبي ﷺ" />
        </Animated.View>

        <Animated.View style={{ opacity: textOpacity, transform: [{ translateY: textShift }], alignItems: "center" }}>
          <Text style={styles.subtitle}>رفيقك اليومي في هدي الحبيب ﷺ</Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { opacity: textOpacity }]}>
        <View style={styles.track}>
          <Animated.View style={[styles.bar, { width: "100%", transformOrigin: "right", transform: [{ scaleX: progress }] }]} />
        </View>
        <Text style={styles.verse}>﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾</Text>
      </Animated.View>
    </Animated.View>
  );
};

// الشعار الجديد (خط ركاز + ﷺ ذهبية) بخلفية شفافة — نفس صورة شاشة البداية الأصلية.
// في الوضع الداكن نسخة «مع النبي» فيها بيضاء و«ﷺ» ذهبية كما هي
const LOGO =
  startScheme() === "dark"
    ? require("../../assets/images/splash-icon-dark.png")
    : require("../../assets/images/splash-icon.png");

const PATTERN = [
  { x: 40, y: 90, r: 34 },
  { x: 330, y: 60, r: 46 },
  { x: 360, y: 420, r: 30 },
  { x: 20, y: 520, r: 52 },
  { x: 300, y: 760, r: 60 },
  { x: 80, y: 820, r: 28 },
];

const styles = StyleSheet.create({
  root: {
    backgroundColor: COLORS.background,
    zIndex: 100,
    elevation: 100,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  halo: { position: "absolute", width: 250, height: 250, top: "50%", marginTop: -125 - 40 },
  // الصورة مربعة والشعار يأخذ ثلثيها تقريباً، فنقص الهامش الشفاف بهوامش سالبة
  logo: { width: 300, height: 300, marginVertical: -50 },
  subtitle: {
    marginTop: 18,
    color: COLORS.textMid,
    fontSize: 15,
    fontFamily: FONTS.semiBold,
    textAlign: "center",
  },
  footer: { paddingHorizontal: 64, paddingBottom: 64, alignItems: "center" },
  track: {
    width: "100%",
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.goldTintStrong,
    overflow: "hidden",
  },
  bar: { height: 4, borderRadius: 2, backgroundColor: COLORS.gold },
  verse: {
    marginTop: 18,
    color: COLORS.goldDeep,
    fontSize: 15,
    fontFamily: FONTS.quranRegular,
    textAlign: "center",
  },
});
