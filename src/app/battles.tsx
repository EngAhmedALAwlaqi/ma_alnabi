/**
 * الغزوات: ثماني غزوات من بدر إلى تبوك.
 *
 * - مسار الغزوات: دوائر متصلة بخط، في كل دائرة سنة الغزوة، وتحتها اسمها.
 * - بطاقة الغزوة: الاسم، وموضعها بين الغزوات، والتاريخ والمكان، وأرقامها بالأرقام.
 * - المشاهد: متصلة بخط واحد، وكل مشهد يُفتح في مكانه.
 *   نص كل مشهد من «الرحيق المختوم» حرفياً، وتحته الدليل: آية أو حديث من صحيح البخاري.
 * - في آخر الصفحة: الغزوة التالية.
 */
import React, { useEffect, useRef, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { FadeInView, PressableScale, ScreenHeader } from "../components/ui";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals as ar } from "../utils/arabicNumerals";
import { BATTLES_DATA, type BattleEvidence, type BattleItem, type BattleScene } from "../data/battlesData";
import { ReadingText } from "../utils/readingScale";

if (Platform.OS === "android") UIManager.setLayoutAnimationEnabledExperimental?.(true);

type IconName = keyof typeof Ionicons.glyphMap;

const TOTAL = BATTLES_DATA.length;
const STEP_W = 76;
const DATE_LABELS = ["التاريخ", "الخروج"];

const tap = () => Haptics.selectionAsync().catch(() => {});
const animate = () => LayoutAnimation.configureNext(LayoutAnimation.create(240, "easeInEaseOut", "opacity"));

/**
 * أرقام الغزوات بالأرقام بدل الكلمات (للعرض فقط؛ النص الأصلي من «الرحيق المختوم» يبقى في البيانات
 * ويُقرأ لقارئ الشاشة). «نحو» و«أكثر من» تحفظ دقة الأصل.
 */
const NUMERIC: Record<string, { pre?: string; n: string }> = {
  "ثلاثمائة وبضعة عشر": { pre: "أكثر من", n: "٣١٠" },
  "نحو ألف وثلاثمائة": { pre: "نحو", n: "١٬٣٠٠" },
  "أربعة عشر": { n: "١٤" },
  "خمسون": { n: "٥٠" },
  "سبعون": { n: "٧٠" },
  "عشرة آلاف": { n: "١٠٬٠٠٠" },
  "ألف وأربعمائة": { n: "١٬٤٠٠" },
  "ستة عشر": { n: "١٦" },
  "ثلاثة آلاف": { n: "٣٬٠٠٠" },
  "مائتا ألف": { n: "٢٠٠٬٠٠٠" },
  "اثنا عشر ألفا": { n: "١٢٬٠٠٠" },
  "ثلاثون ألفا": { n: "٣٠٬٠٠٠" },
};

/** اسم قصير تحت الدائرة */
const shortName = (name: string) => name.replace(/\s*\(.*\)\s*/, "").replace(" الكبرى", "");

