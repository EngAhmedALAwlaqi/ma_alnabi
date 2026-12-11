/**
 * شعار «مع النبي ﷺ» كتابة فقط بلا إطار (نفس صورة شاشة التحميل).
 * الصورة مربعة وفيها فراغ حول الكتابة، فنقصّها بإطار مخفي الحواف.
 * في الوضع الداكن يصير الشعار فاتحاً بدل البني.
 */
import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { startScheme } from "../utils/appearance";
import { COLORS } from "../constants/theme";

const LOGO = require("../../assets/images/splash-icon.png");
const IS_DARK = startScheme() === "dark";

/** size = عرض الصورة المربعة الأصلية؛ الشعار الظاهر حوالي ٦٤٪ منه عرضاً و٥٨٪ ارتفاعاً */
export const TextLogo: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <View
    style={[styles.box, { width: Math.round(size * 0.64), height: Math.round(size * 0.58) }]}
    accessible
    accessibilityRole="image"
    accessibilityLabel="مع النبي ﷺ"
  >
    <Image
      source={LOGO}
      style={{ position: "absolute", width: size, height: size, left: -size * 0.18, top: -size * 0.175 }}
      contentFit="contain"
      tintColor={IS_DARK ? COLORS.brand : undefined}
    />
  </View>
);

const styles = StyleSheet.create({
  box: { overflow: "hidden" },
});
