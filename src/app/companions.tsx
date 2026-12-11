/**
 * الصحابة رضي الله عنهم: لوحة «العشرة المبشرون بالجنة» بحديثها، ثم المشهورون من الصحابة والصحابيات
 * ببحث بالاسم وفلاتر (صحابة، صحابيات، آل البيت وأمهات المؤمنين، المهاجرون، الأنصار).
 * كل صحابي سطر: عند فتحه تعريفه ودليل صحبته (نص ابن حجر في «تقريب التهذيب»)، ثم فضائله من الحديث بلفظه إن وُجدت.
 */
import React, { memo, useCallback, useMemo, useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ClosingVerse, EmptyState, KnowledgeScreen, SearchBox, TabsBar, TopicHero } from "../components/KnowledgeKit";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { COMPANIONS, COMPANIONS_HERO, TEN_PROMISED_HADITH, type Companion } from "../data/companionsData";
import { ReadingText, scaleText, useReadingScale } from "../utils/readingScale";
import { shareCard } from "../components/ShareCard";

type Filter = "all" | "men" | "women" | "bayt" | "muhajir" | "ansar";

const TEN = COMPANIONS.filter((c) => c.group === "ten");
const MEN = COMPANIONS.filter((c) => c.group === "sahaba");
const WOMEN = COMPANIONS.filter((c) => c.group === "women");

const MATCH: Record<Filter, (c: Companion) => boolean> = {
  all: () => true,
  men: (c) => c.gender === "m",
  women: (c) => c.gender === "f",
  bayt: (c) => c.tags.includes("bayt"),
  muhajir: (c) => c.tags.includes("muhajir"),
  ansar: (c) => c.tags.includes("ansar"),
};

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "men", label: "الصحابة" },
  { key: "women", label: "الصحابيات" },
  { key: "bayt", label: "آل البيت وأمهات المؤمنين" },
  { key: "muhajir", label: "المهاجرون" },
  { key: "ansar", label: "الأنصار" },
];

/** بحث عربي: بلا تشكيل، والهمزات ألفاً، والتاء المربوطة هاءً، والألف المقصورة ياءً */
function norm(s: string): string {
  return s
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

/** العشرة في لوحتهم فوق، فالقائمة والفلاتر لغيرهم، والبحث يشمل الجميع */
const OTHERS = COMPANIONS.filter((c) => c.group !== "ten");
const INDEX = COMPANIONS.map((c) => ({ c, name: norm(`${c.name} ${c.laqab}`), all: norm(`${c.name} ${c.laqab} ${c.intro}`) }));

const Row = memo(function Row({ c, open, last, onToggle }: { c: Companion; open: boolean; last: boolean; onToggle: (id: string) => void }) {
  const him = c.gender === "f" ? "ها" : "ه";
  const radi = c.gender === "f" ? "رضي الله عنها" : "رضي الله عنه";
  const sub = c.laqab || c.intro;
  return (
    <View style={[styles.row, !last && styles.rowLine]}>
      <Pressable
        onPress={() => onToggle(c.id)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={c.laqab ? `${c.name}، ${c.laqab}` : c.name}
        style={styles.rowHead}
      >
        <View style={{ flex: 1 }}>
          <View style={styles.nameLine}>
            <Text style={styles.name}>{c.name}</Text>
            {c.virtues.length > 0 && (
              <View style={styles.badge}>
                <Ionicons name="sparkles" size={10} color={COLORS.goldDeep} />
                <Text style={styles.badgeText}>فضائل</Text>
              </View>
            )}
          </View>
          <Text style={styles.laqab} numberOfLines={open ? undefined : 1}>
            {open && !c.laqab ? radi : sub}
          </Text>
        </View>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={COLORS.goldInk} />
      </Pressable>

      {open && (
        <View style={styles.body}>
          <Text style={styles.sectionTitle}>التعريف ودليل الصحبة</Text>
          <ReadingText style={styles.intro} selectable>
            {c.intro}
          </ReadingText>
          <Text style={styles.introRef}>{c.introRef}</Text>

          {c.virtues.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>{`من فضائل${him} في السنة`}</Text>
              {c.virtues.map((v) => (
                <View key={v.ref} style={styles.virtue}>
                  <ReadingText style={styles.virtueText} selectable>
                    {v.text}
                  </ReadingText>
                  <Text style={styles.virtueRef}>{v.ref}</Text>
                </View>
              ))}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`مشاركة فضائل ${c.name}`}
                hitSlop={8}
                style={styles.share}
                onPress={() =>
                  shareCard({
                    kind: "من فضائل الصحابة",
                    icon: "people-outline",
                    title: `${c.name} ${radi}`,
                    text: c.virtues[0].text,
                    source: c.virtues[0].ref,
                    message: `${c.name} ${radi}\n\n${c.virtues[0].text}\n(${c.virtues[0].ref})\n\nمن تطبيق «مع النبي ﷺ»`,
                  })
                }
              >
                <Ionicons name="share-social-outline" size={14} color={COLORS.goldDeep} />
                <Text style={styles.shareText}>مشاركة</Text>
              </Pressable>
            </>
          )}
        </View>
      )}
    </View>
  );
});

