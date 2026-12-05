import React, { memo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { RIYADH_COMMENTARY, RiyadhHadith } from "../data/riyadh";
import { FONTS } from "../constants/fonts";
import { COLORS, RADIUS } from "../constants/theme";

/* الشرح المختصر تحت الحديث (من طبعة «روح وريحان»)، مطوي افتراضياً.
   يُستخدم داخل رياض الصالحين وفي بطاقة حديث اليوم */
const SECTIONS = [
  { key: "g", title: "غريب الحديث", icon: "book-outline" },
  { key: "h", title: "هداية الحديث", icon: "bulb-outline" },
  { key: "f", title: "فوائد وتنبيهات", icon: "sparkles-outline" },
] as const;

export const HadithCommentary = memo(function HadithCommentary({ c }: { c: NonNullable<RiyadhHadith["c"]> }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          setOpen((o) => !o);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={open ? "إخفاء الشرح المختصر" : "عرض الشرح المختصر"}
        style={({ pressed }) => [styles.toggle, open && styles.toggleOpen, pressed && styles.pressed]}
        hitSlop={4}
      >
        <Ionicons name="reader-outline" size={15} color={COLORS.goldInk} />
        <Text style={styles.toggleText}>الشرح المختصر</Text>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={14} color={COLORS.goldInk} />
      </Pressable>
      {open ? (
        <View style={styles.body}>
          {SECTIONS.map(({ key, title, icon }) =>
            c[key] ? (
              <View key={key} style={styles.section}>
                <View style={styles.head}>
                  <Ionicons name={icon} size={14} color={COLORS.goldDeep} />
                  <Text style={styles.title}>{title}</Text>
                </View>
                <Text style={styles.text}>{c[key]}</Text>
              </View>
            ) : null
          )}
          <Text style={styles.credit}>من «{RIYADH_COMMENTARY}»</Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { marginTop: 12 },
  toggle: {
    flexDirection: "row-reverse",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 6,
    backgroundColor: COLORS.goldTint,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.goldTintStrong,
    paddingHorizontal: 12,
    minHeight: 36,
  },
  toggleOpen: { borderColor: COLORS.gold },
  pressed: { transform: [{ scale: 0.99 }] },
  toggleText: { fontSize: 13, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  body: { marginTop: 10, backgroundColor: COLORS.surfaceWarm, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.borderSoft, padding: 14, gap: 14 },
  section: { gap: 6 },
  head: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  title: { fontSize: 13.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  text: { fontSize: 14.5, lineHeight: 26, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  credit: { fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "left" },
});
