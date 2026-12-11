/**
 * سماء هادئة خلف عنوان الصفحة: تدرّج ذهبي فاتح يذوب في لون الخلفية، وسحب بيضاء تمشي ببطء شديد،
 * وسرب طيور خفيف يعبر بين فترة وفترة، ونجمة ثمانية باهتة في الزاوية.
 * ما تلمس اللمس، وتسكن الحركة كلها إذا المستخدم مفعّل «تقليل الحركة».
 */
import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { COLORS } from "../constants/theme";
import { useReducedMotion } from "./ui";
import { DriftCloud, Flock } from "./seerah/Ambient";

/** نجمة ثمانية (مربعان متراكبان) بخط رفيع */
const EightStar: React.FC<{ size: number; color: string }> = ({ size, color }) => {
  const c = size / 2;
  const r = size * 0.46;
  const sq = (rot: number) =>
    [0, 1, 2, 3]
      .map((k) => {
        const a = rot + (k * Math.PI) / 2;
        return `${k ? "L" : "M"}${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`;
      })
      .join(" ") + " Z";
  return (
    <Svg width={size} height={size}>
      <Path d={sq(Math.PI / 4)} stroke={color} strokeWidth={1.2} fill="none" />
      <Path d={sq(0)} stroke={color} strokeWidth={1.2} fill="none" />
    </Svg>
  );
};

export const SkyBand: React.FC<{ height: number }> = ({ height }) => {
  const { width } = useWindowDimensions();
  const reduce = useReducedMotion();
  return (
    <View pointerEvents="none" style={[styles.wrap, { height }]}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={COLORS.goldTintStrong} stopOpacity={1} />
            <Stop offset="0.55" stopColor={COLORS.goldTint} stopOpacity={1} />
            <Stop offset="1" stopColor={COLORS.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#sky)" />
      </Svg>

      <View style={styles.star}>
        <EightStar size={120} color={COLORS.successBorder} />
      </View>

      <DriftCloud width={width} y={10} w={96} duration={90000} phase={0.15} opacity={0.95} fill={COLORS.cloud} />
      <DriftCloud width={width} y={58} w={70} duration={120000} phase={0.6} opacity={0.8} fill={COLORS.cloud} />
      <DriftCloud width={width} y={height - 70} w={120} duration={150000} phase={0.85} opacity={0.7} fill={COLORS.cloud} />
      {!reduce ? <Flock width={width} y={34} color={COLORS.goldDeep} opacity={0.35} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden" },
  star: { position: "absolute", left: -30, top: -26, opacity: 0.55 },
});
