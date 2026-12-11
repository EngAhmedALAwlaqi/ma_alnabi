/** صف حديث محفوظ: النص، والمصدر، وزرّا المشاركة والإزالة (في «رحلتي» وصفحة المحفوظات) */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "./ui";
import { shareCard } from "./ShareCard";
import type { SavedHadith } from "../store/UserStore";
import { COLORS } from "../constants/theme";
import { FONTS } from "../constants/fonts";

interface Props {
  hadith: SavedHadith;
  onRemove: (h: SavedHadith) => void;
  /** عدد أسطر النص (بدون حد = النص كامل) */
  lines?: number;
  border?: boolean;
}

export const SavedHadithRow: React.FC<Props> = ({ hadith: h, onRemove, lines, border }) => {
  const src = [h.narrator, h.source].filter(Boolean).join("، ");
  return (
    <View style={[styles.row, border && styles.border]}>
      <Text style={styles.text} numberOfLines={lines}>
        {h.text}
      </Text>
      <View style={styles.foot}>
        <Text style={styles.source} numberOfLines={lines ? 1 : undefined}>
          {src}
        </Text>
        <PressableScale
          style={styles.miniBtn}
          accessibilityLabel="مشاركة الحديث"
          onPress={() =>
            shareCard({
              kind: "حديث شريف",
              icon: "book-outline",
              text: h.text,
              source: src || undefined,
              message: `${h.text}${src ? `\n(${src})` : ""}\n\nمن تطبيق «مع النبي ﷺ»`,
            })
          }
        >
          <Ionicons name="share-outline" size={16} color={COLORS.textMid} />
        </PressableScale>
        <PressableScale style={styles.miniBtn} accessibilityLabel="إزالة من المحفوظات" onPress={() => onRemove(h)}>
          <Ionicons name="bookmark" size={16} color={COLORS.goldInk} />
        </PressableScale>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { paddingVertical: 14 },
  border: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  text: { fontSize: 16, lineHeight: 28, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  foot: { marginTop: 8, flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  source: { flex: 1, fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  miniBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.beige, alignItems: "center", justifyContent: "center" },
});
