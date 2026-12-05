/**
 * مرحلة من مراحل المحطة، وكل مرحلة بمعلومات جديدة وأصعب من اللي قبلها:
 * ١) اختيارات: أسئلة اختيار سهلة.  ٢) صح أو خطأ: جمل بمعلومات جديدة.
 * ٣) تحدّي: يكتب الكلمة الناقصة بنفسه، ويرتّب أجزاء الحديث، وفي الأخير «رتّب الأحداث».
 * المؤقّت والقلوب في كل المراحل، إلا محطة الوفاة (هادئة) والمراجعة (مرحلة منجزة: بلا نقاط ولا خسارة قلوب).
 */
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Reanimated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { FadeInView, PressableScale } from "../ui";
import {
  SEERAH_CLOSING,
  SEERAH_STATIONS,
  SeerahChallenge,
  SeerahQuestion,
  SeerahStation,
  SeerahStatement,
  SourceKind,
} from "../../data/seerahPath";
import {
  SEERAH_BIG_STATION_POINTS,
  SEERAH_CORRECT_POINTS,
  SEERAH_STAGE_POINTS,
  SEERAH_STATION_POINTS,
  useUserActions,
  useUserSelector,
} from "../../store/UserStore";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals as ar } from "../../utils/arabicNumerals";
import { Hearts } from "./SeerahMap";
import { completedStationKeys, earnedBadges, lastStageOf, PARCHMENT as P, QuizNode, StageNo, STAGES } from "./parchment";

const KIND_LABEL: Record<SourceKind, string> = { hadith: "حديث صحيح", quran: "قرآن", seerah: "كتب السيرة" };
const ORDER_SOURCE = "ترتيب المحطات على «الرحيق المختوم»";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** خلط يضمن إن الترتيب المعروض غير الصحيح */
function scramble(n: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  let out = shuffle(idx);
  while (n > 1 && out.every((v, i) => v === i)) out = shuffle(idx);
  return out;
}

/** توحيد الكتابة العربية للمقارنة: بلا تشكيل ولا همزات ولا «ال» ولا مسافات */
export function normalizeArabic(t: string): string {
  return t
    .replace(/[ً-ْٰـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^ء-ي0-9]/g, "")
    .replace(/^ال/, "");
}

type WriteCh = Extract<SeerahChallenge, { type: "write" }>;
type ArrangeCh = Extract<SeerahChallenge, { type: "arrange" }>;
type Item =
  | { kind: "mcq"; q: SeerahQuestion; shown: string[]; correct: number }
  | { kind: "tf"; st: SeerahStatement }
  | { kind: "write"; ch: WriteCh }
  | { kind: "arrange"; ch: ArrangeCh; shown: number[] }
  | { kind: "order"; shown: SeerahStation[]; answer: SeerahStation[] };

/** «تلميح: ٤ أحرف» بصيغة العدد الصحيحة */
function lettersHint(answer: string) {
  const n = normalizeArabic(answer).length + (answer.replace(/[ً-ْ]/g, "").startsWith("ال") ? 2 : 0);
  if (n === 1) return "حرف واحد";
  if (n === 2) return "حرفان";
  if (n <= 10) return `${ar(n)} أحرف`;
  return `${ar(n)} حرفاً`;
}

const SECONDS: Record<Item["kind"], number> = { mcq: 20, tf: 15, write: 45, arrange: 45, order: 45 };

/** يبني أسئلة المرحلة. doneKeys = المحطات المنجزة (لترتيب الأحداث) */
function buildItems(station: SeerahStation, stage: StageNo, doneKeys: string[]): Item[] {
  if (stage === 1)
    return station.questions.map((q) => {
      const order = shuffle([0, 1, 2, 3]);
      return { kind: "mcq", q, shown: order.map((i) => q.options[i]), correct: order.indexOf(0) };
    });
  if (stage === 2) return shuffle(station.statements).map((st) => ({ kind: "tf", st }));
  const items: Item[] = shuffle(station.challenges).map((ch) =>
    ch.type === "write" ? { kind: "write", ch } : { kind: "arrange", ch, shown: scramble(ch.parts.length) }
  );
  if (station.calm) return items;
  // رتّب الأحداث: المحطة الحالية (إن كان تاريخها ثابتاً) مع محطات سابقة تاريخها ثابت
  const pool = SEERAH_STATIONS.filter((s) => s.id < station.id && s.orderSafe && doneKeys.includes(s.key));
  if (pool.length + (station.orderSafe ? 1 : 0) >= 3) {
    const picked = shuffle(pool).slice(0, station.orderSafe ? 3 : 4);
    if (station.orderSafe) picked.push(station);
    const answer = [...picked].sort((a, b) => a.id - b.id);
    const shown = scramble(picked.length).map((i) => answer[i]);
    items.push({ kind: "order", shown, answer });
  }
  return items;
}

