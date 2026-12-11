/**
 * سنن النبي ﷺ اليومية: سنة اليوم، وجدول السنن الرواتب، وكل سنة بفضلها ودليلها.
 * النصوص كلها من «رياض الصالحين» حرفياً (src/data/sunanDuas.ts).
 */
import React, { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { ClosingVerse, KnowledgeScreen } from "../components/KnowledgeKit";
import { SunnahOfDayCard } from "../components/SunnahOfDayCard";
import { SectionTitle } from "../components/ui";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { RAWATIB, RAWATIB_NOTES, SUNAN, getSunnahOfDay, type Sunnah } from "../data/sunanDuas";
import { scaleText, useReadingScale } from "../utils/readingScale";

type IconName = keyof typeof Ionicons.glyphMap;

/* نقاط الركعات: كل نقطة ركعة، حتى يُقرأ الجدول بنظرة */
const RAKAH: Record<string, number> = { "ركعتان": 2, "أربع": 4 };

const Rakaat: React.FC<{ label: string }> = ({ label }) => {
  const n = RAKAH[label] ?? 0;
  if (!n) return <Text style={styles.cellEmpty} accessibilityLabel="لا شيء">ـ</Text>;
  return (
    <View style={styles.cell} accessible accessibilityLabel={label}>
      <View style={styles.dots}>
        {Array.from({ length: n }).map((_, i) => (
          <View key={i} style={styles.dot} />
        ))}
      </View>
      <Text style={styles.cellText}>{label}</Text>
    </View>
  );
};

const RawatibTable: React.FC = () => (
  <View style={styles.table}>
    <View style={[styles.row, styles.headRow]}>
      <Text style={[styles.headText, styles.colPrayer]}>الصلاة</Text>
      <Text style={[styles.headText, styles.colCell]}>قبلها</Text>
      <Text style={[styles.headText, styles.colCell]}>بعدها</Text>
    </View>
    {RAWATIB.map((r, i) => (
      <View key={r.prayer} style={[styles.row, i < RAWATIB.length - 1 && styles.rowLine]}>
        <Text style={[styles.prayer, styles.colPrayer]}>{r.prayer}</Text>
        <View style={styles.colCell}>
          <Rakaat label={r.before} />
        </View>
        <View style={styles.colCell}>
          <Rakaat label={r.after} />
        </View>
      </View>
    ))}
    <View style={styles.tableFoot}>
      <Text style={styles.footText}>
        المجموع اثنتا عشرة ركعة، وهي التي في حديث أم حبيبة رضي الله عنها. والجدول من حديث عائشة رضي الله عنها: «كانَ النَّبيُّ ﷺ يُصَلِّي في بَيْتِي قَبْلَ الظُّهْرِ أَرْبعاً…»
      </Text>
      <Text style={styles.footRef}>رواه مسلم، رياض الصالحين (١١١٥)، و(١١٠٠) لركعتي الفجر</Text>
    </View>
  </View>
);

const SunnahCard: React.FC<{ s: Sunnah; initiallyOpen?: boolean }> = ({ s, initiallyOpen }) => {
  const fs = useReadingScale();
  const [open, setOpen] = useState(!!initiallyOpen);
  const toggle = () => {
    Haptics.selectionAsync().catch(() => {});
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => !o);
  };
  return (
    <Pressable
      onPress={toggle}
      style={[styles.card, open && styles.cardOpen]}
      accessibilityRole="button"
      accessibilityLabel={`${s.title}، ${s.when}`}
      accessibilityState={{ expanded: open }}
    >
      <View style={styles.cardHead}>
        <View style={styles.cardIcon}>
          <Ionicons name={s.icon as IconName} size={19} color={COLORS.goldInk} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{s.title}</Text>
          <Text style={styles.cardWhen}>{s.when}</Text>
        </View>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={COLORS.textMuted} />
      </View>

      {!!s.virtue && (
        <>
          <Text style={scaleText(styles.virtue, fs)}>{s.virtue}</Text>
          <Text style={styles.ref}>{s.virtueRef}</Text>
        </>
      )}

      {open && (
        <View style={styles.proofs}>
          <Text style={styles.proofsLabel}>من هديه ﷺ</Text>
          {s.proofs.map((p) => (
            <View key={p.ref} style={styles.proof}>
              <Text style={scaleText(styles.proofText, fs)}>{p.text}</Text>
              <Text style={styles.ref}>{p.ref}</Text>
            </View>
          ))}
          {!!s.link && (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push(s.link as "/adhkar")}
              style={styles.linkBtn}
            >
              <Text style={styles.linkText}>افتح الأذكار</Text>
              <Ionicons name="chevron-back" size={15} color={COLORS.goldDeep} />
            </Pressable>
          )}
        </View>
      )}
    </Pressable>
  );
};

