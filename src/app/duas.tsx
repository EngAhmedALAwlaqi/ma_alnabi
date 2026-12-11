/**
 * أدعية النبي ﷺ: من «باب فضل الدعاء» في رياض الصالحين، حرفياً مع التخريج.
 * كل دعاء صفحة هادئة: الدعاء بالخط النسخي، وتحته من رواه، بلا بطاقات متكررة.
 */
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ClosingVerse, KnowledgeScreen, TabsBar, TopicHero } from "../components/KnowledgeKit";
import { COLORS, RADIUS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { PROPHETIC_DUAS, type Dua } from "../data/sunanDuas";
import { scaleText, useReadingScale } from "../utils/readingScale";
import { shareCard } from "../components/ShareCard";

type Filter = "all" | "sahih" | "other";

const isSahihain = (d: Dua) => d.ref.startsWith("متفق") || d.ref.startsWith("رواه مسلم") || d.ref.startsWith("رواه البخاري");

const DuaBlock: React.FC<{ d: Dua; last: boolean }> = ({ d, last }) => {
  const fs = useReadingScale();
  const [showContext, setShowContext] = useState(false);
  return (
    <View style={[styles.block, !last && styles.blockLine]}>
      <Text style={scaleText(styles.dua, fs)} selectable>
        {d.text}
      </Text>
      <Text style={styles.ref}>{d.ref}</Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showContext }}
          hitSlop={8}
          onPress={() => setShowContext((v) => !v)}
          style={styles.action}
        >
          <Ionicons name={showContext ? "chevron-up" : "reader-outline"} size={14} color={COLORS.goldDeep} />
          <Text style={styles.actionText}>{showContext ? "إخفاء الرواية" : "من رواه"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="مشاركة الدعاء"
          hitSlop={8}
          onPress={() =>
            shareCard({
              kind: "من الأدعية النبوية",
              icon: "hand-left-outline",
              text: d.text,
              source: d.ref,
              message: `${d.text}\n(${d.ref})\n\nمن تطبيق «مع النبي ﷺ»`,
            })
          }
          style={styles.action}
        >
          <Ionicons name="share-social-outline" size={14} color={COLORS.goldDeep} />
          <Text style={styles.actionText}>مشاركة</Text>
        </Pressable>
      </View>
      {showContext && <Text style={styles.context}>{d.context}: «{d.text}»</Text>}
    </View>
  );
};

export default function DuasScreen() {
  const [filter, setFilter] = useState<Filter>("all");
  const list = useMemo(
    () => PROPHETIC_DUAS.filter((d) => filter === "all" || (filter === "sahih" ? isSahihain(d) : !isSahihain(d))),
    [filter],
  );
  const sahihCount = PROPHETIC_DUAS.filter(isSahihain).length;
  return (
    <KnowledgeScreen title="أدعية النبي ﷺ" subtitle="جوامع الدعاء التي كان يدعو بها">
      <TopicHero
        icon="hand-left-outline"
        label="هديه ﷺ في الدعاء"
        quote="كَان رَسُولُ الله ﷺ يَسْتَحِبُّ الجَوامعَ منَ الدُّعاءِ، ويَدَعُ ما سوَىٰ ذلك"
        source="رواه أبو داود بإسناد جيد، رياض الصالحين (١٤٦٦)"
      />
      <TabsBar
        tabs={[
          { key: "all", label: "الكل", count: PROPHETIC_DUAS.length },
          { key: "sahih", label: "في الصحيحين", count: sahihCount },
          { key: "other", label: "في السنن", count: PROPHETIC_DUAS.length - sahihCount },
        ]}
        active={filter}
        onChange={setFilter}
      />
      <View style={styles.sheet}>
        {list.map((d, i) => (
          <DuaBlock key={d.id} d={d} last={i === list.length - 1} />
        ))}
      </View>
      <Text style={styles.count}>{toArabicNumerals(list.length)} دعاء من باب فضل الدعاء في رياض الصالحين</Text>
      <ClosingVerse text="﴿وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ﴾" source="سورة غافر: ٦٠" />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  sheet: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
  },
  block: { paddingVertical: 20 },
  blockLine: { borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft },
  dua: { fontSize: 19, lineHeight: 36, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  ref: { marginTop: 8, fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  actions: { flexDirection: "row-reverse", gap: 16, marginTop: 10 },
  action: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  actionText: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  context: {
    marginTop: 10,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.goldTint,
    fontSize: 13.5,
    lineHeight: 24,
    color: COLORS.textMid,
    fontFamily: FONTS.quranRegular,
    textAlign: "right",
  },
  count: { marginTop: 10, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
