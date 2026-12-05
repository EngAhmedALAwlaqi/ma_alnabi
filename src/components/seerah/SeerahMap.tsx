/**
 * خريطة درب السيرة على ورق قديم: تبدأ من الأسفل (المولد) وتصعد إلى الأعلى (الوفاة).
 * لكل محطة نقطة كبيرة بأيقونتها (نبذة عن المحطة وما فيها)، وبعدها نقاط صغيرة لمراحل الأسئلة:
 * اختيارات، ثم صح أو خطأ، ثم تحدّي (للمحطات اللي انكتب محتواها).
 * يظهر المنجز والحالي و٣ نقاط مقفلة بعده، وما بعدها تغطيه السحب وتنكشف كلما تقدّم.
 * شريط علوي ثابت: القلوب، والتقدم، والنقاط واللقب، وزر الشارات. أيقونات أماكن فقط (بلا أشخاص).
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ScrollViewInstance } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Reanimated, {
  cancelAnimation,
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { PressableScale, useReducedMotion } from "../ui";
import { Ambient } from "./Ambient";
import { SEERAH_STATIONS } from "../../data/seerahPath";
import {
  getLevelInfo,
  SEERAH_HEARTS,
  useUserActions,
  useUserSelector,
} from "../../store/UserStore";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals as ar } from "../../utils/arabicNumerals";
import {
  completedStationKeys,
  currentNodeIndex,
  earnedBadges,
  PARCHMENT as P,
  SEERAH_BADGES,
  SEERAH_NODES,
  isQuizNode,
  nodeMeta,
  QuizNode,
  SeerahNode,
  STAGES,
  StageNo,
  stagesOf,
} from "./parchment";

/** النقطة الكبيرة (أول مرحلة في المحطة) والصغيرة (المرحلتان الباقيتان) */
const NODE = 62;
const SMALL = 44;
/** المسافة قبل نقطة محطة جديدة، وبين مراحل المحطة الواحدة */
const STEP_STATION = 124;
const STEP_STAGE = 82;
const TOP_PAD = 150;
const BOTTOM_PAD = 140;
const ERA_GAP = 80;
/** كم نقطة مقفلة تظهر قبل السحب */
const FOG_AHEAD = 3;
const CLOUD = "#fbf6ea";
/** كم يظهر من السحب فوق حدّها قبل نهاية التمرير */
const FOG_PEEK = 240;
/** مسافة إضافية يقدر يطلعها داخل السحب، وإذا ترك الشاشة ترجّعه الخريطة لحدّها */
const FOG_STRETCH = 220;
/** لافتتا العهدين: تحت محطة المولد (مكة) وتحت محطة المدينة */
const ERAS: Record<string, string> = {
  mawlid: "مكة المكرمة · العهد المكي",
  madina: "المدينة المنورة · العهد المدني",
};
const eraOf = (nd: SeerahNode) => (nd.stage === 0 ? ERAS[nd.station.key] : undefined);

/** آخر حدّ للسحب رآه المستخدم (لتحريك انكشاف المحطة الجديدة عند الرجوع للخريطة) */
let lastRevealed = -1;

export const Hearts: React.FC<{ count: number; size?: number }> = ({
  count,
  size = 18,
}) => (
  <View
    style={styles.hearts}
    accessibilityLabel={`القلوب ${ar(count)} من ${ar(SEERAH_HEARTS)}`}
  >
    {Array.from({ length: SEERAH_HEARTS }, (_, i) => (
      <Ionicons
        key={i}
        name={i < count ? "heart" : "heart-outline"}
        size={size}
        color={i < count ? "#c25953" : P.lockedInk}
      />
    ))}
  </View>
);

function usePulse() {
  const v = useSharedValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    v.set(
      withRepeat(
        withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(v);
  }, [v, reduce]);
  return useAnimatedStyle(() => ({
    opacity: 0.6 * (1 - v.get()),
    transform: [{ scale: 1 + v.get() * 0.7 }],
  }));
}

const PulseRing: React.FC<{ size: number }> = ({ size }) => {
  const style = usePulse();
  return (
    <Reanimated.View
      pointerEvents="none"
      style={[styles.pulse, { width: size, height: size, borderRadius: size / 2 }, style]}
    />
  );
};

/** الوقت الباقي حتى منتصف الليل (تجدد القلوب)، يتحدّث كل دقيقة */
function useTimeToMidnight() {
  const calc = () => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const mins = Math.max(
      0,
      Math.round((end.getTime() - now.getTime()) / 60000),
    );
    return { h: Math.floor(mins / 60), m: mins % 60 };
  };
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    const t = setInterval(() => setLeft(calc()), 60000);
    return () => clearInterval(t);
  }, []);
  return left;
}

