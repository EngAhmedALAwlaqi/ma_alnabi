import React from "react";
import { StyleSheet, View } from "react-native";
import { COLORS } from "../constants/theme";

interface IslamicWatermarkProps {
  opacity?: number;
  size?: number;
}

/**
 * Classical 8-point Islamic Star (Rub el Hizb) geometric watermark
 */
export const IslamicWatermark: React.FC<IslamicWatermarkProps> = ({
  opacity = 0.04,
  size = 140,
}) => {
  const halfSize = size / 2;
  const squareSize = size * 0.72;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          opacity,
          right: -halfSize * 0.35,
          top: -halfSize * 0.35,
        },
      ]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* الحلقة الدائرية الخارجية */}
      <View
        style={[
          styles.outerCircle,
          {
            width: size,
            height: size,
            borderRadius: halfSize,
          },
        ]}
      />

      {/* المربع الأول */}
      <View
        style={[
          styles.starSquare,
          {
            width: squareSize,
            height: squareSize,
            transform: [{ rotate: "0deg" }],
          },
        ]}
      />

      {/* المربع الثاني بزاوية 45 درجة ليكوّن النجمة الثمانية الإسلامية */}
      <View
        style={[
          styles.starSquare,
          {
            width: squareSize,
            height: squareSize,
            transform: [{ rotate: "45deg" }],
          },
        ]}
      />

      {/* الدائرة الداخلية */}
      <View
        style={[
          styles.innerCircle,
          {
            width: size * 0.45,
            height: size * 0.45,
            borderRadius: (size * 0.45) / 2,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  outerCircle: {
    position: "absolute",
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  starSquare: {
    position: "absolute",
    borderWidth: 2,
    borderColor: COLORS.gold,
    backgroundColor: "transparent",
  },
  innerCircle: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: COLORS.gold,
  },
});