type Phase = "quiz" | "result" | "noHearts" | "closing";
/** للمحدد: null = ما جاوب، -1 = انتهى الوقت */
type Pick = number | boolean | null;

export const StationQuiz: React.FC<{ node: QuizNode; onExit: () => void }> = ({ node, onExit }) => {
  const { station, stage } = node;
  const { seerahAnswer, completeSeerahStage } = useUserActions();
  const hearts = useUserSelector((s) => s.seerah.hearts);
  const nodes = useUserSelector((s) => s.seerah.nodes);
  const perfectList = useUserSelector((s) => s.seerah.perfect);
  const [review] = useState(() => nodes.includes(node.id));
  const [badgesBefore] = useState(() => earnedBadges(nodes, perfectList).map((b) => b.id));
  const calm = station.calm;
  const timed = !calm && !review;
  const last = lastStageOf(station);
  const isLast = stage === last;

  // نبني الأسئلة مرة واحدة عند بدء المرحلة
  const [items] = useState(() => buildItems(station, stage, completedStationKeys(nodes)));

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Pick>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [seq, setSeq] = useState<number[]>([]); // ما اختاره بالترتيب (رتّب)
  const [typed, setTyped] = useState("");
  const [right, setRight] = useState(0);
  const [phase, setPhase] = useState<Phase>("quiz");
  const item = items[index];
  const answered = picked !== null;

  /* المؤقّت */
  const bar = useSharedValue(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!timed || phase !== "quiz") return;
    const secs = SECONDS[items[index].kind];
    bar.set(1);
    bar.set(withTiming(0, { duration: secs * 1000, easing: Easing.linear }));
    timer.current = setTimeout(() => finish(false, true), secs * 1000);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      cancelAnimation(bar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, timed, phase]);
  const barStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: bar.get() }] }));

  function finish(ok: boolean, timeout = false, pick: Pick = -1) {
    if (picked !== null) return;
    if (timer.current) clearTimeout(timer.current);
    cancelAnimation(bar);
    setPicked(timeout ? -1 : pick);
    setTimedOut(timeout);
    if (ok) setRight((r) => r + 1);
    Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
    seerahAnswer(ok, { review, calm });
  }

  function tapSeq(i: number) {
    if (answered) return;
    setSeq((o) => (o.includes(i) ? o.slice(0, o.indexOf(i)) : [...o, i]));
  }

  function checkWrite() {
    if (item.kind !== "write" || !typed.trim()) return;
    const ok = item.ch.answers.some((a) => normalizeArabic(a) === normalizeArabic(typed));
    finish(ok, false, ok);
  }

  function next() {
    if (timed && hearts <= 0) {
      setPhase("noHearts");
      return;
    }
    if (index + 1 < items.length) {
      setIndex(index + 1);
      setPicked(null);
      setTimedOut(false);
      setSeq([]);
      setTyped("");
      return;
    }
    const bonus = !isLast ? SEERAH_STAGE_POINTS : station.big ? SEERAH_BIG_STATION_POINTS : SEERAH_STATION_POINTS;
    completeSeerahStage(node.id, bonus, right === items.length ? station.key : null);
    setPhase(calm && isLast ? "closing" : "result");
  }

  if (phase === "noHearts") return <NoHearts onExit={onExit} />;
  if (phase === "closing") return <Closing onExit={onExit} />;
  if (phase === "result") {
    const after = earnedBadges(nodes, perfectList).filter((b) => !badgesBefore.includes(b.id));
    const bonus = !isLast ? SEERAH_STAGE_POINTS : station.big ? SEERAH_BIG_STATION_POINTS : SEERAH_STATION_POINTS;
    const earned = review ? 0 : right * SEERAH_CORRECT_POINTS + bonus;
    const nextStage = !isLast ? STAGES[(stage + 1) as StageNo] : null;
    return (
      <ScrollView contentContainerStyle={styles.resultWrap}>
        <FadeInView>
          <View style={styles.resultSeal}>
            <Ionicons name={isLast ? station.icon : STAGES[stage].icon} size={34} color="#fff" />
          </View>
          <Text style={styles.resultKicker}>
            {isLast
              ? `${review ? "راجعت" : "أتممت"} المحطة ${ar(station.id)}`
              : `${review ? "راجعت" : "أتممت"} مرحلة «${STAGES[stage].title}» · ${ar(stage)} من ${ar(last)}`}
          </Text>
          <Text style={styles.resultTitle}>{station.title}</Text>
          <Text style={styles.resultScore}>
            {ar(right)} من {ar(items.length)} إجابات صحيحة
          </Text>
          {!review ? <Text style={styles.resultPoints}>+{ar(earned)} نقطة</Text> : null}
          {nextStage ? (
            <Text style={styles.resultNext}>
              التالي: مرحلة «{nextStage.title}»، {nextStage.desc}
            </Text>
          ) : null}
        </FadeInView>
        {isLast ? (
          <FadeInView delay={150} style={styles.cardPaper}>
            <Text style={styles.cardLabel}>بطاقة المحطة</Text>
            <Text style={styles.cardText}>{station.card}</Text>
          </FadeInView>
        ) : null}
        {after.map((b) => (
          <FadeInView key={b.id} delay={300} style={styles.newBadge}>
            <Ionicons name={b.icon} size={20} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.newBadgeTitle}>شارة جديدة: {b.title}</Text>
              <Text style={styles.newBadgeDesc}>{b.desc}</Text>
            </View>
          </FadeInView>
        ))}
        <PressableScale onPress={onExit} style={styles.primaryBtn} accessibilityLabel="العودة إلى الخريطة">
          <Ionicons name="map" size={16} color="#fff" />
          <Text style={styles.primaryText}>العودة إلى الخريطة</Text>
        </PressableScale>
      </ScrollView>
    );
  }

  /* نتيجة السؤال الحالي */
  let wasRight = false;
  let title = "";
  let sourceKinds: SourceKind[] = [];
  let source = "";
  let correction: string | null = null;
  const late = timedOut ? "انتهى الوقت · " : "";
  if (item.kind === "mcq") {
    wasRight = picked === item.correct;
    const ans = item.shown[item.correct];
    title = wasRight ? "أحسنت" : calm ? `الإجابة: ${ans}` : `${late}الإجابة الصحيحة: ${ans}`;
    sourceKinds = item.q.kinds;
    source = item.q.source;
  } else if (item.kind === "tf") {
    wasRight = picked === item.st.truth;
    const verdict = item.st.truth ? "الجملة صحيحة" : "الجملة خطأ";
    title = wasRight ? `أحسنت، ${verdict}` : `${late}${verdict}`;
    correction = item.st.correction;
    sourceKinds = item.st.kinds;
    source = item.st.source;
  } else if (item.kind === "write") {
    wasRight = picked === true;
    title = wasRight ? "أحسنت" : `${late}الإجابة: ${item.ch.answers[0]}`;
    correction = item.ch.prompt;
    sourceKinds = item.ch.kinds;
    source = item.ch.source;
  } else if (item.kind === "arrange") {
    wasRight = picked === true;
    title = wasRight ? "أحسنت، الترتيب صحيح" : `${late}الترتيب غير صحيح`;
    correction = item.ch.parts.join(" ");
    sourceKinds = item.ch.kinds;
    source = item.ch.source;
  } else {
    wasRight = picked === true;
    title = wasRight ? "أحسنت، الترتيب صحيح" : `${late}الترتيب غير صحيح`;
    correction = wasRight ? null : item.answer.map((s, i) => `${ar(i + 1)} · ${s.title}`).join("\n");
    sourceKinds = ["seerah"];
    source = ORDER_SOURCE;
  }

  const prompt =
    item.kind === "mcq"
      ? item.q.q
      : item.kind === "tf"
        ? item.st.text
        : item.kind === "write"
          ? item.ch.prompt.replace("___", "ـــــــ")
          : item.kind === "arrange"
            ? item.ch.prompt
            : "رتّب هذي الأحداث من الأقدم إلى الأحدث";
  const pill =
    item.kind === "tf"
      ? "صح أو خطأ"
      : item.kind === "write"
        ? "اكتب بنفسك"
        : item.kind === "arrange"
          ? "رتّب الأجزاء"
          : item.kind === "order"
            ? "رتّب الأحداث"
            : null;

  /** قائمة «اضغط بالترتيب» (لترتيب أجزاء الحديث وترتيب الأحداث) */
  const seqList = (labels: string[], isGood: (pos: number, i: number) => boolean, icons?: SeerahStation[]) => (
    <View>
      {labels.map((label, i) => {
        const pos = seq.indexOf(i);
        const good = answered && isGood(pos, i);
        return (
          <PressableScale
            key={`${index}-${i}`}
            disabled={answered}
            onPress={() => tapSeq(i)}
            scaleTo={0.98}
            style={[styles.option, pos >= 0 && styles.orderPicked, answered && pos >= 0 && !good && !calm && styles.optionBad]}
            accessibilityLabel={pos >= 0 ? `${label}، رقم ${ar(pos + 1)}` : label}
            accessibilityHint="اضغط بالترتيب، واضغط مرة ثانية للتراجع"
          >
            <View style={[styles.orderNum, pos >= 0 && styles.orderNumOn]}>
              <Text style={[styles.orderNumText, pos >= 0 && styles.optionTextOn]}>{pos >= 0 ? ar(pos + 1) : ""}</Text>
            </View>
            <Text style={styles.optionText}>{label}</Text>
            {icons ? <Ionicons name={icons[i].icon} size={18} color={P.inkMuted} /> : null}
          </PressableScale>
        );
      })}
      {!answered ? (
        <PressableScale
          disabled={seq.length < labels.length}
          onPress={() => {
            const ok = seq.every((o, pos) => isGood(pos, o));
            finish(ok, false, ok);
          }}
          style={[styles.primaryBtn, seq.length < labels.length && styles.btnOff]}
          accessibilityLabel="تحقّق من الترتيب"
        >
          <Text style={styles.primaryText}>تحقّق</Text>
        </PressableScale>
      ) : null}
    </View>
  );

  return (
    <View style={styles.flex}>
      {/* الرأس */}
      <View style={styles.top}>
        <PressableScale onPress={onExit} style={styles.close} accessibilityLabel="خروج إلى الخريطة">
          <Ionicons name="close" size={22} color={P.ink} />
        </PressableScale>
        <View style={styles.flex}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {station.short} · {STAGES[stage].title}
          </Text>
          <View style={styles.dots}>
            {items.map((_, i) => (
              <View key={i} style={[styles.dot, i < index && styles.dotDone, i === index && styles.dotNow]} />
            ))}
          </View>
        </View>
        {timed ? <Hearts count={hearts} size={20} /> : <Text style={styles.calmTag}>{review ? "مراجعة" : "محطة هادئة"}</Text>}
      </View>
      {timed ? (
        <View style={styles.timerTrack}>
          <Reanimated.View style={[styles.timerFill, barStyle]} />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.qMeta}>
          <Text style={styles.qCount}>
            السؤال {ar(index + 1)} من {ar(items.length)}
          </Text>
          {pill ? <Text style={styles.metaPill}>{pill}</Text> : null}
        </View>
        <FadeInView key={index} style={styles.qPaper}>
          <Text style={styles.qText}>{prompt}</Text>
        </FadeInView>

        {item.kind === "mcq"
          ? item.shown.map((opt, i) => {
              const isCorrect = i === item.correct;
              const isPicked = i === picked;
              const showGood = answered && isCorrect;
              const showBad = answered && isPicked && !isCorrect;
              return (
                <PressableScale
                  key={`${index}-${i}`}
                  disabled={answered}
                  onPress={() => finish(isCorrect, false, i)}
                  scaleTo={0.98}
                  style={[
                    styles.option,
                    showGood && (calm ? styles.optionCalmGood : styles.optionGood),
                    showBad && (calm ? styles.optionCalmBad : styles.optionBad),
                    answered && !showGood && !showBad && styles.optionDim,
                  ]}
                  accessibilityLabel={opt}
                  accessibilityState={{ disabled: answered, selected: isPicked }}
                >
                  <Text style={[styles.optionText, showGood && !calm && styles.optionTextOn]}>{opt}</Text>
                  {showGood ? <Ionicons name="checkmark-circle" size={20} color={calm ? P.inkSoft : "#fff"} /> : null}
                  {showBad && !calm ? <Ionicons name="close-circle" size={20} color="#c62828" /> : null}
                </PressableScale>
              );
            })
          : null}

        {item.kind === "tf" ? (
          <View style={styles.tfRow}>
            {[true, false].map((v) => {
              const isCorrect = v === item.st.truth;
              const isPicked = picked === v;
              const showGood = answered && isCorrect;
              const showBad = answered && isPicked && !isCorrect;
              return (
                <PressableScale
                  key={String(v)}
                  disabled={answered}
                  onPress={() => finish(isCorrect, false, v)}
                  scaleTo={0.97}
                  containerStyle={styles.flex}
                  style={[
                    styles.tfBtn,
                    showGood && (calm ? styles.optionCalmGood : styles.optionGood),
                    showBad && (calm ? styles.optionCalmBad : styles.optionBad),
                    answered && !showGood && !showBad && styles.optionDim,
                  ]}
                  accessibilityLabel={v ? "صح" : "خطأ"}
                  accessibilityState={{ disabled: answered, selected: isPicked }}
                >
                  <Ionicons
                    name={v ? "checkmark-circle-outline" : "close-circle-outline"}
                    size={26}
                    color={showGood && !calm ? "#fff" : P.inkSoft}
                  />
                  <Text style={[styles.tfText, showGood && !calm && styles.optionTextOn]}>{v ? "صح" : "خطأ"}</Text>
                </PressableScale>
              );
            })}
          </View>
        ) : null}

        {item.kind === "write" ? (
          <View>
            <TextInput
              key={index}
              value={typed}
              onChangeText={setTyped}
              editable={!answered}
              placeholder="اكتب الكلمة الناقصة"
              placeholderTextColor={P.lockedInk}
              style={[styles.input, answered && (wasRight ? styles.inputGood : !calm && styles.inputBad)]}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={checkWrite}
              accessibilityLabel="اكتب الكلمة الناقصة"
            />
            {!answered ? (
              <>
                <Text style={styles.hint}>تلميح: {lettersHint(item.ch.answers[0])}</Text>
                <PressableScale
                  disabled={!typed.trim()}
                  onPress={checkWrite}
                  style={[styles.primaryBtn, !typed.trim() && styles.btnOff]}
                  accessibilityLabel="تحقّق من الإجابة"
                >
                  <Text style={styles.primaryText}>تحقّق</Text>
                </PressableScale>
                <PressableScale onPress={() => finish(false, false, false)} haptic={false} style={styles.linkBtn} accessibilityLabel="ما أعرف، اعرض الإجابة">
                  <Text style={styles.linkText}>ما أعرف، اعرض الإجابة</Text>
                </PressableScale>
              </>
            ) : null}
          </View>
        ) : null}

        {item.kind === "arrange" ? (
          <View style={styles.buildBox}>
            <Text style={[styles.buildText, !seq.length && styles.buildEmpty]}>
              {seq.length ? seq.map((i) => item.ch.parts[item.shown[i]]).join(" ") : "اضغط الأجزاء بالترتيب…"}
            </Text>
          </View>
        ) : null}

        {item.kind === "arrange"
          ? seqList(
              item.shown.map((i) => item.ch.parts[i]),
              (pos, i) => item.shown[i] === pos
            )
          : null}

        {item.kind === "order"
          ? seqList(
              item.shown.map((s) => s.title),
              (pos, i) => item.answer[pos]?.id === item.shown[i].id,
              item.shown
            )
          : null}

        {answered ? (
          <FadeInView style={styles.feedback}>
            <Text style={[styles.feedbackTitle, !wasRight && !calm && styles.feedbackBad]}>
              {title}
              {!wasRight && timed ? " · −١ قلب" : ""}
            </Text>
            {correction && item.kind === "order" ? (
              <View style={styles.correctBox}>
                <Text style={styles.correctQ}>الترتيب الصحيح</Text>
                <Text style={styles.correction}>{correction}</Text>
              </View>
            ) : null}
            {correction && item.kind !== "order" ? (
              <View style={styles.correctBox}>
                <Text style={styles.correctQ}>{item.kind === "tf" ? "الصواب" : item.kind === "arrange" && !wasRight ? "الترتيب الصحيح" : "النص"}</Text>
                {item.kind === "write" ? (
                  <Text style={styles.correctA}>
                    {correction.split("___")[0]}
                    <Text style={styles.filled}>{item.ch.answers[0]}</Text>
                    {correction.split("___")[1]}
                  </Text>
                ) : (
                  <Text style={styles.correctA}>{correction}</Text>
                )}
              </View>
            ) : null}
            <View style={styles.sourceRow}>
              {sourceKinds.map((k) => (
                <Text key={k} style={styles.kind}>
                  {KIND_LABEL[k]}
                </Text>
              ))}
            </View>
            <Text style={styles.sourceText}>المصدر: {source}</Text>
            <PressableScale onPress={next} style={styles.primaryBtn} accessibilityLabel="التالي">
              <Text style={styles.primaryText}>{index + 1 < items.length ? "التالي" : "إتمام المرحلة"}</Text>
              <Ionicons name="arrow-back" size={16} color="#fff" />
            </PressableScale>
          </FadeInView>
        ) : null}
      </ScrollView>
    </View>
  );
};