/* ---------- السحب ---------- */
/** حافة سحابية متموجة بعرض الشاشة، مرسومة من دوائر متداخلة */
const CloudEdge: React.FC<{ width: number }> = ({ width }) => {
  const puffs = useMemo(() => {
    const out: { cx: number; cy: number; r: number }[] = [];
    let x = -20;
    let k = 0;
    while (x < width + 40) {
      const r = 34 + ((k * 37) % 26);
      out.push({ cx: x, cy: 46 + ((k * 23) % 18), r });
      x += r * 1.15;
      k++;
    }
    return out;
  }, [width]);
  return (
    <Svg
      width={width}
      height={110}
      style={styles.cloudEdge}
      pointerEvents="none"
    >
      {/* صف خلفي أفتح لنعومة الحافة */}
      <G opacity={0.55}>
        {puffs.map((p, i) => (
          <Circle
            key={`b${i}`}
            cx={p.cx + 18}
            cy={p.cy + 22}
            r={p.r * 0.8}
            fill={CLOUD}
          />
        ))}
      </G>
      {puffs.map((p, i) => (
        <Circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={CLOUD} />
      ))}
      {/* خطوط ظل خفيفة أسفل كل نفخة */}
      {puffs.map((p, i) => (
        <Path
          key={`s${i}`}
          d={`M ${p.cx - p.r * 0.6} ${p.cy + p.r * 0.55} Q ${p.cx} ${p.cy + p.r * 0.85} ${p.cx + p.r * 0.6} ${p.cy + p.r * 0.55}`}
          stroke={P.edge}
          strokeWidth={1.2}
          fill="none"
          opacity={0.45}
        />
      ))}
    </Svg>
  );
};

/** طبقة السحب فوق المحطات المخفية؛ ارتفاعها يتحرك عند انكشاف محطة جديدة */
const Fog: React.FC<{ width: number; from: number; to: number }> = ({
  width,
  from,
  to,
}) => {
  const h = useSharedValue(from);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || from === to) {
      h.set(to);
      return;
    }
    h.set(from);
    h.set(
      withTiming(to, { duration: 1400, easing: Easing.inOut(Easing.cubic) }),
    );
  }, [from, to, h, reduce]);
  const style = useAnimatedStyle(() => ({ height: h.get() }));
  return (
    <Reanimated.View style={[styles.fog, style]} pointerEvents="none">
      <Svg width={width} height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="fogGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#f3ead6" stopOpacity="1" />
            <Stop offset="1" stopColor={CLOUD} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height="100%" fill="url(#fogGrad)" />
      </Svg>
      {/* نفخات سحاب داخلية للملمس */}
      {[0.18, 0.42, 0.66].map((t, i) => (
        <View
          key={i}
          style={[
            styles.innerPuff,
            { left: (i % 2 ? 0.55 : 0.1) * width, bottom: 120 + i * 140 },
          ]}
        >
          <Ionicons name="cloud" size={64 + i * 10} color="#efe4cc" />
        </View>
      ))}
      <View style={styles.fogLabel}>
        <Ionicons name="cloud-outline" size={18} color={P.inkMuted} />
        <Text style={styles.fogText}>تنكشف المحطات كلما تقدّمت</Text>
      </View>
      <CloudEdge width={width} />
    </Reanimated.View>
  );
};

interface Pos {
  x: number;
  y: number;
}

