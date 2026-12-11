import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { ReadableCard } from "./ReadableCard";
import { FONTS } from "../constants/fonts";
import { COLORS } from "../constants/theme";

interface NameOfAllahCardProps {
  name?: string;
  meaning?: string;
  source?: string;
  isRead?: boolean;
  onMarkRead?: () => void;
}

/** من أسماء الله الحسنى: أزرق ليلي هادئ، الاسم كبير في المنتصف بلا إطار، ورابط لاستعراض الأسماء */
export const NameOfAllahCard: React.FC<NameOfAllahCardProps> = ({
  name = "الْغَفُورُ",
  meaning = "الغفور لمن تاب.",
  source = "التفسير الميسر، البروج ١٤",
  isRead = false,
  onMarkRead,
}) => (
  <ReadableCard
    tone="name"
    label="من أسماء الله الحسنى"
    read={isRead}
    onRead={onMarkRead}
    accessibilityText={`${name}: ${meaning} ${source}`}
    headerAccessory={
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="استعراض أسماء الله الحسنى"
        hitSlop={8}
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          router.push("/asma-allah");
        }}
        style={styles.allBtn}
      >
        <Text style={styles.allText}>الـ ٩٩</Text>
        <Ionicons name="chevron-back" size={14} color={COLORS.nightInk} />
      </Pressable>
    }
  >
    <Text style={styles.name}>{name}</Text>
    <Text style={styles.meaning}>{meaning}</Text>
    <Text style={styles.source}>{source}</Text>
  </ReadableCard>
);

const styles = StyleSheet.create({
  allBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 2,
    backgroundColor: COLORS.surface,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  allText: { fontSize: 12.5, color: COLORS.nightInk, fontFamily: FONTS.bold, fontWeight: "700" },
  // سطر أعلى من حجم الخط حتى لا ينقص التشكيل فوق الحروف
  name: { marginTop: 14, paddingTop: 10, paddingBottom: 4, fontSize: 40, lineHeight: 86, color: COLORS.nightInk, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "center" },
  meaning: { marginTop: 10, fontSize: 15, lineHeight: 26, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "center" },
  source: { marginTop: 8, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