/* ---------- انتهت القلوب ---------- */
const NoHearts: React.FC<{ onExit: () => void }> = ({ onExit }) => (
  <View style={styles.center}>
    <Ionicons name="heart-dislike" size={54} color="#c25953" />
    <Text style={styles.resultTitle}>انتهت قلوبك لليوم</Text>
    <Text style={styles.centerText}>تتعبّى القلوب غداً إن شاء الله، وترجع للمحطة من أولها. إلى ذلك الحين تقدر تراجع المحطات اللي أتممتها.</Text>
    <PressableScale onPress={onExit} style={styles.primaryBtn} accessibilityLabel="العودة إلى الخريطة">
      <Ionicons name="map" size={16} color="#fff" />
      <Text style={styles.primaryText}>العودة إلى الخريطة</Text>
    </PressableScale>
  </View>
);

/* ---------- الختام بعد محطة الوفاة (بدل الاحتفال) ---------- */
const Closing: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { incrementSalawat } = useUserActions();
  const [count, setCount] = useState(0);
  return (
    <ScrollView contentContainerStyle={styles.closing}>
      <FadeInView duration={900}>
        <Text style={styles.ayah}>﴿{SEERAH_CLOSING.ayah}﴾</Text>
        <Text style={styles.ref}>[{SEERAH_CLOSING.ayahRef}]</Text>
      </FadeInView>
      <FadeInView delay={500} duration={900} style={styles.cardPaper}>
        <Text style={styles.salawat}>{SEERAH_CLOSING.salawat}</Text>
        <Text style={styles.ref}>[{SEERAH_CLOSING.salawatRef}]</Text>
      </FadeInView>
      <FadeInView delay={1000} duration={900}>
        <Text style={styles.closingLine}>{SEERAH_CLOSING.line}</Text>
        <Text style={styles.ayah2}>﴿{SEERAH_CLOSING.ayah2}﴾</Text>
        <Text style={styles.ref}>[{SEERAH_CLOSING.ayah2Ref}]</Text>
      </FadeInView>
      <FadeInView delay={1400}>
        <PressableScale
          onPress={() => {
            incrementSalawat();
            setCount((c) => c + 1);
          }}
          style={styles.salawatBtn}
          accessibilityLabel="صلِّ عليه ﷺ"
        >
          <Text style={styles.salawatBtnText}>صلِّ عليه ﷺ</Text>
          {count > 0 ? <Text style={styles.salawatCount}>{ar(count)}</Text> : null}
        </PressableScale>
        <PressableScale onPress={onExit} haptic={false} style={styles.linkBtn} accessibilityLabel="العودة إلى الخريطة">
          <Text style={styles.linkText}>العودة إلى الخريطة</Text>
        </PressableScale>
      </FadeInView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: P.paperLight, borderWidth: 1, borderColor: P.edge, alignItems: "center", justifyContent: "center" },
  topTitle: { fontFamily: FONTS.quranBold, fontSize: 17, color: P.ink, textAlign: "right", fontWeight: "700" },
  dots: { flexDirection: "row-reverse", gap: 5, marginTop: 6 },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: P.paperDark },
  dotDone: { backgroundColor: "#b58525" },
  dotNow: { backgroundColor: "#351e08" },
  calmTag: { fontFamily: FONTS.semiBold, fontSize: 12, color: P.inkSoft, backgroundColor: P.paperLight, borderWidth: 1, borderColor: P.edge, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  timerTrack: { height: 4, marginHorizontal: 16, borderRadius: 2, backgroundColor: P.paperDark, overflow: "hidden" },
  timerFill: { height: 4, backgroundColor: "#b58525", transformOrigin: "right" },

  body: { padding: 16, paddingBottom: 40 },
  qMeta: { flexDirection: "row-reverse", alignItems: "center", gap: 8, marginBottom: 8 },
  qCount: { fontFamily: FONTS.regular, fontSize: 12, color: P.inkMuted, textAlign: "right" },
  metaPill: { fontFamily: FONTS.semiBold, fontSize: 11, color: P.inkSoft, backgroundColor: P.paperLight, borderWidth: 1, borderColor: P.edge, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: "hidden" },
  tfRow: { flexDirection: "row-reverse", gap: 12 },
  tfBtn: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: "#fffaf0", borderWidth: 1.5, borderColor: P.edge, borderRadius: 16, paddingVertical: 20 },
  tfText: { fontFamily: FONTS.quranBold, fontSize: 20, color: P.ink, fontWeight: "700" },
  orderPicked: { borderColor: "#b58525", backgroundColor: "#fbf3df" },
  orderNum: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: P.edge, alignItems: "center", justifyContent: "center" },
  orderNumOn: { backgroundColor: "#b58525", borderColor: "#b58525" },
  orderNumText: { fontFamily: FONTS.bold, fontSize: 13, color: P.inkSoft, fontWeight: "700" },
  btnOff: { opacity: 0.45 },
  input: {
    backgroundColor: "#fffaf0",
    borderWidth: 1.5,
    borderColor: P.edge,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: FONTS.quranBold,
    fontSize: 20,
    color: P.ink,
    textAlign: "right",
    writingDirection: "rtl",
  },
  inputGood: { borderColor: "#85601b", backgroundColor: "#f6ead0" },
  inputBad: { borderColor: "#e3b9b4", backgroundColor: "#fbeaea" },
  filled: { color: "#8a5a12", textDecorationLine: "underline" },
  buildBox: {
    minHeight: 64,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: P.edge,
    backgroundColor: P.paperLight,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    justifyContent: "center",
  },
  buildText: { fontFamily: FONTS.quranBold, fontSize: 16, lineHeight: 28, color: P.ink, textAlign: "right", fontWeight: "700" },
  buildEmpty: { fontFamily: FONTS.regular, fontSize: 13, color: P.lockedInk, fontWeight: "400" },
  hint: { fontFamily: FONTS.regular, fontSize: 12, color: P.inkMuted, textAlign: "right", marginTop: 8 },
  correctBox: { marginTop: 10, backgroundColor: P.paper, borderRadius: 12, borderWidth: 1, borderColor: P.edge, padding: 12 },
  correctQ: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 22, color: P.inkMuted, textAlign: "right" },
  correctA: { fontFamily: FONTS.quranBold, fontSize: 16, lineHeight: 28, color: P.ink, textAlign: "right", fontWeight: "700", marginTop: 2 },
  correction: { fontFamily: FONTS.quranRegular, fontSize: 15, lineHeight: 26, color: P.ink, textAlign: "right", marginTop: 8 },
  qPaper: { backgroundColor: P.paperLight, borderRadius: 18, borderWidth: 1.5, borderColor: P.edge, padding: 18, marginBottom: 14 },
  qText: { fontFamily: FONTS.quranBold, fontSize: 19, lineHeight: 32, color: P.ink, textAlign: "right", fontWeight: "700" },
  option: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: "#fffaf0",
    borderWidth: 1.5,
    borderColor: P.edge,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
  },
  optionGood: { backgroundColor: "#85601b", borderColor: "#85601b" },
  optionBad: { backgroundColor: "#fbeaea", borderColor: "#f3cfcf" },
  optionCalmGood: { backgroundColor: P.paperDark, borderColor: P.inkMuted },
  optionCalmBad: { borderColor: P.edge },
  optionDim: { opacity: 0.55 },
  optionText: { flex: 1, fontFamily: FONTS.quranRegular, fontSize: 16, lineHeight: 26, color: P.ink, textAlign: "right" },
  optionTextOn: { color: "#fff" },

  feedback: { marginTop: 6, backgroundColor: P.paperLight, borderRadius: 16, borderWidth: 1, borderColor: P.edge, padding: 16 },
  feedbackTitle: { fontFamily: FONTS.bold, fontSize: 15, color: "#85601b", textAlign: "right", fontWeight: "700" },
  feedbackBad: { color: "#a33a2a" },
  sourceRow: { flexDirection: "row-reverse", gap: 6, marginTop: 10 },
  kind: { fontFamily: FONTS.semiBold, fontSize: 11, color: P.inkSoft, backgroundColor: P.paper, borderWidth: 1, borderColor: P.edge, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: "hidden" },
  sourceText: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 22, color: P.inkSoft, textAlign: "right", marginTop: 8 },
  primaryBtn: { marginTop: 16, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#351e08", borderRadius: 14, paddingVertical: 14 },
  primaryText: { fontFamily: FONTS.bold, fontSize: 15, color: "#fff", fontWeight: "700" },

  resultWrap: { padding: 20, paddingBottom: 40, alignItems: "stretch" },
  resultSeal: { alignSelf: "center", width: 78, height: 78, borderRadius: 39, backgroundColor: "#b58525", alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: P.paperLight, marginTop: 16 },
  resultKicker: { fontFamily: FONTS.regular, fontSize: 13, color: P.inkMuted, textAlign: "center", marginTop: 12 },
  resultTitle: { fontFamily: FONTS.quranBold, fontSize: 24, color: P.ink, textAlign: "center", marginTop: 4, fontWeight: "700" },
  resultScore: { fontFamily: FONTS.semiBold, fontSize: 15, color: P.inkSoft, textAlign: "center", marginTop: 8 },
  resultPoints: { fontFamily: FONTS.bold, fontSize: 18, color: "#85601b", textAlign: "center", marginTop: 4, fontWeight: "700" },
  resultNext: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 22, color: P.inkSoft, textAlign: "center", marginTop: 10 },
  cardPaper: { marginTop: 18, backgroundColor: P.paperLight, borderRadius: 18, borderWidth: 1.5, borderColor: P.edge, padding: 18 },
  cardLabel: { fontFamily: FONTS.semiBold, fontSize: 12, color: P.inkMuted, textAlign: "right", marginBottom: 6 },
  cardText: { fontFamily: FONTS.quranRegular, fontSize: 17, lineHeight: 30, color: P.ink, textAlign: "right" },
  newBadge: { marginTop: 12, flexDirection: "row-reverse", alignItems: "center", gap: 12, backgroundColor: "#b58525", borderRadius: 16, padding: 14 },
  newBadgeTitle: { fontFamily: FONTS.bold, fontSize: 15, color: "#fff", textAlign: "right", fontWeight: "700" },
  newBadgeDesc: { fontFamily: FONTS.regular, fontSize: 12, color: "#fdf3dc", textAlign: "right", marginTop: 2 },

  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 8 },
  centerText: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 24, color: P.inkSoft, textAlign: "center" },

  closing: { padding: 24, paddingTop: 40, paddingBottom: 50 },
  ayah: { fontFamily: FONTS.quranBold, fontSize: 22, lineHeight: 44, color: P.ink, textAlign: "center" },
  ayah2: { fontFamily: FONTS.quranBold, fontSize: 19, lineHeight: 36, color: P.ink, textAlign: "center", marginTop: 6 },
  ref: { fontFamily: FONTS.regular, fontSize: 12, color: P.inkMuted, textAlign: "center", marginTop: 6 },
  salawat: { fontFamily: FONTS.quranRegular, fontSize: 17, lineHeight: 34, color: P.ink, textAlign: "center" },
  closingLine: { fontFamily: FONTS.quranBold, fontSize: 18, color: "#85601b", textAlign: "center", marginTop: 26, fontWeight: "700" },
  salawatBtn: { marginTop: 28, alignSelf: "center", flexDirection: "row-reverse", alignItems: "center", gap: 10, backgroundColor: "#351e08", borderRadius: 999, paddingHorizontal: 30, paddingVertical: 15, borderWidth: 2, borderColor: "#d7ad41" },
  salawatBtnText: { fontFamily: FONTS.quranBold, fontSize: 18, color: "#fff", fontWeight: "700" },
  salawatCount: { fontFamily: FONTS.bold, fontSize: 14, color: "#351e08", backgroundColor: "#f3d48a", paddingHorizontal: 9, paddingVertical: 2, borderRadius: 999, overflow: "hidden" },
  linkBtn: { alignSelf: "center", marginTop: 14, padding: 8 },
  linkText: { fontFamily: FONTS.semiBold, fontSize: 14, color: P.inkSoft, textDecorationLine: "underline" },
});
