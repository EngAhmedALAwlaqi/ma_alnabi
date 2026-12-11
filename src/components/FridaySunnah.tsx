/**
 * سنن يوم الجمعة: ستارة تنزل من أعلى الشاشة أول ما يفتح المستخدم التطبيق يوم الجمعة،
 * وبطاقة صغيرة في الرئيسية تعيد فتحها وتعرض كم سنة أنجز.
 * الحركة بـ Reanimated على transform وopacity فقط (لا تعيد رسم المحتوى).
 * الحالة تُحفظ على الجهاز لكل جمعة: ما أنجزه، وهل ظهرت الستارة اليوم.
 */
import React, { useCallback, useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { todayKey } from "../store/UserStore";
import { IslamicWatermark } from "./IslamicWatermark";
import { useReducedMotion } from "./ui";
import { FONTS } from "../constants/fonts";
import { COLORS, RADIUS } from "../constants/theme";
import { toArabicNumerals as ar } from "../utils/arabicNumerals";

export interface FridaySunnahItem {
  id: string;
  title: string;
  hint: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export const FRIDAY_SUNNAH: FridaySunnahItem[] = [
  { id: "ghusl", title: "الاغتسال", hint: "«غُسل يوم الجمعة واجبٌ على كل محتلم» متفق عليه", icon: "water-outline" },
  { id: "siwak", title: "السواك والطيب", hint: "السواك، ومسّ ما تيسّر من الطيب، ولبس أحسن الثياب", icon: "sparkles-outline" },
  { id: "early", title: "التبكير إلى الجمعة", hint: "«من راح في الساعة الأولى فكأنما قرّب بدنة» متفق عليه", icon: "walk-outline" },
  { id: "khutbah", title: "الإنصات للخطبة", hint: "«إذا قلت لصاحبك: أنصت، والإمام يخطب، فقد لغوت» متفق عليه", icon: "ear-outline" },
  { id: "kahf", title: "قراءة سورة الكهف", hint: "نورٌ لقارئها ما بين الجمعتين", icon: "book-outline" },
  { id: "salawat", title: "الإكثار من الصلاة على النبي ﷺ", hint: "«أكثروا عليّ من الصلاة يوم الجمعة»", icon: "heart-outline" },
  { id: "dua", title: "تحرّي ساعة الإجابة", hint: "الدعاء في آخر ساعة بعد العصر", icon: "hand-left-outline" },
];

const STORE_KEY = "maa-alnabi:friday:v1";
interface FridayStore {
  date: string;
  done: string[];
  seen: boolean;
}

export const isFridayToday = () => new Date().getDay() === 5;

/** حالة الجمعة الحالية: المنجز، وهل تُفتح الستارة تلقائياً (أول مرة اليوم فقط) */
export function useFridaySunnah() {
  const friday = isFridayToday();
  const [loaded, setLoaded] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  const persist = useCallback((next: FridayStore) => {
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!friday) return;
    AsyncStorage.getItem(STORE_KEY)
      .then((raw) => {
        const today = todayKey();
        const saved: FridayStore | null = raw ? JSON.parse(raw) : null;
        const current = saved && saved.date === today ? saved : { date: today, done: [], seen: false };
        setDone(current.done);
        if (!current.seen) {
          setOpen(true);
          persist({ ...current, seen: true });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [friday, persist]);

  const toggle = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      persist({ date: todayKey(), done: next, seen: true });
      return next;
    });
  };

  return { friday, loaded, done, toggle, open, setOpen };
}

/* ---------- الستارة ---------- */
interface CurtainProps {
  visible: boolean;
  done: string[];
  onToggle: (id: string) => void;
  onClose: () => void;
}

const SCALLOPS = 13;

export const FridayCurtain: React.FC<CurtainProps> = ({ visible, done, onToggle, onClose }) => {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);
  // تبقى النافذة ظاهرة أثناء حركة الصعود بعد الإغلاق
  const [closing, setClosing] = useState(false);

  // نزول الستارة عند الفتح
  useEffect(() => {
    if (!visible) return;
    progress.set(0);
    progress.set(reduceMotion ? 1 : withSpring(1, { damping: 18, stiffness: 120, mass: 0.9 }));
  }, [visible, progress, reduceMotion]);

  // ارتفاعها للأعلى ثم إغلاق النافذة
  const close = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const duration = reduceMotion ? 0 : 380;
    setClosing(true);
    onClose();
    progress.set(withTiming(0, { duration, easing: Easing.in(Easing.cubic) }));
    setTimeout(() => setClosing(false), duration);
  };

  const curtainStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (progress.get() - 1) * height }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() * 0.45 }));

  const count = done.length;
  const total = FRIDAY_SUNNAH.length;

  return (
    <Modal visible={visible || closing} transparent animationType="none" statusBarTranslucent onRequestClose={close}>
      <Reanimated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="إغلاق سنن الجمعة" />
      </Reanimated.View>

      <Reanimated.View style={[styles.curtain, { maxHeight: height * 0.9 }, curtainStyle]}>
        <View style={[styles.curtainBody, { paddingTop: insets.top + 18 }]}>
          <View style={styles.watermark} pointerEvents="none">
            <IslamicWatermark opacity={0.08} size={220} />
          </View>

          <Text style={styles.title}>يوم الجمعة</Text>
          <Text style={styles.subtitle}>خير يوم طلعت عليه الشمس، أحيِ سننه</Text>

          <View style={styles.countRow}>
            <View style={styles.countLine} />
            <Text style={styles.countText}>
              {count === total ? "أتممت سنن الجمعة، تقبّل الله" : `${ar(count)} من ${ar(total)} سنن`}
            </Text>
            <View style={styles.countLine} />
          </View>

          <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false} bounces={false}>
            {FRIDAY_SUNNAH.map((item, i) => {
              const isDone = done.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => onToggle(item.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isDone }}
                  accessibilityLabel={`${item.title}. ${item.hint}`}
                  style={({ pressed }) => [styles.row, i > 0 && styles.rowBorder, pressed && styles.pressed]}
                >
                  <View style={[styles.rowIcon, isDone && styles.rowIconDone]}>
                    <Ionicons name={item.icon} size={18} color={isDone ? COLORS.surface : COLORS.goldDeep} />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={[styles.rowTitle, isDone && styles.rowTitleDone]}>{item.title}</Text>
                    <Text style={styles.rowHint}>{item.hint}</Text>
                  </View>
                  <View style={[styles.check, isDone && styles.checkDone]}>
                    {isDone ? <Ionicons name="checkmark" size={14} color={COLORS.onBrand} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable onPress={close} style={({ pressed }) => [styles.startBtn, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.startText}>ابدأ يومك</Text>
            <Ionicons name="chevron-up" size={16} color={COLORS.onBrand} />
          </Pressable>
        </View>

        {/* حافة الستارة: أهداب ذهبية */}
        <View style={styles.fringe} pointerEvents="none">
          {Array.from({ length: SCALLOPS }, (_, i) => (
            <View key={i} style={styles.scallop} />
          ))}
        </View>
      </Reanimated.View>
    </Modal>
  );
};

/* ---------- بطاقة الرئيسية ---------- */
export const FridayCard: React.FC<{ done: number; onOpen: () => void }> = ({ done, onOpen }) => {
  const total = FRIDAY_SUNNAH.length;
  const complete = done >= total;
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onOpen();
      }}
      accessibilityRole="button"
      accessibilityLabel={`سنن الجمعة، ${done} من ${total}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.cardIcon}>
        <Ionicons name={complete ? "checkmark" : "moon-outline"} size={18} color={complete ? COLORS.surface : COLORS.goldDeep} />
      </View>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>سنن يوم الجمعة</Text>
        <Text style={styles.cardSub}>{complete ? "أتممتها كلها، تقبّل الله" : `${ar(done)} من ${ar(total)}، اضغط لعرضها`}</Text>
      </View>
      <View style={styles.cardDots}>
        {FRIDAY_SUNNAH.map((s, i) => (
          <View key={s.id} style={[styles.cardDot, i < done && styles.cardDotOn]} />
        ))}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  backdrop: { backgroundColor: COLORS.brandFillDeep },
  curtain: { position: "absolute", top: 0, left: 0, right: 0 },
  curtainBody: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.gold,
    overflow: "hidden",
    flexShrink: 1,
  },
  watermark: { position: "absolute", top: -40, left: -60 },
  title: { fontSize: 34, lineHeight: 58, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "center" },
  subtitle: { fontSize: 13.5, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "center" },
  countRow: { marginTop: 16, marginBottom: 6, flexDirection: "row", alignItems: "center", gap: 10 },
  countLine: { flex: 1, height: 1, backgroundColor: COLORS.goldTintStrong },
  countText: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  list: { flexGrow: 0, flexShrink: 1 },
  listContent: { paddingVertical: 4 },
  row: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingVertical: 11 },
  rowBorder: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  pressed: { opacity: 0.75 },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.goldTintStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  rowIconDone: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  rowText: { flex: 1, alignItems: "flex-end" },
  rowTitle: { fontSize: 15, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  rowTitleDone: { color: COLORS.goldDeep },
  rowHint: { marginTop: 2, fontSize: 12, lineHeight: 18, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  checkDone: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  startBtn: {
    marginTop: 14,
    alignSelf: "center",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.brandFill,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 26,
    minHeight: 46,
  },
  startText: { fontSize: 15, color: COLORS.onBrand, fontFamily: FONTS.bold, fontWeight: "700" },
  fringe: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 4, marginTop: -1 },
  scallop: { width: 22, height: 11, borderBottomLeftRadius: 11, borderBottomRightRadius: 11, backgroundColor: COLORS.gold },

  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.goldTintStrong,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  cardIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  cardText: { flex: 1, alignItems: "flex-end" },
  cardTitle: { fontSize: 15, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  cardSub: { marginTop: 1, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  cardDots: { flexDirection: "row-reverse", gap: 4 },
  cardDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.goldTintStrong },
  cardDotOn: { backgroundColor: COLORS.gold },
});
