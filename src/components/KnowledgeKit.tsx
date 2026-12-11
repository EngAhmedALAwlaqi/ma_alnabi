/**
 * قالب موحّد لشاشات «عن النبي ﷺ»: رأس، بطاقة افتتاحية، بطاقات قابلة للتوسيع،
 * وخط زمني — حتى تكون كل الأبواب بنفس الترتيب والألوان.
 */
import React, { useState } from "react";
import { LayoutAnimation, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, UIManager, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { IslamicWatermark } from "./IslamicWatermark";
import { Chip, FadeInView, ScreenHeader } from "./ui";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { ReadingText } from "../utils/readingScale";
import { shareCard } from "./ShareCard";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type IconName = keyof typeof Ionicons.glyphMap;


/* ---------- غلاف الشاشة ---------- */
export const KnowledgeScreen: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
    <StatusBar style="auto" />
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <ScreenHeader title={title} subtitle={subtitle} onBack={() => (router.canGoBack() ? router.back() : router.replace("/knowledge"))} />
      {children}
    </ScrollView>
  </SafeAreaView>
);

/* ---------- البطاقة الافتتاحية ---------- */
export const TopicHero: React.FC<{ icon: IconName; label: string; quote: string; source?: string; stats?: string }> = ({
  icon,
  label,
  quote,
  source,
  stats,
}) => (
  <FadeInView style={styles.hero}>
    <View style={styles.heroInner}>
      <IslamicWatermark opacity={0.05} size={190} />
      <Text style={styles.heroQuote} accessibilityLabel={`${label}: ${quote}`}>
        {quote}
      </Text>
      {!!source && <Text style={styles.heroSource}>{source}</Text>}
      {!!stats && <Text style={styles.heroStats}>{stats}</Text>}
    </View>
  </FadeInView>
);