/* ======================= مسار الغزوات ======================= */
const BattlePath: React.FC<{ selected: BattleItem; onSelect: (b: BattleItem) => void }> = ({ selected, onSelect }) => {
  const { width } = useWindowDimensions();
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const index = BATTLES_DATA.findIndex((b) => b.id === selected.id);

  // نُبقي الدائرة المختارة في منتصف الشاشة
  useEffect(() => {
    const x = index * STEP_W - (width - STEP_W) / 2 + 12;
    ref.current?.scrollTo({ x: Math.max(0, x), animated: true });
  }, [index, width]);

  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.path}
      contentContainerStyle={styles.pathContent}
      accessibilityRole="tablist"
    >
      {BATTLES_DATA.map((b, i) => {
        const on = i === index;
        const done = i < index;
        return (
          <Pressable
            key={b.id}
            onPress={() => onSelect(b)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`غزوة ${b.name}، ${b.when}`}
            style={styles.step}
          >
            {/* الرابط بين الدائرتين */}
            <View style={styles.linkRow}>
              <View style={[styles.link, i === 0 && styles.linkHidden, (done || on) && styles.linkOn]} />
              <View style={[styles.link, i === TOTAL - 1 && styles.linkHidden, done && styles.linkOn]} />
            </View>
            <View style={[styles.circle, done && styles.circleDone, on && styles.circleOn]}>
              <Text style={[styles.circleYear, done && styles.circleYearDone, on && styles.circleYearOn]} allowFontScaling={false}>
                {ar(b.year)}
              </Text>
              <Text style={[styles.circleH, done && styles.circleYearDone, on && styles.circleYearOn]} allowFontScaling={false}>
                هـ
              </Text>
            </View>
            <Text style={[styles.stepName, on && styles.stepNameOn]} numberOfLines={1}>
              {shortName(b.name)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

/* ======================= بطاقة الغزوة ======================= */
const InfoRow: React.FC<{ icon: IconName; text: string }> = ({ icon, text }) => (
  <View style={styles.infoRow}>
    <View style={styles.infoIcon}>
      <Ionicons name={icon} size={14} color={COLORS.goldInk} />
    </View>
    <Text style={styles.infoText}>{text}</Text>
  </View>
);

const Hero: React.FC<{ b: BattleItem; index: number }> = ({ b, index }) => {
  const dateFact = b.facts.find((f) => DATE_LABELS.includes(f.label));
  const stats = b.facts.filter((f) => !DATE_LABELS.includes(f.label));
  return (
    <FadeInView key={b.id} distance={10} duration={350} style={styles.hero}>
      <View style={styles.heroTop}>
        <Text style={styles.heroCount}>
          الغزوة {ar(index + 1)} من {ar(TOTAL)}
        </Text>
        <View style={styles.progress}>
          {BATTLES_DATA.map((x, i) => (
            <View key={x.id} style={[styles.progressSeg, i <= index && styles.progressSegOn]} />
          ))}
        </View>
      </View>

      <Text style={styles.heroKicker}>غزوة</Text>
      <Text style={styles.heroName}>{b.name}</Text>

      <View style={styles.infoBlock}>
        <InfoRow icon="calendar-outline" text={dateFact ? `${dateFact.label === "الخروج" ? "الخروج: " : ""}${dateFact.value}` : b.when} />
        <InfoRow icon="location-outline" text={b.place} />
      </View>

      {stats.length > 0 && (
        <View style={styles.stats}>
          {stats.map((f) => {
            const num = NUMERIC[f.value];
            return (
              <View key={f.label} style={styles.stat} accessible accessibilityLabel={`${f.label}: ${f.value}`}>
                {num?.pre ? <Text style={styles.statPre}>{num.pre}</Text> : <Text style={styles.statPre}> </Text>}
                <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                  {num?.n ?? f.value}
                </Text>
                <Text style={styles.statLabel}>{f.label}</Text>
              </View>
            );
          })}
        </View>
      )}
    </FadeInView>
  );
};

/* ======================= الدليل ======================= */
const Evidence: React.FC<{ e: BattleEvidence }> = ({ e }) =>
  e.kind === "quran" ? (
    <View style={styles.quran}>
      <View style={styles.evTag}>
        <Ionicons name="book" size={12} color={COLORS.sageInk} />
        <Text style={[styles.evTagText, { color: COLORS.sageInk }]}>من القرآن</Text>
      </View>
      <ReadingText style={styles.quranText}>{e.text}</ReadingText>
      <Text style={styles.quranRef}>{e.ref}</Text>
    </View>
  ) : (
    <View style={styles.hadith}>
      <View style={styles.evTag}>
        <Ionicons name="chatbubble-ellipses" size={12} color={COLORS.goldInk} />
        <Text style={styles.evTagText}>من السنة</Text>
      </View>
      <ReadingText style={styles.hadithText}>{e.text}</ReadingText>
      <Text style={styles.hadithRef}>{e.ref}</Text>
    </View>
  );

/* ======================= المشاهد ======================= */
const evidenceTags = (s: BattleScene) => {
  const q = s.evidence.filter((e) => e.kind === "quran").length;
  const h = s.evidence.length - q;
  return [q > 0 && "آية", h > 0 && "حديث"].filter(Boolean) as string[];
};

const Scene: React.FC<{ s: BattleScene; n: number; first: boolean; last: boolean; open: boolean; onToggle: () => void }> = ({
  s,
  n,
  first,
  last,
  open,
  onToggle,
}) => (
  <View style={styles.scene}>
    {/* الخط الذي يربط المشاهد */}
    <View style={styles.sceneRail}>
      <View style={[styles.railTop, first && styles.linkHidden]} />
      <View style={[styles.sceneNum, open && styles.sceneNumOn]}>
        <Text style={[styles.sceneNumText, open && styles.sceneNumTextOn]}>{ar(n)}</Text>
      </View>
      <View style={[styles.railBottom, last && styles.linkHidden]} />
    </View>

    <View style={[styles.sceneCol, last && { paddingBottom: 0 }]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`المشهد ${ar(n)}: ${s.heading}`}
        style={[styles.sceneCard, open && styles.sceneCardOn]}
      >
        <View style={styles.sceneHead}>
          <Text style={styles.sceneTitle}>{s.heading}</Text>
          {!open &&
            evidenceTags(s).map((t) => (
              <View key={t} style={[styles.tag, t === "آية" && styles.tagQuran]}>
                <Text style={[styles.tagText, t === "آية" && styles.tagTextQuran]}>{t}</Text>
              </View>
            ))}
          <Ionicons name={open ? "chevron-up" : "chevron-down"} size={17} color={open ? COLORS.goldInk : COLORS.textMuted} />
        </View>
        <ReadingText style={[styles.sceneText, !open && styles.scenePreview]} numberOfLines={open ? undefined : 2}>
          {s.text}
        </ReadingText>
        {open && s.evidence.map((e) => <Evidence key={e.ref + e.text.slice(0, 12)} e={e} />)}
      </Pressable>
    </View>
  </View>
);

const Scenes: React.FC<{ b: BattleItem }> = ({ b }) => {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const allOpen = open.size === b.scenes.length;
  const toggle = (i: number) => {
    animate();
    tap();
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };
  const toggleAll = () => {
    animate();
    setOpen(allOpen ? new Set() : new Set(b.scenes.map((_, i) => i)));
  };
  return (
    <FadeInView distance={8} duration={300}>
      <View style={styles.sectionHead}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>المشاهد</Text>
          <Text style={styles.sectionSub}>{ar(b.scenes.length)} مشاهد، اضغط على المشهد لقراءته</Text>
        </View>
        <Pressable onPress={toggleAll} hitSlop={8} accessibilityRole="button" style={styles.allBtn}>
          <Text style={styles.allBtnText}>{allOpen ? "طيّ الكل" : "افتح الكل"}</Text>
        </Pressable>
      </View>
      <View style={styles.sceneList}>
        {b.scenes.map((s, i) => (
          <Scene
            key={s.heading + i}
            s={s}
            n={i + 1}
            first={i === 0}
            last={i === b.scenes.length - 1}
            open={open.has(i)}
            onToggle={() => toggle(i)}
          />
        ))}
      </View>
    </FadeInView>
  );
};

/* ======================= الشاشة ======================= */
export default function BattlesScreen() {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [selected, setSelected] = useState<BattleItem>(BATTLES_DATA[0]);
  const index = BATTLES_DATA.findIndex((b) => b.id === selected.id);
  const next = BATTLES_DATA[index + 1];

  const select = (b: BattleItem, toTop = false) => {
    if (b.id === selected.id) return;
    tap();
    setSelected(b);
    if (toTop) scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="الغزوات"
          subtitle="ثماني غزوات من بدر إلى تبوك"
          onBack={() => (router.canGoBack() ? router.back() : router.replace("/knowledge"))}
        />

        <BattlePath selected={selected} onSelect={(b) => select(b)} />

        <Hero b={selected} index={index} />

        <Scenes key={selected.id} b={selected} />

        <View style={styles.sourceRow}>
          <Ionicons name="library-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.sourceText}>نص المشاهد من {selected.source}</Text>
        </View>

        {next ? (
          <PressableScale
            onPress={() => select(next, true)}
            accessibilityLabel={`الغزوة التالية: ${next.name}`}
            style={styles.nextCard}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.nextLabel}>الغزوة التالية، {next.when}</Text>
              <Text style={styles.nextName}>{next.name}</Text>
            </View>
            <View style={styles.nextArrow}>
              <Ionicons name="arrow-back" size={18} color={COLORS.onGold} />
            </View>
          </PressableScale>
        ) : (
          <View style={styles.endCard}>
            <Ionicons name="ribbon-outline" size={22} color={COLORS.goldInk} />
            <Text style={styles.endTitle}>أتممت الغزوات</Text>
            <Text style={styles.endText}>«وكانت هذه الغزوة آخر غزواته ﷺ.»</Text>
            <Text style={styles.endRef}>الرحيق المختوم، غزوة تبوك</Text>
            <Pressable onPress={() => select(BATTLES_DATA[0], true)} hitSlop={8} accessibilityRole="button">
              <Text style={styles.endLink}>ابدأ من بدر مرة أخرى</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const CIRCLE = 50;
const CIRCLE_ON = 60;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },

  /* مسار الغزوات (مقلوب أفقياً ليبدأ من اليمين) */
  path: { transform: [{ scaleX: -1 }], marginTop: 4 },
  pathContent: { paddingHorizontal: 12, paddingTop: 4, paddingBottom: 6 },
  step: { transform: [{ scaleX: -1 }], width: STEP_W, alignItems: "center", height: CIRCLE_ON + 34 },
  linkRow: { position: "absolute", top: CIRCLE_ON / 2 - 1.5, left: 0, right: 0, height: 3, flexDirection: "row-reverse" },
  link: { flex: 1, height: 3, backgroundColor: COLORS.border },
  linkOn: { backgroundColor: COLORS.gold },
  linkHidden: { opacity: 0 },
  circle: {
    marginTop: (CIRCLE_ON - CIRCLE) / 2,
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  circleDone: { borderColor: COLORS.gold, backgroundColor: COLORS.goldTint },
  circleOn: {
    marginTop: 0,
    width: CIRCLE_ON,
    height: CIRCLE_ON,
    borderRadius: CIRCLE_ON / 2,
    backgroundColor: COLORS.gold,
    borderWidth: 4,
    borderColor: COLORS.goldTintStrong,
    ...SHADOW.strong,
    shadowColor: COLORS.gold,
    shadowOpacity: 0.35,
  },
  circleYear: { fontSize: 19, lineHeight: 22, color: COLORS.textMid, fontFamily: FONTS.bold, fontWeight: "800" },
  circleYearDone: { color: COLORS.goldDeep },
  circleYearOn: { color: COLORS.onGold, fontSize: 22, lineHeight: 25 },
  circleH: { fontSize: 10, lineHeight: 12, color: COLORS.textMuted, fontFamily: FONTS.semiBold },
  stepName: {
    marginTop: 6,
    position: "absolute",
    top: CIRCLE_ON + 2,
    fontSize: 12,
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    textAlign: "center",
  },
  stepNameOn: { color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800" },

  /* بطاقة الغزوة */
  hero: {
    marginHorizontal: 16,
    marginTop: 10,
    padding: 20,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    ...SHADOW.card,
  },
  heroTop: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  heroCount: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  progress: { flex: 1, flexDirection: "row-reverse", gap: 4 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: COLORS.beige },
  progressSegOn: { backgroundColor: COLORS.gold },
  heroKicker: { marginTop: 18, fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.quranBold, textAlign: "right" },
  heroName: { fontSize: 34, lineHeight: 56, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "right" },
  infoBlock: { marginTop: 6, gap: 8 },
  infoRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  infoIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  infoText: { flex: 1, fontSize: 14, color: COLORS.textMid, fontFamily: FONTS.semiBold, textAlign: "right" },
  stats: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8, marginTop: 18 },
  stat: {
    flexGrow: 1,
    flexBasis: "30%",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    alignItems: "center",
  },
  statPre: { fontSize: 11, lineHeight: 15, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "center" },
  statValue: { fontSize: 22, lineHeight: 30, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "center" },
  statLabel: { fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },

  /* عناوين الأقسام */
  sectionHead: { flexDirection: "row-reverse", alignItems: "flex-end", marginHorizontal: 20, marginTop: 26, marginBottom: 12, gap: 12 },
  sectionTitle: { fontSize: 22, lineHeight: 36, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "right" },
  sectionSub: { fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  allBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.pill, backgroundColor: COLORS.goldTint, borderWidth: 1, borderColor: COLORS.borderSoft },
  allBtnText: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },

  /* المشاهد */
  sceneList: { marginHorizontal: 16 },
  scene: { flexDirection: "row-reverse", gap: 10 },
  sceneRail: { width: 34, alignItems: "center" },
  railTop: { width: 2, height: 14, backgroundColor: COLORS.successBorder },
  railBottom: { flex: 1, width: 2, backgroundColor: COLORS.successBorder },
  sceneNum: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.successBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  sceneNumOn: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  sceneNumText: { fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
  sceneNumTextOn: { color: COLORS.onGold },
  sceneCol: { flex: 1, paddingBottom: 12 },
  sceneCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    padding: 15,
    gap: 10,
  },
  sceneCardOn: { borderColor: COLORS.successBorder, ...SHADOW.card },
  sceneHead: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  sceneTitle: { flex: 1, fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  sceneText: { fontSize: 15.5, lineHeight: 30, color: COLORS.textPrimary, fontFamily: FONTS.regular, textAlign: "right" },
  scenePreview: { fontSize: 13.5, lineHeight: 23, color: COLORS.textMuted },
  tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.pill, backgroundColor: COLORS.goldTint },
  tagQuran: { backgroundColor: COLORS.sageTint },
  tagText: { fontSize: 11, color: COLORS.goldInk, fontFamily: FONTS.bold, fontWeight: "700" },
  tagTextQuran: { color: COLORS.sageInk },

  sourceRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6, marginHorizontal: 20, marginTop: 14 },
  sourceText: { flex: 1, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },

  /* الغزوة التالية */
  nextCard: {
    marginHorizontal: 16,
    marginTop: 22,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  nextArrow: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.gold, alignItems: "center", justifyContent: "center" },
  nextLabel: { fontSize: 12, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  nextName: { fontSize: 21, lineHeight: 36, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "right" },
  endCard: {
    marginHorizontal: 16,
    marginTop: 22,
    alignItems: "center",
    gap: 6,
    padding: 22,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  endTitle: { fontSize: 19, lineHeight: 32, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700" },
  endText: { fontSize: 13.5, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "center" },
  endRef: { fontSize: 11.5, color: COLORS.goldInk, fontFamily: FONTS.semiBold, textAlign: "center" },
  endLink: { marginTop: 6, fontSize: 13, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },

  /* الدليل */
  evTag: { flexDirection: "row-reverse", alignItems: "center", gap: 4, marginBottom: 6 },
  evTagText: { fontSize: 11.5, color: COLORS.goldInk, fontFamily: FONTS.bold, fontWeight: "700" },
  quran: { padding: 14, borderRadius: RADIUS.md, backgroundColor: COLORS.sageTint, borderWidth: 1, borderColor: COLORS.sageBorder },
  quranText: { fontSize: 19, lineHeight: 38, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  quranRef: { marginTop: 6, fontSize: 11.5, color: COLORS.sageInk, fontFamily: FONTS.semiBold, textAlign: "right" },
  hadith: { padding: 14, borderRadius: RADIUS.md, backgroundColor: COLORS.goldTint, borderRightWidth: 3, borderRightColor: COLORS.gold },
  hadithText: { fontSize: 16, lineHeight: 31, color: COLORS.textPrimary, fontFamily: FONTS.quranRegular, textAlign: "right" },
  hadithRef: { marginTop: 6, fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
});