export default function SunanScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const today = getSunnahOfDay();
  return (
    <KnowledgeScreen title="سنن النبي ﷺ" subtitle="فضلها ودليلها من رياض الصالحين">
      <SunnahOfDayCard sunnah={today} />

      <SectionTitle title="السنن الرواتب" subtitle="ما كان ﷺ يصليه قبل الفرائض وبعدها" />
      <RawatibTable />
      <View style={styles.notes}>
        {RAWATIB_NOTES.map((n) => (
          <View key={n.ref} style={styles.note}>
            <View style={styles.noteDot} />
            <View style={{ flex: 1 }}>
              <Text style={styles.noteText}>
                {n.label}: <Text style={styles.noteQuote}>{n.text}</Text>
              </Text>
              <Text style={styles.ref}>{n.ref}</Text>
            </View>
          </View>
        ))}
      </View>

      <SectionTitle title="سنن اليوم والليلة" subtitle="اضغط على السنة لترى هديه ﷺ فيها" />
      {SUNAN.map((s) => (
        <SunnahCard key={s.id} s={s} initiallyOpen={s.id === id} />
      ))}

      <ClosingVerse
        text="﴿لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ﴾"
        source="سورة الأحزاب: ٢١"
      />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  /* الجدول */
  table: {
    marginHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    ...SHADOW.card,
  },
  row: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 14, minHeight: 56 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft },
  headRow: { minHeight: 40, backgroundColor: COLORS.goldTint, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headText: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "center" },
  colPrayer: { flex: 1.1, textAlign: "right" },
  colCell: { flex: 1, alignItems: "center" },
  prayer: { fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.quranBold },
  cell: { alignItems: "center", gap: 4 },
  dots: { flexDirection: "row", gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.gold },
  cellText: { fontSize: 11.5, color: COLORS.textMid, fontFamily: FONTS.semiBold },
  cellEmpty: { fontSize: 16, color: COLORS.border, fontFamily: FONTS.regular },
  tableFoot: { padding: 14, backgroundColor: COLORS.surfaceWarm, borderTopWidth: 1, borderTopColor: COLORS.borderSoft, gap: 4 },
  footText: { fontSize: 12.5, lineHeight: 21, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  footRef: { fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },

  notes: { marginHorizontal: 20, marginTop: 14, gap: 12 },
  note: { flexDirection: "row-reverse", gap: 10 },
  noteDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLORS.gold, marginTop: 10 },
  noteText: { fontSize: 13.5, lineHeight: 23, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  noteQuote: { fontFamily: FONTS.quranBold, color: COLORS.textPrimary },

  /* بطاقة السنة */
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  cardOpen: { borderColor: COLORS.successBorder },
  cardHead: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 16.5, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  cardWhen: { marginTop: 2, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  virtue: { marginTop: 14, fontSize: 16.5, lineHeight: 31, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  ref: { marginTop: 4, fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  proofs: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.borderSoft, gap: 14 },
  proofsLabel: { fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  proof: { borderRightWidth: 2, borderRightColor: COLORS.successBorder, paddingRight: 12 },
  proofText: { fontSize: 14.5, lineHeight: 26, color: COLORS.textMid, fontFamily: FONTS.quranRegular, textAlign: "right" },
  linkBtn: {
    alignSelf: "flex-end",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  linkText: { fontSize: 13, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
});