/* ---------- بطاقة قابلة للتوسيع ---------- */
export const ExpandableCard: React.FC<{
  index?: number | string;
  icon?: IconName;
  /** حرف يظهر بدل الأيقونة (للأشخاص) */
  avatar?: string;
  title: string;
  /** سطر صغير تحت العنوان */
  meta?: string;
  tag?: string;
  summary: string;
  details?: string;
  evidence?: string;
  /** فقرات معنونة تظهر عند التوسيع */
  sections?: { label: string; text: string; icon?: IconName }[];
  points?: string[];
  pointsTitle?: string;
  source?: string;
  shareText?: string;
  delay?: number;
}> = ({ index, icon = "book", avatar, title, meta, tag, summary, details, evidence, sections, points, pointsTitle, source, shareText, delay = 0 }) => {
  const [open, setOpen] = useState(false);
  const expandable = !!(details || evidence || sections?.length || points?.length);
  const toggle = () => {
    if (!expandable) return;
    Haptics.selectionAsync().catch(() => {});
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => !o);
  };
  return (
    <FadeInView delay={delay}>
      <Pressable
        onPress={toggle}
        style={[styles.card, open && styles.cardOpen]}
        accessibilityRole={expandable ? "button" : undefined}
        accessibilityLabel={title}
        accessibilityHint={expandable ? (open ? "اضغط لطي التفاصيل" : "اضغط لعرض التفاصيل") : undefined}
        accessibilityState={expandable ? { expanded: open } : undefined}
      >
        <View style={styles.cardHead}>
          {avatar ? (
            <View style={styles.cardAvatar}>
              <Text style={styles.cardAvatarText}>{avatar}</Text>
            </View>
          ) : (
            <View style={styles.cardIcon}>
              <Ionicons name={icon} size={20} color={COLORS.goldInk} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <View style={styles.titleRow}>
              {index !== undefined && <Text style={styles.cardIndex}>{index}</Text>}
              <Text style={styles.cardTitle}>{title}</Text>
            </View>
            {!!meta && <Text style={styles.cardMeta}>{meta}</Text>}
            {!!tag && <Chip label={tag} tone="brown" style={{ marginTop: 4 }} />}
          </View>
          {expandable && <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={COLORS.textMuted} />}
        </View>
        <Text style={styles.cardSummary}>{summary}</Text>
        {open && (
          <View style={styles.cardBody}>
            {!!evidence && (
              <View style={styles.evidence}>
                <ReadingText style={styles.evidenceText}>{evidence}</ReadingText>
              </View>
            )}
            {!!details && <Text style={styles.details}>{details}</Text>}
            {sections?.map((sec, si) => (
              <View key={sec.label + si} style={styles.section}>
                <View style={styles.sectionHead}>
                  <Ionicons name={sec.icon ?? "ellipse"} size={sec.icon ? 14 : 7} color={COLORS.goldInk} />
                  <Text style={styles.sectionLabel}>{sec.label}</Text>
                </View>
                <Text style={styles.details}>{sec.text}</Text>
              </View>
            ))}
            {!!points?.length && (
              <View style={styles.section}>
                {!!pointsTitle && (
                  <View style={styles.sectionHead}>
                    <Ionicons name="list" size={14} color={COLORS.goldInk} />
                    <Text style={styles.sectionLabel}>{pointsTitle}</Text>
                  </View>
                )}
                {points.map((pt, i) => (
                  <View key={i} style={styles.pointRow}>
                    <View style={styles.pointDot} />
                    <Text style={styles.pointText}>{pt}</Text>
                  </View>
                ))}
              </View>
            )}
            {!!shareText && (
              <Pressable accessibilityRole="button"
                style={styles.shareBtn}
                onPress={() => shareCard({ kind: title, text: shareText, source, message: `${shareText}\n\nمن تطبيق «مع النبي ﷺ»` })}
              >
                <Ionicons name="share-social-outline" size={16} color={COLORS.goldDeep} />
                <Text style={styles.shareText}>مشاركة</Text>
              </Pressable>
            )}
          </View>
        )}
        {!!source && (open || !expandable) && (
          <View style={styles.sourceRow}>
            <Ionicons name="shield-checkmark" size={13} color={COLORS.goldDeep} />
            <Text style={styles.sourceText}>{source}</Text>
          </View>
        )}
        {expandable && !open && <Text style={styles.more}>اضغط للمزيد</Text>}
      </Pressable>
    </FadeInView>
  );
};

/* ---------- عنصر خط زمني ---------- */
export const TimelineItem: React.FC<{
  time: string;
  icon: IconName;
  title: string;
  text?: string;
  source?: string;
  last?: boolean;
  highlight?: boolean;
  delay?: number;
  children?: React.ReactNode;
}> = ({ time, icon, title, text, source, last, highlight, delay = 0, children }) => (
  <FadeInView delay={delay} style={styles.tlRow}>
    <View style={styles.tlRail}>
      <View style={[styles.tlDot, highlight && styles.tlDotHi]}>
        <Ionicons name={icon} size={16} color={highlight ? COLORS.surface : COLORS.goldInk} />
      </View>
      {!last && <View style={styles.tlLine} />}
    </View>
    <View style={[styles.tlCard, highlight && styles.tlCardHi]}>
      <View style={styles.tlHead}>
        <Text style={styles.tlTitle}>{title}</Text>
        <Text style={styles.tlTime}>{time}</Text>
      </View>
      {!!text && <Text style={styles.tlText}>{text}</Text>}
      {children}
      {!!source && (
        <View style={styles.sourceRow}>
          <Ionicons name="shield-checkmark" size={12} color={COLORS.goldDeep} />
          <Text style={styles.sourceText}>{source}</Text>
        </View>
      )}
    </View>
  </FadeInView>
);

/* ---------- شريط تبويبات أفقي ---------- */
export function TabsBar<K extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: K; label: string; icon?: IconName; count?: number }[];
  active: K;
  onChange: (k: K) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ transform: [{ scaleX: -1 }], marginTop: 14 }}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
    >
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <Pressable
            key={t.key}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              onChange(t.key);
            }}
            style={[styles.tab, on && styles.tabOn, { transform: [{ scaleX: -1 }] }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t.count !== undefined ? `${t.label}، ${t.count}` : t.label}
          >
            {t.icon ? <Ionicons name={t.icon} size={15} color={on ? COLORS.goldDeep : COLORS.goldInk} /> : null}
            <Text style={[styles.tabText, on && { color: COLORS.goldDeep }]}>{t.label}</Text>
            {t.count !== undefined && (
              <View style={[styles.tabCount, on && { backgroundColor: COLORS.surface }]}>
                <Text style={[styles.tabCountText, on && { color: COLORS.goldDeep }]}>{toArabicNumerals(t.count)}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/* ---------- حقل بحث ---------- */
export const SearchBox: React.FC<{ value: string; onChange: (v: string) => void; placeholder: string }> = ({
  value,
  onChange,
  placeholder,
}) => (
  <View style={styles.search}>
    <Ionicons name="search" size={18} color={COLORS.textMuted} />
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={COLORS.textMuted}
      style={styles.searchInput}
      textAlign="right"
    />
    {value.length > 0 && (
      <Pressable accessibilityRole="button" onPress={() => onChange("")} hitSlop={8}>
        <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
      </Pressable>
    )}
  </View>
);

/* ---------- حالة لا نتائج ---------- */
export const EmptyState: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.empty}>
    <Ionicons name="search-outline" size={30} color={COLORS.textMuted} />
    <Text style={styles.emptyText}>{text}</Text>
  </View>
);

/* ---------- آية/خاتمة ---------- */
export const ClosingVerse: React.FC<{ text: string; source: string }> = ({ text, source }) => (
  <View style={styles.closing}>
    <Text style={styles.closingDecor}>✦</Text>
    <Text style={styles.closingText}>{text}</Text>
    <Text style={styles.closingSource}>{source}</Text>
  </View>
);

/* ---------- نص قابل للطي ---------- */
export const ExpandableText: React.FC<{ text: string; lines?: number; style?: any }> = ({ text, lines = 4, style }) => {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Text style={style} numberOfLines={open ? undefined : lines}>
        {text}
      </Text>
      <Pressable accessibilityRole="button"
        hitSlop={8}
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setOpen((o) => !o);
        }}
      >
        <Text style={styles.readMore}>{open ? "عرض أقل" : "اقرأ المزيد"}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  /* إطار مزدوج رفيع مثل حواشي المصحف: سطح فاتح بدل البني */
  hero: {
    marginHorizontal: 16,
    marginBottom: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    padding: 5,
    ...SHADOW.card,
  },
  heroInner: {
    borderRadius: RADIUS.lg - 5,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.goldTint,
    paddingVertical: 20,
    paddingHorizontal: 18,
    overflow: "hidden",
  },
  heroTop: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" },
  heroStats: { marginTop: 6, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
  heroQuote: {
    fontSize: 19,
    lineHeight: 34,
    color: COLORS.textPrimary,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
  },
  heroSource: { marginTop: 10, fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "center" },
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    ...SHADOW.card,
  },
  cardOpen: { borderColor: COLORS.textOnDarkMuted },
  cardHead: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  cardIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  cardIndex: { fontSize: 13, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
  cardTitle: { fontSize: 16.5, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  cardSummary: { marginTop: 12, fontSize: 14, lineHeight: 24, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  cardBody: { marginTop: 12, gap: 10 },
  evidence: { borderRightWidth: 2, borderRightColor: COLORS.goldLight, paddingRight: 12, paddingVertical: 2 },
  evidenceText: { fontSize: 15.5, lineHeight: 28, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  details: { fontSize: 13.5, lineHeight: 23, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  sourceRow: { flexDirection: "row-reverse", alignItems: "center", gap: 5, marginTop: 10 },
  sourceText: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right", flexShrink: 1 },
  more: { marginTop: 8, fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "left" },
  tlRow: { flexDirection: "row-reverse", paddingHorizontal: 16, gap: 12 },
  tlRail: { alignItems: "center", width: 38 },
  tlDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  tlDotHi: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  tlLine: { flex: 1, width: 2, backgroundColor: COLORS.border, marginVertical: 4 },
  tlCard: {
    flex: 1,
    marginBottom: 14,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  tlCardHi: { backgroundColor: COLORS.goldTint, borderColor: COLORS.successBorder },
  tlTime: { fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  tlHead: { flexDirection: "row-reverse", alignItems: "baseline", justifyContent: "space-between", gap: 8 },
  tlTitle: { flexShrink: 1, fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  tlText: { marginTop: 6, fontSize: 13.5, lineHeight: 23, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  closing: { marginTop: 22, paddingHorizontal: 28, alignItems: "center" },
  closingDecor: { color: COLORS.goldDeep, fontSize: 14, opacity: 0.7 },
  closingText: { marginTop: 8, fontSize: 16, lineHeight: 30, color: COLORS.brandSoft, fontFamily: FONTS.quranBold, textAlign: "center" },
  closingSource: { marginTop: 4, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.semiBold },
  cardAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.successBorder },
  cardAvatarText: { fontSize: 19, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
  cardMeta: { marginTop: 2, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  section: { gap: 6 },
  sectionHead: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  sectionLabel: { fontSize: 13.5, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800" },
  pointRow: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 8 },
  pointDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.gold, marginTop: 9 },
  pointText: { flex: 1, fontSize: 13.5, lineHeight: 23, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  shareBtn: {
    alignSelf: "flex-start",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.goldTint,
  },
  shareText: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  tab: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabOn: { backgroundColor: COLORS.goldTintStrong, borderColor: COLORS.successBorder },
  tabText: { fontSize: 13.5, color: COLORS.brandMid, fontFamily: FONTS.bold, fontWeight: "700" },
  tabCount: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  tabCountText: { fontSize: 11, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
  search: {
    marginHorizontal: 16,
    marginTop: 14,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: COLORS.textPrimary, fontFamily: FONTS.regular, writingDirection: "rtl" },
  empty: { alignItems: "center", gap: 8, paddingVertical: 36 },
  emptyText: { fontSize: 14, color: COLORS.textMuted, fontFamily: FONTS.regular },
  readMore: { marginTop: 6, fontSize: 13, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "left" },
});
