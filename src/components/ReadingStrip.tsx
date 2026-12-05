/**
 * شريط «ورد المعرفة اليوم»: تقدم قراءة حديث اليوم والآية والاسم والسنة المهجورة.
 * يتحول للأخضر عند إتمام الأربع، مع مكافأة الإتمام.
 */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ProgressBar } from "./ui";
import { READ_ALL_BONUS, READ_ITEMS, READ_LABELS, ReadItem } from "../store/UserStore";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals as ar } from "../utils/arabicNumerals";

const ICONS: Record<ReadItem, keyof typeof Ionicons.glyphMap> = {
  hadith: "chatbubble-ellipses-outline",
  verse: "book-outline",
  name: "sparkles-outline",
  sunnah: "leaf-outline",
};

export const ReadingStrip: React.FC<{ read: ReadItem[] }> = ({ read }) => {
  const done = READ_ITEMS.filter((r) => read.includes(r)).length;
  const complete = done === READ_ITEMS.length;
  return (
    <View
      style={[styles.card, complete && styles.cardDone]}
      accessible
      accessibilityLabel={complete ? "أتممت ورد المعرفة اليوم" : `ورد المعرفة اليوم: ${done} من ${READ_ITEMS.length}`}
    >
      <View style={styles.head}>
        <View style={styles.titleRow}>
          <Ionicons name={complete ? "checkmark-done-circle" : "library-outline"} size={19} color={complete ? COLORS.success : COLORS.goldInk} />
          <Text style={[styles.title, complete && { color: COLORS.success }]}>
            {complete ? "أتممت ورد المعرفة اليوم" : "ورد المعرفة اليوم"}
          </Text>
        </View>
        <Text style={[styles.count, complete && { color: COLORS.success }]}>
          {complete ? `+${ar(READ_ALL_BONUS)} نقاط` : `${ar(done)} من ${ar(READ_ITEMS.length)}`}
        </Text>
      </View>
      <ProgressBar value={done / READ_ITEMS.length} height={6} color={complete ? COLORS.success : COLORS.gold} track={COLORS.beige} style={styles.bar} />
      <View style={styles.items}>
        {READ_ITEMS.map((r) => {
          const isRead = read.includes(r);
          return (
            <View key={r} style={[styles.item, isRead && styles.itemDone]}>
              <Ionicons name={isRead ? "checkmark" : ICONS[r]} size={13} color={isRead ? COLORS.success : COLORS.textMuted} />
              <Text style={[styles.itemText, isRead && { color: COLORS.success }]} numberOfLines={1}>
                {READ_LABELS[r]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    ...SHADOW.card,
  },
  cardDone: { borderColor: COLORS.successBorder },
  head: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  titleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  title: { fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800" },
  count: { fontSize: 13.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700", fontVariant: ["tabular-nums"] },
  bar: { marginTop: 12 },
  items: { marginTop: 12, flexDirection: "row-reverse", flexWrap: "wrap", gap: 6 },
  item: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.beige,
  },
  itemDone: { backgroundColor: COLORS.successTint },
  itemText: { fontSize: 12, color: COLORS.textMid, fontFamily: FONTS.semiBold, fontWeight: "600" },
});
