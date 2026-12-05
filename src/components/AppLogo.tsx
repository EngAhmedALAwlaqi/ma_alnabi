import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { COLORS } from "../constants/theme";
import { FONTS } from "../constants/fonts";

/** يولّد مسار نجمة ثمانية (اتحاد مربعين) */
export function octagramPath(cx: number, cy: number, R: number): string {
  const r = (R * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI / 8) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(cx + rad * Math.cos(angle)).toFixed(2)},${(cy + rad * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}

interface AppLogoProps {
  size?: number;
  /** dark = نجمة بنية مع خط ذهبي، light = نجمة كريمية مع خط بني */
  variant?: "dark" | "light";
  showText?: boolean;
}

/**
 * شعار «مع النبي ﷺ»: نجمة إسلامية ثمانية بداخلها الاسم.
 */
export const AppLogo: React.FC<AppLogoProps> = ({ size = 120, variant = "dark", showText = true }) => {
  const isDark = variant === "dark";
  const fill = isDark ? "url(#logoFill)" : COLORS.surface;
  const stroke = COLORS.gold;
  const textColor = isDark ? COLORS.goldLight : COLORS.brand;

  return (
    <View style={{ width: size, height: size }} accessible accessibilityRole="image" accessibilityLabel="شعار مع النبي ﷺ">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="logoFill" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={COLORS.brandMid} />
            <Stop offset="1" stopColor={COLORS.brandDeep} />
          </LinearGradient>
        </Defs>
        <Path d={octagramPath(50, 50, 48)} fill={fill} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
        <Path
          d={octagramPath(50, 50, 41)}
          fill="none"
          stroke={stroke}
          strokeOpacity={0.45}
          strokeWidth={0.8}
          strokeLinejoin="round"
        />
        <Circle cx={50} cy={50} r={29} fill="none" stroke={stroke} strokeOpacity={0.6} strokeWidth={0.9} />
      </Svg>
      {showText && (
        <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
          <Text
            style={[styles.name, { color: textColor, fontSize: size * 0.16, lineHeight: size * 0.24 }]}
            allowFontScaling={false}
          >
            مَعَ النَّبِيِّ
          </Text>
          <Text style={[styles.pbuh, { color: textColor, fontSize: size * 0.13 }]} allowFontScaling={false}>
            ﷺ
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  name: { fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "center" },
  pbuh: { fontFamily: FONTS.quranBold, textAlign: "center", marginTop: -2 },
});
