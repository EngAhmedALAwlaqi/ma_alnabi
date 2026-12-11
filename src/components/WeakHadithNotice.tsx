/**
 * تنبيه «حديث ضعيف الإسناد»: يظهر تحت الحديث اللي نبّه عليه محقق طبعة «روح وريحان».
 * نص التنبيه (w) منقول من حاشية الطبعة كما هو.
 */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS } from "../constants/theme";
import { FONTS } from "../constants/fonts";

export const WeakHadithNotice: React.FC<{ note: string }> = ({ note }) => (
  <View style={styles.box} accessible accessibilityLabel={`تنبيه: حديث ضعيف الإسناد. ${note}`}>
    <View style={styles.icon}>
      <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
    </View>
    <View style={styles.body}>
      <Text style={styles.title}>حديث ضعيف الإسناد</Text>
      <Text style={styles.note}>تنبيه محقق الطبعة: {note}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  box: {
    marginTop: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.dangerTint,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    borderRightWidth: 3,
    borderRightColor: COLORS.danger,
  },
  icon: { width: 32, height: 32, borderRadius: 10, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center" },
  body: { flex: 1 },
  title: { fontSize: 14, color: COLORS.danger, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  note: { marginTop: 2, fontSize: 12.5, lineHeight: 19, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
});
