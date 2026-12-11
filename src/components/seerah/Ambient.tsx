/**
 * حركة هادئة على خريطة درب السيرة: سحب خفيفة تمشي ببطء، وسرب طيور صغير يعبر بين فترة وفترة.
 * ما تلمس اللمس (pointerEvents="none")، وتوقف كلها إذا المستخدم مفعّل «تقليل الحركة».
 */
import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Reanimated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useReducedMotion } from "../ui";
import { PARCHMENT as P } from "./parchment";

const CLOUD_FILL = P.cloudLight;

/** سحابة من دوائر متداخلة */
const CloudShape: React.FC<{ w: number; fill?: string }> = ({ w, fill = CLOUD_FILL }) => {
  const h = w * 0.42;
  return (
    <Svg width={w} height={h}>
      <Circle cx={w * 0.28} cy={h * 0.62} r={h * 0.36} fill={fill} />
      <Circle cx={w * 0.5} cy={h * 0.45} r={h * 0.45} fill={fill} />
      <Circle cx={w * 0.72} cy={h * 0.6} r={h * 0.36} fill={fill} />
      <Circle cx={w * 0.5} cy={h * 0.72} r={h * 0.28} fill={fill} />
    </Svg>
  );
};

/** سحابة تمشي من اليمين لليسار ببطء شديد، وتبدأ من نقطة مختلفة (phase) عشان ما يمشون مع بعض */
export const DriftCloud: React.FC<{
  width: number;
  y: number;
  w: number;
  duration: number;
  phase: number;
  opacity: number;
  fill?: string;
}> = ({ width, y, w, duration, phase, opacity, fill }) => {
  const reduce = useReducedMotion();
  const v = useSharedValue(phase);
  useEffect(() => {
    if (reduce) return;
    const lin = { easing: Easing.linear };
    v.set(
      withSequence(
        withTiming(1, { duration: duration * (1 - phase), ...lin }),
        withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration, ...lin })), -1, false)
      )
    );
    return () => cancelAnimation(v);
  }, [v, reduce, duration, phase]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: width + w - v.get() * (width + w * 2) }],
  }));
  return (
    <Reanimated.View pointerEvents="none" style={[styles.abs, { top: y, left: 0, opacity }, style]}>
      <CloudShape w={w} fill={fill} />
    </Reanimated.View>
  );
};

/** طير صغير يرفرف */
const Bird: React.FC<{ size: number; delay: number; color: string }> = ({ size, delay, color }) => {
  const flap = useSharedValue(1);
  useEffect(() => {
    flap.set(
      withDelay(
        delay,
        withRepeat(withTiming(0.35, { duration: 320, easing: Easing.inOut(Easing.sin) }), -1, true)
      )
    );
    return () => cancelAnimation(flap);
  }, [flap, delay]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: flap.get() }] }));
  return (
    <Reanimated.View style={style}>
      <Svg width={size} height={size * 0.5} viewBox="0 0 20 10">
        <Path d="M1 7 Q5.5 1 10 6 Q14.5 1 19 7" stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      </Svg>
    </Reanimated.View>
  );
};

/** سرب من ٣ طيور يعبر الشاشة، ثم يرتاح فترة ويرجع */
export const Flock: React.FC<{ width: number; y: number; color?: string; opacity?: number }> = ({
  width,
  y,
  color = P.inkSoft,
  opacity,
}) => {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(
      withDelay(
        2500,
        withRepeat(
          withSequence(
            withTiming(0, { duration: 0 }),
            withTiming(1, { duration: 16000, easing: Easing.linear }),
            withTiming(1, { duration: 14000 }) // استراحة قبل ما يرجع
          ),
          -1,
          false
        )
      )
    );
    return () => cancelAnimation(v);
  }, [v]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: width + 40 - v.get() * (width + 120) },
      { translateY: Math.sin(v.get() * Math.PI * 2) * 10 - v.get() * 40 },
    ],
  }));
  return (
    <Reanimated.View pointerEvents="none" style={[styles.abs, styles.flock, { top: y, left: 0 }, opacity != null && { opacity }, style]}>
      <Bird size={18} delay={0} color={color} />
      <View style={styles.birdLow}>
        <Bird size={14} delay={140} color={color} />
      </View>
      <View style={styles.birdLower}>
        <Bird size={12} delay={260} color={color} />
      </View>
    </Reanimated.View>
  );
};

/**
 * طبقة الحركة: سحب على طول الجزء الظاهر من الخريطة، وسرب طيور قرب المحطة الحالية.
 * `from`/`to` حدود الجزء الظاهر (من فوق لتحت) عشان ما نحرّك شي مخفي.
 */
export const Ambient: React.FC<{ width: number; from: number; to: number; focusY: number }> = ({
  width,
  from,
  to,
  focusY,
}) => {
  const reduce = useReducedMotion();
  if (!width || to <= from) return null;
  const clouds: { y: number; w: number; duration: number; phase: number; opacity: number }[] = [];
  // سحابة كل ~٢٦٠ بكسل قرب المحطة الحالية (مو على طول الخريطة كلها)
  const lo = Math.max(from + 40, focusY - 1400);
  const hi = Math.min(to - 120, focusY + 700);
  for (let y = lo, i = 0; y < hi; y += 260, i++) {
    clouds.push({
      y,
      w: 90 + ((i * 37) % 50),
      duration: 60000 + ((i * 13) % 5) * 9000,
      phase: ((i * 0.37) % 1 + 1) % 1,
      opacity: 0.75 + ((i * 7) % 3) * 0.08,
    });
  }
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {clouds.map((c, i) => (
        <DriftCloud key={i} width={width} {...c} />
      ))}
      {!reduce ? <Flock width={width} y={Math.max(from + 30, focusY - 220)} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  flock: { flexDirection: "row", alignItems: "flex-start", gap: 6, opacity: 0.55 },
  birdLow: { marginTop: 10 },
  birdLower: { marginTop: 4 },
});