const Sheet: React.FC<{ title?: string; list: Companion[]; openId: string | null; onToggle: (id: string) => void }> = ({
  title,
  list,
  openId,
  onToggle,
}) => (
  <View>
    {!!title && (
      <View style={styles.groupHead}>
        <Text style={styles.groupTitle}>{title}</Text>
        <Text style={styles.groupCount}>{toArabicNumerals(list.length)}</Text>
      </View>
    )}
    <View style={styles.sheet}>
      {list.map((c, i) => (
        <Row key={c.id} c={c} open={openId === c.id} last={i === list.length - 1} onToggle={onToggle} />
      ))}
    </View>
  </View>
);

export default function CompanionsScreen() {
  const fs = useReadingScale();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = useCallback((id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Haptics.selectionAsync().catch(() => {});
    setOpenId((cur) => (cur === id ? null : id));
  }, []);

  const [tenId, setTenId] = useState<string | null>(null);
  const tenOpen = TEN.find((c) => c.id === tenId);
  const openFromTen = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Haptics.selectionAsync().catch(() => {});
    setTenId((cur) => (cur === id ? null : id));
  };

  const q = norm(query);
  const browsing = filter === "all" && !q;

  /** نتائج البحث والفلترة: من طابق اسمه أولاً، ثم من وُجد البحث في تعريفه */
  const results = useMemo(() => {
    if (browsing) return [];
    const pool = INDEX.filter((x) => MATCH[filter](x.c) && (q ? true : x.c.group !== "ten"));
    if (!q) return pool.map((x) => x.c);
    const byName = pool.filter((x) => x.name.includes(q));
    const byIntro = pool.filter((x) => !x.name.includes(q) && x.all.includes(q));
    return [...byName, ...byIntro].map((x) => x.c);
  }, [browsing, filter, q]);

  const tabs = FILTERS.map((f) => ({ key: f.key, label: f.label, count: OTHERS.filter(MATCH[f.key]).length }));

  return (
    <KnowledgeScreen title="الصحابة رضي الله عنهم" subtitle="فضائلهم كما جاءت في السنة">
      <TopicHero
        icon="people"
        label="فضل الصحابة"
        quote={COMPANIONS_HERO.text.replace(/^قال رسول الله ﷺ: /, "")}
        source={COMPANIONS_HERO.ref}
        stats={`${toArabicNumerals(COMPANIONS.length)} من مشاهير الصحابة والصحابيات`}
      />

      {/* العشرة المبشرون بالجنة */}
      <View style={styles.tenFrame}>
        <View style={styles.tenInner}>
          <Text style={styles.tenTitle}>العشرة المبشرون بالجنة</Text>
          <Text style={scaleText(styles.tenHadith, fs)}>{TEN_PROMISED_HADITH.text}</Text>
          <Text style={styles.tenRef}>{TEN_PROMISED_HADITH.ref}</Text>
          <View style={styles.rule}>
            <View style={styles.ruleLine} />
            <View style={styles.diamond} />
            <View style={styles.ruleLine} />
          </View>
          <View style={styles.tenGrid}>
            {TEN.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => openFromTen(c.id)}
                accessibilityRole="button"
                accessibilityLabel={`فضائل ${c.name}`}
                accessibilityState={{ expanded: tenId === c.id }}
                style={({ pressed }) => [
                  styles.tenName,
                  tenId === c.id && styles.tenNameOn,
                  pressed && { backgroundColor: COLORS.goldTintStrong },
                ]}
              >
                <Text style={[styles.tenNameText, tenId === c.id && { color: COLORS.goldDeep }]} numberOfLines={1}>
                  {c.name}
                </Text>
              </Pressable>
            ))}
          </View>
          {/* بطاقة المبشَّر المختار تُفتح داخل اللوحة */}
          {tenOpen && (
            <View style={styles.tenCard}>
              <Row c={tenOpen} open last onToggle={openFromTen} />
            </View>
          )}
        </View>
      </View>

      {/* البحث والفلاتر */}
      <Text style={styles.listTitle}>من مشاهير الصحابة رضي الله عنهم</Text>
      <Text style={styles.listNote}>
        الصحابة أكثر من مئة ألف، وهنا المشهورون منهم بعد العشرة. ودليل صحبة كل واحد نص الحافظ ابن حجر عليها في «تقريب التهذيب».
      </Text>
      <SearchBox value={query} onChange={setQuery} placeholder="ابحث باسم الصحابي أو الصحابية..." />
      <TabsBar tabs={tabs} active={filter} onChange={setFilter} />

      {browsing ? (
        <>
          <Sheet title="الصحابة" list={MEN} openId={openId} onToggle={toggle} />
          <Sheet title="الصحابيات" list={WOMEN} openId={openId} onToggle={toggle} />
        </>
      ) : results.length > 0 ? (
        <Sheet
          title={q ? `نتائج البحث` : FILTERS.find((f) => f.key === filter)?.label}
          list={results}
          openId={openId}
          onToggle={toggle}
        />
      ) : (
        <EmptyState text="لا يوجد صحابي بهذا الاسم في القائمة" />
      )}

      <Text style={styles.note}>
        التعريف منقول بلفظه من «تقريب التهذيب»، وحُذف منه ضبط الحروف فقط ومكانه «…». ونصوص الفضائل من صحيحي البخاري ومسلم بلفظها، وما كان من الترمذي وأبي داود فقد صححه الألباني. والتصنيف (مهاجرون، أنصار) بحسب ما في الترجمة.
      </Text>

      <ClosingVerse text="﴿رَّضِيَ اللَّهُ عَنْهُمْ وَرَضُوا عَنْهُ﴾" source="سورة التوبة: ١٠٠" />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  tenFrame: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 5,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    ...SHADOW.card,
  },
  tenInner: {
    borderRadius: RADIUS.lg - 5,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.goldTint,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  tenTitle: { fontSize: 22, lineHeight: 36, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "center" },
  tenHadith: { marginTop: 8, fontSize: 16.5, lineHeight: 32, color: COLORS.textPrimary, fontFamily: FONTS.quranRegular, textAlign: "center" },
  tenRef: { marginTop: 6, fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "center" },
  rule: { flexDirection: "row", alignItems: "center", gap: 8, marginVertical: 14, paddingHorizontal: 30 },
  ruleLine: { flex: 1, height: 1, backgroundColor: COLORS.successBorder },
  diamond: { width: 7, height: 7, backgroundColor: COLORS.gold, transform: [{ rotate: "45deg" }] },
  tenGrid: { flexDirection: "row-reverse", flexWrap: "wrap", justifyContent: "space-between", rowGap: 8 },
  tenName: {
    width: "48.5%",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    alignItems: "center",
  },
  tenNameOn: { borderColor: COLORS.gold, backgroundColor: COLORS.goldTintStrong },
  tenCard: {
    marginTop: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
  },
  tenNameText: { fontSize: 13.5, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700" },

  listTitle: {
    marginHorizontal: 20,
    marginTop: 24,
    fontSize: 21,
    lineHeight: 36,
    color: COLORS.textPrimary,
    fontFamily: FONTS.quranBold,
    textAlign: "right",
  },
  listNote: {
    marginHorizontal: 20,
    marginTop: 2,
    marginBottom: 10,
    fontSize: 12.5,
    lineHeight: 21,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    textAlign: "right",
  },

  groupHead: { flexDirection: "row-reverse", alignItems: "center", gap: 8, marginHorizontal: 20, marginTop: 18 },
  groupTitle: { fontSize: 20, lineHeight: 34, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  groupCount: {
    fontSize: 12,
    color: COLORS.goldDeep,
    fontFamily: FONTS.bold,
    backgroundColor: COLORS.goldTintStrong,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    overflow: "hidden",
  },
  sheet: {
    marginHorizontal: 16,
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
  },
  row: { paddingVertical: 4 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft },
  rowHead: { flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingVertical: 12 },
  nameLine: { flexDirection: "row-reverse", alignItems: "center", gap: 8, flexWrap: "wrap" },
  name: { fontSize: 18, lineHeight: 30, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  badge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 3,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  badgeText: { fontSize: 10.5, color: COLORS.goldDeep, fontFamily: FONTS.bold },
  laqab: { fontSize: 12.5, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },

  body: { paddingBottom: 16, gap: 10 },
  sectionTitle: { fontSize: 13, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  intro: { fontSize: 14, lineHeight: 25, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  introRef: { marginTop: -4, fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.semiBold, textAlign: "right" },
  virtue: { paddingRight: 12, borderRightWidth: 2, borderRightColor: COLORS.gold },
  virtueText: { fontSize: 16, lineHeight: 31, color: COLORS.textPrimary, fontFamily: FONTS.quranRegular, textAlign: "right" },
  virtueRef: { marginTop: 4, fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  share: { flexDirection: "row-reverse", alignItems: "center", gap: 4, alignSelf: "flex-end" },
  shareText: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },

  note: { marginHorizontal: 24, marginTop: 14, fontSize: 12, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