export const SeerahMap: React.FC<{ onOpen: (n: QuizNode) => void }> = ({
  onOpen,
}) => {
  const nodes = useUserSelector((s) => s.seerah.nodes);
  const perfect = useUserSelector((s) => s.seerah.perfect);
  const hearts = useUserSelector((s) => s.seerah.hearts);
  const { refillSeerahHearts, completeSeerahIntro } = useUserActions();
  const points = useUserSelector((s) => s.points);
  const [width, setWidth] = useState(0);
  const [viewH, setViewH] = useState(0);
  const [selected, setSelected] = useState<QuizNode | null>(null);
  /** فقاعة نبذة المحطة: رقم النقطة الكبيرة المضغوطة */
  const [tip, setTip] = useState<number | null>(null);
  const [badgesOpen, setBadgesOpen] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { rank } = getLevelInfo(points);
  const refill = useTimeToMidnight();
  const n = SEERAH_NODES.length;
  const badgeCount = earnedBadges(nodes, perfect).length;
  const doneStations = completedStationKeys(nodes);
  const curNode = currentNodeIndex(nodes);
  const curIdx = curNode < 0 ? n - 1 : curNode;
  const currentStation = curNode < 0 ? null : SEERAH_NODES[curNode].station;

  // أول نقطة في الأسفل والأخيرة في الأعلى
  const { positions, mapHeight } = useMemo(() => {
    if (!width) return { positions: [] as Pos[], mapHeight: 0 };
    const gaps = SEERAH_NODES.map((nd, i) =>
      i === 0
        ? 0
        : (nd.stage === 0 ? STEP_STATION : STEP_STAGE) + (eraOf(nd) ? ERA_GAP : 0),
    );
    const total = gaps.reduce((a, g) => a + g, 0);
    const height = TOP_PAD + BOTTOM_PAD + total;
    let y = height - BOTTOM_PAD;
    const pos = SEERAH_NODES.map((_, i) => {
      y -= gaps[i];
      return { x: width / 2 + Math.sin(i * 0.62 + 0.4) * width * 0.27, y };
    });
    return { positions: pos, mapHeight: height };
  }, [width]);

  const lastVisible = Math.min(n - 1, curIdx + FOG_AHEAD);
  const fogged = lastVisible < n - 1;

  // حد السحب: ٧٠٪ من المسافة بين آخر نقطة ظاهرة والتي بعدها
  const fogEdgeFor = (idx: number) =>
    idx < n - 1 && positions.length
      ? positions[idx].y - (positions[idx].y - positions[idx + 1].y) * 0.7
      : 0;
  const fogTo = fogged ? fogEdgeFor(lastVisible) : 0;
  // نقص الخريطة من فوق: يقدر يطلع داخل السحب شوي (FOG_STRETCH)، وحدّ الراحة يظهر منه FOG_PEEK فقط
  const restTop = fogged ? Math.max(0, fogTo - FOG_PEEK) : 0;
  const cropTop = fogged ? Math.max(0, restTop - FOG_STRETCH) : 0;
  /** أعلى نقطة يرتاح عندها التمرير؛ فوقها ترجّعه الخريطة غصب */
  const restY = restTop - cropTop;
  const [fogFrom] = useState(() =>
    lastRevealed >= 0 && lastRevealed < lastVisible
      ? lastRevealed
      : lastVisible,
  );
  useEffect(() => {
    lastRevealed = lastVisible;
  }, [lastVisible]);

  const curve = (upto: number) => {
    if (positions.length < 2 || upto < 1) return "";
    let d = `M ${positions[0].x} ${positions[0].y}`;
    for (let i = 1; i <= upto; i++) {
      const a = positions[i - 1];
      const b = positions[i];
      const my = (a.y + b.y) / 2;
      d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
    }
    return d;
  };
  // الطريق يمتد تحت السحاب لنقطة واحدة بعد آخر ظاهرة
  const routeD = useMemo(() => curve(Math.min(n - 1, lastVisible + 1)), [positions, lastVisible]); // eslint-disable-line react-hooks/exhaustive-deps
  const doneD = useMemo(() => curve(curIdx), [positions, curIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // يفتح على المحطة الحالية (من الأسفل)
  useEffect(() => {
    if (!positions.length || !viewH) return;
    const y = Math.max(restY, positions[curIdx].y - cropTop - viewH * 0.6);
    const t = setTimeout(
      () => scrollRef.current?.scrollTo({ y, animated: false }),
      30,
    );
    return () => clearTimeout(t);
  }, [positions, viewH, curIdx, cropTop, restY]);

  // إذا طلع فوق حدّ السحب وترك الشاشة، ترجع الخريطة تنزّله بنعومة
  const haptics = useUserSelector((s) => s.settings.haptics);
  const scrollY = useRef(0);
  /** الويب: يرجّع بعد ما يوقف التمرير */
  const snapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** الجوال: بعد ترك الإصبع ننتظر شوي نشوف إذا فيه اندفاع (momentum) قبل ما نرجّع */
  const endTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const releaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /**
   * الرجعة شغالة الحين. بدونه كانت كل رجعة تقطع الحركة اللي قبلها، والجوال يعتبر القطع
   * «نهاية حركة» والشاشة بعدها فوق الحد، فيرجّع مرة ثانية ويهتز… وتدخل في دوامة ما توقف.
   */
  const snapping = useRef(false);
  /** اهتزازة وحدة بس لكل لمسة */
  const buzzed = useRef(false);
  const clearTimer = (t: React.RefObject<ReturnType<typeof setTimeout> | null>) => {
    if (t.current) clearTimeout(t.current);
    t.current = null;
  };
  const snapBack = () => {
    if (snapping.current || scrollY.current >= restY - 2) return;
    snapping.current = true;
    scrollRef.current?.scrollTo({ y: restY, animated: true });
    if (haptics && !buzzed.current && Platform.OS !== "web") {
      buzzed.current = true;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    // احتياط: نفك القفل بعد ما تخلص الحركة. لو انقطعت الرجعة وبقي فوق الحد،
    // ننزّله مرة وحدة بهدوء (بلا اهتزاز ولا تكرار)
    clearTimer(releaseTimer);
    releaseTimer.current = setTimeout(() => {
      snapping.current = false;
      if (scrollY.current < restY - 2) scrollRef.current?.scrollTo({ y: restY, animated: true });
    }, 900);
  };
  useEffect(
    () => () => {
      clearTimer(snapTimer);
      clearTimer(endTimer);
      clearTimer(releaseTimer);
    },
    []
  );

  const stains = useMemo(
    () =>
      width
        ? Array.from({ length: Math.ceil(mapHeight / 380) }, (_, i) => ({
            cx: (((i * 137) % 100) / 100) * width,
            cy: 80 + i * 380,
            r: 30 + ((i * 53) % 50),
          }))
        : [],
    [width, mapHeight],
  );

  return (
    <View style={styles.flex}>
      {/* الشريط العلوي */}
      <View style={styles.hud}>
        <View style={styles.hudTop}>
          <Text style={styles.title}>درب السيرة</Text>
          <PressableScale
            onPress={() => setBadgesOpen(true)}
            style={styles.badgeBtn}
            accessibilityLabel={`الشارات: ${ar(badgeCount)} من ${ar(SEERAH_BADGES.length)}`}
          >
            <Ionicons name="ribbon" size={16} color="#b58525" />
            <Text style={styles.badgeBtnText}>
              {ar(badgeCount)}/{ar(SEERAH_BADGES.length)}
            </Text>
          </PressableScale>
        </View>
        <View style={styles.chips}>
          {/* في وضع التطوير فقط: ضغطة مطوّلة على القلوب ترجّعها كاملة للتجربة */}
          <Pressable
            onLongPress={__DEV__ ? refillSeerahHearts : undefined}
            style={[styles.chip, hearts === 0 && styles.chipEmpty]}
          >
            <Hearts count={hearts} size={17} />
            <Text style={styles.chipSub}>
              {hearts > 0
                ? "قلوب اليوم"
                : `تتجدد بعد ${ar(refill.h)}س ${ar(refill.m)}د`}
            </Text>
          </Pressable>
          <View style={[styles.chip, styles.chipWide]}>
            <View style={styles.chipRow}>
              <Ionicons name="trail-sign" size={15} color={P.inkSoft} />
              <Text style={styles.chipValue}>
                {currentStation ? `المحطة ${ar(currentStation.id)}` : "أتممت الدرب"}
                <Text style={styles.chipOf}> من {ar(SEERAH_STATIONS.length)}</Text>
              </Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.trackFill,
                  { width: `${Math.round((nodes.length / n) * 100)}%` },
                ]}
              />
            </View>
          </View>
          <View style={styles.chip}>
            <View style={styles.chipRow}>
              <Ionicons name="star" size={14} color="#b58525" />
              <Text style={styles.chipValue}>{ar(points)}</Text>
            </View>
            <Text style={styles.chipSub} numberOfLines={1}>
              {rank}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        onScrollBeginDrag={() => {
          setTip(null);
          // المستخدم مسك الشاشة: نوقف أي رجعة معلّقة ونخليه يتحكم
          snapping.current = false;
          buzzed.current = false;
          clearTimer(endTimer);
          clearTimer(snapTimer);
          clearTimer(releaseTimer);
        }}
        scrollEventThrottle={32}
        onScroll={(e) => {
          scrollY.current = e.nativeEvent.contentOffset.y;
          if (snapping.current && scrollY.current >= restY - 2) snapping.current = false;
          // الويب ما فيه «ترك الإصبع»: نرجّعه بعد ما يوقف التمرير
          if (Platform.OS === "web") {
            if (snapTimer.current) clearTimeout(snapTimer.current);
            snapTimer.current = setTimeout(snapBack, 220);
          }
        }}
        onScrollEndDrag={(e) => {
          scrollY.current = e.nativeEvent.contentOffset.y;
          clearTimer(endTimer);
          endTimer.current = setTimeout(snapBack, 120);
        }}
        onMomentumScrollBegin={() => clearTimer(endTimer)}
        onMomentumScrollEnd={(e) => {
          scrollY.current = e.nativeEvent.contentOffset.y;
          snapBack();
        }}
        onLayout={(e) => setViewH(e.nativeEvent.layout.height)}
      >
        <View
          style={[styles.mapCrop, { height: (mapHeight || 600) - cropTop }]}
        >
          <View
            style={[
              styles.map,
              { height: mapHeight || 600, marginTop: -cropTop },
            ]}
            onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          >
            {width ? (
              <Svg
                width={width}
                height={mapHeight}
                style={StyleSheet.absoluteFill}
              >
                {stains.map((s, i) => (
                  <Circle
                    key={i}
                    cx={s.cx}
                    cy={s.cy}
                    r={s.r}
                    fill={P.stain}
                    opacity={0.07}
                  />
                ))}
                <G opacity={0.25}>
                  {positions.map((p, i) =>
                    i % 5 === 2 ? (
                      <Path
                        key={`d${i}`}
                        d={`M ${width - p.x - 40} ${p.y - 40} q 20 -10 40 0 t 40 0`}
                        stroke={P.route}
                        strokeWidth={1}
                        fill="none"
                      />
                    ) : null,
                  )}
                </G>
                <Path
                  d={routeD}
                  stroke={P.route}
                  strokeWidth={3}
                  strokeDasharray="2 9"
                  strokeLinecap="round"
                  fill="none"
                  opacity={0.7}
                />
                {doneD ? (
                  <Path
                    d={doneD}
                    stroke="#b58525"
                    strokeWidth={4}
                    strokeDasharray="10 7"
                    strokeLinecap="round"
                    fill="none"
                  />
                ) : null}
                {positions.map((p, i) =>
                  eraOf(SEERAH_NODES[i]) && i <= lastVisible ? (
                    <Line
                      key={`e${i}`}
                      x1={24}
                      x2={width - 24}
                      y1={p.y + 78}
                      y2={p.y + 78}
                      stroke={P.edge}
                      strokeWidth={1}
                      strokeDasharray="4 4"
                    />
                  ) : null,
                )}
              </Svg>
            ) : null}

            {positions.length ? (
              <Ambient width={width} from={fogged ? fogTo : cropTop} to={mapHeight} focusY={positions[curIdx].y} />
            ) : null}

            {/* ضغطة في أي مكان فاضي تسكّر الفقاعة */}
            {tip !== null ? (
              <Pressable style={StyleSheet.absoluteFill} onPress={() => setTip(null)} accessibilityLabel="إغلاق النبذة" />
            ) : null}

            {positions.map((p, i) => {
              if (i > lastVisible) return null;
              const nd = SEERAH_NODES[i];
              const st = nd.station;
              const big = nd.stage === 0;
              const size = big ? NODE : SMALL;
              const era = eraOf(nd);
              const done = nodes.includes(nd.id);
              const current = i === curNode;
              const locked = !done && !current;
              return (
                <React.Fragment key={nd.id}>
                  {era ? (
                    <View style={[styles.era, { top: p.y + 64 }]}>
                      <Text style={styles.eraText}>{era}</Text>
                    </View>
                  ) : null}
                  <View
                    style={[
                      styles.nodeWrap,
                      { left: p.x - 60, top: p.y - size / 2 },
                    ]}
                  >
                    <Pressable
                      onPress={() => {
                        if (isQuizNode(nd)) {
                          setTip(null);
                          setSelected(nd);
                          return;
                        }
                        setTip(tip === i ? null : i);
                        // قراءة النبذة تفتح أول مرحلة أسئلة
                        if (current) completeSeerahIntro(st.key);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`المحطة ${ar(st.id)}: ${st.title}، ${big ? "نبذة" : `مرحلة «${nodeMeta(nd.stage).title}»`}${done ? "، منجزة" : current ? "، الحالية" : "، مقفلة"}`}
                      style={[styles.nodeHit, { width: size + 16, height: size + 8 }]}
                    >
                      {current ? <PulseRing size={size} /> : null}
                      <View
                        style={[
                          styles.node,
                          { width: size, height: size, borderRadius: size / 2 },
                          !big && styles.nodeSmall,
                          done && styles.nodeDone,
                          current && styles.nodeCurrent,
                          locked && styles.nodeLocked,
                          st.calm && done && styles.nodeCalm,
                        ]}
                      >
                        <Ionicons
                          name={locked ? "lock-closed" : big ? st.icon : nodeMeta(nd.stage).icon}
                          size={locked ? (big ? 20 : 15) : big ? 26 : 18}
                          color={locked ? P.lockedInk : "#fff"}
                        />
                      </View>
                      {big ? (
                        <View style={[styles.num, done && styles.numDone]}>
                          <Text style={styles.numText}>{ar(st.id)}</Text>
                        </View>
                      ) : null}
                      {big && doneStations.includes(st.key) ? (
                        <View style={styles.check}>
                          <Ionicons name="checkmark" size={12} color="#fff" />
                        </View>
                      ) : null}
                    </Pressable>
                    <Text
                      style={[
                        big ? styles.nodeLabel : styles.stageLabel,
                        locked && styles.nodeLabelLocked,
                      ]}
                      numberOfLines={1}
                    >
                      {big ? st.short : nodeMeta(nd.stage).title}
                    </Text>
                  </View>
                </React.Fragment>
              );
            })}

            {tip !== null && positions[tip] ? (
              <TipBubble
                key={tip}
                node={SEERAH_NODES[tip]}
                x={positions[tip].x}
                y={positions[tip].y}
                width={width}
                locked={curNode >= 0 && tip > curNode}
              />
            ) : null}

            {fogged && width && positions.length ? (
              <Fog width={width} from={fogEdgeFor(fogFrom)} to={fogTo} />
            ) : null}
          </View>
        </View>
        <Text style={styles.footNote}>
          مصادر الأسئلة: صحيح البخاري ومسلم، والقرآن الكريم، والرحيق المختوم
        </Text>
      </ScrollView>

      <StationSheet
        node={selected}
        nodes={nodes}
        current={!!selected && selected.index === curNode}
        hearts={hearts}
        onClose={() => setSelected(null)}
        onStart={(s) => {
          setSelected(null);
          onOpen(s);
        }}
      />
      <BadgesSheet
        open={badgesOpen}
        nodes={nodes}
        perfect={perfect}
        onClose={() => setBadgesOpen(false)}
      />
    </View>
  );
};

/* ---------- لوحة الشارات ---------- */
/** فقاعة صغيرة جنب المحطة فيها نبذتها (موضوع الأسئلة بلا إجابات) */
const TIP_W = 210;
const TipBubble: React.FC<{ node: SeerahNode; x: number; y: number; width: number; locked: boolean }> = ({
  node,
  x,
  y,
  width,
  locked,
}) => {
  const st = node.station;
  const gap = NODE / 2 + 14;
  const roomLeft = x - gap - 8;
  const roomRight = width - x - gap - 8;
  // الجهة الأوسع (يسار المحطة غالباً)، وإذا ما فيه مكان كافي في الجهتين تطلع تحتها
  const side = Math.max(roomLeft, roomRight) >= 150 ? (roomLeft >= roomRight ? "left" : "right") : "below";
  const w = side === "below" ? Math.min(TIP_W, width - 16) : Math.min(TIP_W, Math.max(roomLeft, roomRight));
  const left =
    side === "left" ? x - gap - w : side === "right" ? x + gap : Math.min(Math.max(8, x - w / 2), width - w - 8);
  const top = side === "below" ? y + NODE / 2 + 30 : y - 46;
  return (
    <Reanimated.View
      entering={FadeIn.duration(180)}
      pointerEvents="none"
      style={[styles.tip, { width: w, left, top }]}
      accessibilityLiveRegion="polite"
    >
      {side !== "below" ? (
        <View style={[styles.tipArrow, side === "left" ? styles.tipArrowRight : styles.tipArrowLeft]} />
      ) : null}
      <Text style={styles.tipKicker}>المحطة {ar(st.id)}</Text>
      <Text style={styles.tipTitle}>{st.title}</Text>
      <Text style={styles.tipText}>{st.teaser}</Text>
      {locked ? (
        <View style={styles.tipLockRow}>
          <Ionicons name="lock-closed" size={12} color={P.inkMuted} />
          <Text style={styles.tipLock}>تنفتح بعد المحطات اللي قبلها</Text>
        </View>
      ) : null}
    </Reanimated.View>
  );
};

const BadgesSheet: React.FC<{
  open: boolean;
  nodes: string[];
  perfect: string[];
  onClose: () => void;
}> = ({ open, nodes, perfect, onClose }) => {
  const doneKeys = completedStationKeys(nodes);
  return (
  <Modal
    visible={open}
    transparent
    animationType="slide"
    onRequestClose={onClose}
  >
    <Pressable
      style={styles.backdrop}
      onPress={onClose}
      accessibilityLabel="إغلاق"
    />
    <View style={styles.sheet}>
      <View style={styles.grip} />
      <Text style={styles.sheetTitle}>الشارات</Text>
      <View style={styles.badgeGrid}>
        {SEERAH_BADGES.map((b) => {
          const got = b.earned(doneKeys, perfect);
          return (
            <View
              key={b.id}
              style={styles.badgeCell}
              accessibilityLabel={`${b.title}: ${b.desc}${got ? "" : "، لم تُفتح بعد"}`}
            >
              <View style={[styles.badgeSeal, !got && styles.badgeSealLocked]}>
                <Ionicons
                  name={got ? b.icon : "lock-closed"}
                  size={got ? 24 : 18}
                  color={got ? "#fff" : P.lockedInk}
                />
              </View>
              <Text style={[styles.badgeName, !got && styles.badgeNameLocked]}>
                {b.title}
              </Text>
              <Text style={styles.badgeDesc}>{b.desc}</Text>
            </View>
          );
        })}
      </View>
    </View>
  </Modal>
  );
};

/* ---------- لوحة المرحلة (تنزل من الأسفل) ---------- */
const STAGE_META: Record<StageNo, (s: { questions: unknown[]; statements: unknown[]; challenges: unknown[] }) => string[]> = {
  1: (s) => [`${ar(s.questions.length)} أسئلة`, "٢٠ ثانية لكل سؤال"],
  2: (s) => [`${ar(s.statements.length)} جمل`, "١٥ ثانية لكل جملة"],
  3: () => ["اكتب ورتّب بنفسك", "٤٥ ثانية لكل سؤال"],
};

const StationSheet: React.FC<{
  node: SeerahNode | null;
  nodes: string[];
  current: boolean;
  hearts: number;
  onClose: () => void;
  onStart: (n: QuizNode) => void;
}> = ({ node, nodes, current, hearts, onClose, onStart }) => {
  const nd = node;
  const s = nd?.station;
  const done = !!nd && nodes.includes(nd.id);
  const locked = !!nd && !done && !current;
  const noHearts = !!s && !done && !s.calm && hearts <= 0;
  const quiz = nd && isQuizNode(nd) ? nd : null;
  const meta = quiz && s ? (s.calm ? [STAGE_META[quiz.stage](s)[0], "محطة هادئة: بلا مؤقّت ولا قلوب"] : STAGE_META[quiz.stage](s)) : [];
  const stages = s ? stagesOf(s) : [];
  return (
    <Modal
      visible={!!nd}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityLabel="إغلاق"
      />
      {quiz && s ? (
        <View style={styles.sheet}>
          <View style={styles.grip} />
          <View style={styles.sheetHead}>
            <View style={[styles.sheetIcon, locked && styles.nodeLocked]}>
              <Ionicons
                name={locked ? "lock-closed" : s.icon}
                size={24}
                color={locked ? P.lockedInk : "#fff"}
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.sheetKicker}>
                المحطة {ar(s.id)} من {ar(SEERAH_STATIONS.length)}
              </Text>
              <Text style={styles.sheetTitle}>{s.title}</Text>
            </View>
          </View>
          {/* مراحل المحطة */}
          {stages.length > 1 ? (
          <View style={styles.stageRow}>
            {stages.map((k) => {
              const kDone = nodes.includes(`${s.key}:${k}`);
              const isThis = k === quiz.stage;
              return (
                <View
                  key={k}
                  style={[styles.stageStep, kDone && styles.stageStepDone, isThis && styles.stageStepThis]}
                  accessibilityLabel={`مرحلة ${STAGES[k].title}${kDone ? "، منجزة" : ""}`}
                >
                  <Ionicons
                    name={kDone ? "checkmark-circle" : STAGES[k].icon}
                    size={15}
                    color={kDone ? "#85601b" : isThis ? P.ink : P.lockedInk}
                  />
                  <Text style={[styles.stageStepText, (kDone || isThis) && styles.stageStepTextOn]}>
                    {STAGES[k].title}
                  </Text>
                </View>
              );
            })}
          </View>
          ) : null}
          <Text style={styles.stageDesc}>
            {stages.length > 1 ? `المرحلة ${ar(quiz.stage)} من ${ar(stages.length)}: ` : ""}
            {STAGES[quiz.stage].desc}
          </Text>
          <View style={styles.sheetMeta}>
            {meta.map((m) => (
              <Text key={m} style={styles.metaPill}>
                {m}
              </Text>
            ))}
          </View>
          {done ? <Text style={styles.sheetCard}>{s.card}</Text> : null}
          {locked ? (
            <Text style={styles.sheetNote}>
              أتمم المراحل التي قبلها أولاً، فالدرب يمشي مع السيرة بالترتيب.
            </Text>
          ) : noHearts ? (
            <Text style={styles.sheetNote}>
              انتهت قلوبك لليوم. تتعبّى القلوب غداً إن شاء الله، وتقدر تراجع
              المراحل المنجزة.
            </Text>
          ) : null}
          <PressableScale
            disabled={locked || noHearts}
            onPress={() => onStart(quiz)}
            style={[
              styles.startBtn,
              (locked || noHearts) && styles.startBtnOff,
            ]}
            accessibilityLabel={done ? "راجع المرحلة" : "ابدأ المرحلة"}
          >
            <Text style={styles.startText}>
              {done ? "راجع المرحلة" : "ابدأ المرحلة"}
            </Text>
            <Ionicons name="arrow-back" size={16} color="#fff" />
          </PressableScale>
          {done ? (
            <Text style={styles.reviewNote}>
              المراجعة بلا نقاط ولا خسارة قلوب
            </Text>
          ) : null}
        </View>
      ) : null}
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },

  hud: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
    backgroundColor: P.paper,
    borderBottomWidth: 1,
    borderBottomColor: P.edge,
    shadowColor: "#3b2004",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 2,
  },
  hudTop: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: FONTS.quranBold,
    fontSize: 28,
    color: P.ink,
    textAlign: "right",
    fontWeight: "700",
  },
  badgeBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: P.paperLight,
    borderWidth: 1,
    borderColor: P.edge,
  },
  badgeBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: P.ink,
    fontWeight: "700",
  },
  chips: { flexDirection: "row-reverse", gap: 8, marginTop: 8 },
  chip: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: P.paperLight,
    borderWidth: 1,
    borderColor: P.edge,
  },
  chipWide: { flex: 1.5, alignItems: "stretch" },
  chipEmpty: { borderColor: "#e3b9b4", backgroundColor: "#fbefe9" },
  chipRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  chipValue: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: P.ink,
    fontWeight: "700",
  },
  chipOf: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: P.inkMuted,
    fontWeight: "400",
  },
  chipSub: {
    fontFamily: FONTS.regular,
    fontSize: 10.5,
    color: P.inkMuted,
    textAlign: "center",
  },
  track: {
    height: 5,
    borderRadius: 3,
    backgroundColor: P.paperDark,
    overflow: "hidden",
    flexDirection: "row-reverse",
    marginHorizontal: 4,
  },
  trackFill: { height: 5, borderRadius: 3, backgroundColor: "#b58525" },
  hearts: { flexDirection: "row-reverse", gap: 3 },

  mapCrop: { overflow: "hidden", backgroundColor: CLOUD },
  map: { backgroundColor: P.paperLight, overflow: "hidden" },
  fog: { position: "absolute", top: 0, left: 0, right: 0 },
  cloudEdge: { position: "absolute", bottom: -50, left: 0 },
  innerPuff: { position: "absolute", opacity: 0.9 },
  fogLabel: {
    position: "absolute",
    bottom: 64,
    alignSelf: "center",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: CLOUD,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: P.edge,
  },
  fogText: { fontFamily: FONTS.semiBold, fontSize: 12.5, color: P.inkSoft },
  era: {
    position: "absolute",
    alignSelf: "center",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  eraText: {
    fontFamily: FONTS.quranBold,
    fontSize: 14,
    color: P.inkSoft,
    backgroundColor: P.paper,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: P.edge,
    overflow: "hidden",
  },
  nodeWrap: { position: "absolute", width: 120, alignItems: "center" },
  nodeHit: {
    alignItems: "center",
    justifyContent: "center",
  },
  node: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: P.paperLight,
    shadowColor: "#3b2004",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
  },
  nodeSmall: { borderWidth: 2.5 },
  nodeDone: { backgroundColor: "#b58525" },
  nodeCurrent: { backgroundColor: "#351e08", borderColor: "#d7ad41" },
  nodeLocked: {
    backgroundColor: P.locked,
    borderColor: P.paperDark,
    shadowOpacity: 0,
    elevation: 0,
  },
  nodeCalm: { backgroundColor: "#7a6a55" },
  pulse: {
    position: "absolute",
    borderWidth: 3,
    borderColor: "#d7ad41",
  },
  num: {
    position: "absolute",
    top: -2,
    right: 2,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: P.paper,
    borderWidth: 1,
    borderColor: P.edge,
    alignItems: "center",
    justifyContent: "center",
  },
  numDone: { borderColor: "#b58525" },
  numText: { fontFamily: FONTS.bold, fontSize: 11, color: P.ink },
  check: {
    position: "absolute",
    bottom: 0,
    left: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#85601b",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: P.paperLight,
  },
  nodeLabel: {
    marginTop: 2,
    fontFamily: FONTS.quranBold,
    fontSize: 14,
    color: P.ink,
    fontWeight: "700",
  },
  stageLabel: {
    marginTop: 0,
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: P.inkSoft,
  },
  nodeLabelLocked: { color: P.lockedInk },
  footNote: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: P.inkMuted,
    textAlign: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    backgroundColor: P.paperLight,
  },

  badgeGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    marginTop: 16,
  },
  badgeCell: { width: "29%", alignItems: "center" },
  badgeSeal: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#b58525",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: P.paper,
  },
  badgeSealLocked: { backgroundColor: P.locked, borderColor: P.paperDark },
  badgeName: {
    marginTop: 6,
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: P.ink,
    textAlign: "center",
    fontWeight: "700",
  },
  badgeNameLocked: { color: P.lockedInk },
  badgeDesc: {
    marginTop: 2,
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: P.inkMuted,
    textAlign: "center",
  },

  backdrop: { flex: 1, backgroundColor: "rgba(39,20,3,0.35)" },
  sheet: {
    backgroundColor: P.paperLight,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    paddingBottom: 34,
    borderTopWidth: 1.5,
    borderColor: P.edge,
  },
  grip: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: P.edge,
    marginBottom: 14,
  },
  sheetHead: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  sheetIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#351e08",
    alignItems: "center",
    justifyContent: "center",
  },
  sheetKicker: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: P.inkMuted,
    textAlign: "right",
  },
  sheetTitle: {
    fontFamily: FONTS.quranBold,
    fontSize: 22,
    color: P.ink,
    textAlign: "right",
    fontWeight: "700",
  },
  stageRow: { flexDirection: "row-reverse", gap: 8, marginTop: 16 },
  stageStep: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.paperDark,
    backgroundColor: P.paper,
  },
  stageStepDone: { borderColor: "#d8bb7a", backgroundColor: "#f6ead0" },
  stageStepThis: { borderColor: P.ink, borderWidth: 1.5 },
  stageStepText: { fontFamily: FONTS.semiBold, fontSize: 13, color: P.lockedInk },
  stageStepTextOn: { color: P.ink },
  stageDesc: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 21,
    color: P.inkSoft,
    textAlign: "right",
    marginTop: 12,
  },
  sheetMeta: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  metaPill: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: P.inkSoft,
    backgroundColor: P.paper,
    borderWidth: 1,
    borderColor: P.edge,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: "hidden",
  },
  sheetCard: {
    fontFamily: FONTS.quranRegular,
    fontSize: 16,
    lineHeight: 28,
    color: P.ink,
    textAlign: "right",
    marginTop: 14,
  },
  tip: {
    position: "absolute",
    backgroundColor: P.paperLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: P.edge,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: "#3b2004",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    zIndex: 5,
  },
  tipArrow: {
    position: "absolute",
    top: 36,
    width: 14,
    height: 14,
    backgroundColor: P.paperLight,
    borderColor: P.edge,
    transform: [{ rotate: "45deg" }],
  },
  tipArrowRight: { right: -7.5, borderTopWidth: 1, borderRightWidth: 1 },
  tipArrowLeft: { left: -7.5, borderBottomWidth: 1, borderLeftWidth: 1 },
  tipKicker: { fontFamily: FONTS.regular, fontSize: 11, color: P.inkMuted, textAlign: "right" },
  tipTitle: { fontFamily: FONTS.quranBold, fontSize: 15, lineHeight: 24, color: P.ink, textAlign: "right", fontWeight: "700" },
  tipText: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 21, color: P.inkSoft, textAlign: "right", marginTop: 2 },
  tipLockRow: { flexDirection: "row-reverse", alignItems: "center", gap: 4, marginTop: 6 },
  tipLock: { fontFamily: FONTS.regular, fontSize: 11, color: P.inkMuted, textAlign: "right" },
  sheetNote: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 21,
    color: P.inkSoft,
    textAlign: "right",
    marginTop: 14,
  },
  startBtn: {
    marginTop: 18,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#351e08",
    borderRadius: 16,
    paddingVertical: 15,
  },
  startBtnOff: { backgroundColor: P.lockedInk },
  startText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: "#fff",
    fontWeight: "700",
  },
  reviewNote: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: P.inkMuted,
    textAlign: "center",
    marginTop: 8,
  },
});
