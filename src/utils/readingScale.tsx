/**
 * حجم خط القراءة: يكبّر نصوص الأحاديث والآيات والأذكار فقط (مو العناوين والأزرار)،
 * عشان يبقى التصميم متزن وتكون القراءة مريحة لكبار السن.
 */
import React from "react";
import { StyleSheet, Text, type StyleProp, type TextProps, type TextStyle } from "react-native";
import { useUserSelector } from "../store/UserStore";

export const READING_SCALES = [
  { value: 0.9, label: "أصغر" },
  { value: 1, label: "عادي" },
  { value: 1.15, label: "كبير" },
  { value: 1.3, label: "أكبر" },
] as const;

export function useReadingScale(): number {
  return useUserSelector((s) => s.settings.fontScale) || 1;
}

/** يضرب حجم الخط وارتفاع السطر في معامل القراءة */
export function scaleText(style: StyleProp<TextStyle>, k: number): StyleProp<TextStyle> {
  if (k === 1) return style;
  const f = StyleSheet.flatten(style) ?? {};
  return [
    style,
    {
      ...(f.fontSize ? { fontSize: Math.round(f.fontSize * k * 10) / 10 } : null),
      ...(f.lineHeight ? { lineHeight: Math.round(f.lineHeight * k) } : null),
    },
  ];
}

/** نص قراءة يكبر ويصغر مع إعداد «حجم خط القراءة» */
export const ReadingText: React.FC<TextProps> = ({ style, ...rest }) => {
  const k = useReadingScale();
  return <Text {...rest} style={scaleText(style, k)} />;
};
