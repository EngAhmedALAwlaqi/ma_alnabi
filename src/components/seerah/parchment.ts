/** ألوان الورق القديم لدرب السيرة (مشتقة من هوية التطبيق البنية والذهبية)، ومنطق المراحل والشارات */
import { SEERAH_STATIONS, SeerahStation } from "../../data/seerahPath";
import type { Ionicons } from "@expo/vector-icons";
import { themed } from "../../constants/theme";

const PARCHMENT_LIGHT = {
  paper: "#f2e6cb",
  paperLight: "#f8efdb",
  paperDark: "#e6d4ae",
  edge: "#cdb27e",
  ink: "#3b2004",
  inkSoft: "#6b4a22",
  inkMuted: "#8a6a42",
  route: "#8a6a42",
  stain: "#c9a86a",
  locked: "#d9c7a2",
  lockedInk: "#a08860",
  cloud: "#fbf6ea",
  cloudSoft: "#efe4cc",
  cloudLight: "#fffdf6",
  paperGlow: "#f3ead6",
  heart: "#c25953",
  gold: "#b58525",
  goldDeep: "#85601b",
  goldText: "#85601b",
  goldBright: "#d7ad41",
  goldEdge: "#d8bb7a",
  brand: "#351e08",
  calm: "#7a6a55",
  shadow: "#3b2004",
  card: "#fffaf0",
  pickedTint: "#fbf3df",
  goodTint: "#f6ead0",
  bad: "#c62828",
  badInk: "#a33a2a",
  badTint: "#fbeaea",
  badTintSoft: "#fbefe9",
  badBorder: "#e3b9b4",
  badBorderSoft: "#f3cfcf",
  filledInk: "#8a5a12",
  onGoldSoft: "#fdf3dc",
  glow: "#f3d48a",
  onGlow: "#351e08",
  backdrop: "rgba(39,20,3,0.35)",
};

/** درب السيرة في الليل: ورق داكن على ضوء خافت، بلا بنّي */
const PARCHMENT_DARK: typeof PARCHMENT_LIGHT = {
  paper: "#1c1a17",
  paperLight: "#24221e",
  paperDark: "#2b2824",
  edge: "#463f35",
  ink: "#ece5d8",
  inkSoft: "#c9bfae",
  inkMuted: "#9f9583",
  route: "#7d725f",
  stain: "#5a503e",
  locked: "#33302a",
  lockedInk: "#7a705e",
  cloud: "#22201d",
  cloudSoft: "#2c2925",
  cloudLight: "#2a2825",
  paperGlow: "#1e1c19",
  heart: "#dc8c86",
  gold: "#c9a75e",
  goldDeep: "#9c8048",
  goldText: "#d8bf85",
  goldBright: "#d6b873",
  goldEdge: "#6b5d40",
  brand: "#4a453d",
  calm: "#5e574c",
  shadow: "#000000",
  card: "#24221e",
  pickedTint: "#2e2a22",
  goodTint: "#2e2a22",
  bad: "#e57373",
  badInk: "#e88a7f",
  badTint: "#2a1c1b",
  badTintSoft: "#2a1f1e",
  badBorder: "#4a2c2a",
  badBorderSoft: "#4a2c2a",
  filledInk: "#d8bf85",
  onGoldSoft: "#fbf3e2",
  glow: "#e6cf98",
  onGlow: "#1a1814",
  backdrop: "rgba(0,0,0,0.55)",
};

export const PARCHMENT = themed(PARCHMENT_LIGHT, PARCHMENT_DARK);

type IconName = keyof typeof Ionicons.glyphMap;

/* ---------- مراحل المحطة: كل مرحلة بمعلومات جديدة وأصعب من اللي قبلها ---------- */
export type StageNo = 1 | 2 | 3;

export const STAGES: Record<StageNo, { title: string; desc: string; icon: IconName }> = {
  1: { title: "اختيارات", desc: "أسئلة اختيار سهلة", icon: "list" },
  2: { title: "صح أو خطأ", desc: "جمل بمعلومات جديدة، صحيحة أو خطأ؟", icon: "checkmark-done" },
  3: { title: "تحدّي", desc: "اكتب الكلمة بنفسك، ورتّب أجزاء الحديث، ورتّب الأحداث", icon: "create" },
};

/** نقطة المحطة الكبيرة: نبذة عن المحطة وما فيها، قبل مراحل الأسئلة */
export const INTRO = { title: "نبذة", icon: "book" as IconName };

/** ٠ = النبذة، ١-٣ = مراحل الأسئلة */
export type NodeStage = 0 | StageNo;

/** عنوان النقطة وأيقونتها */
export const nodeMeta = (stage: NodeStage) => (stage === 0 ? INTRO : STAGES[stage]);

/** مراحل المحطة المتوفرة: المحطات اللي ما انكتب محتواها بعد لها «اختيارات» بس */
export const stagesOf = (s: SeerahStation): StageNo[] =>
  s.statements.length && s.challenges.length ? [1, 2, 3] : [1];

export interface SeerahNode {
  id: string;
  station: SeerahStation;
  stage: NodeStage;
  /** ترتيبها في الدرب كله (من ٠) */
  index: number;
}

/** نقطة مرحلة أسئلة (مو نبذة) */
export type QuizNode = SeerahNode & { stage: StageNo };
export const isQuizNode = (n: SeerahNode): n is QuizNode => n.stage !== 0;

export const nodeId = (key: string, stage: NodeStage) => `${key}:${stage}`;

/** كل نقاط الخريطة بالترتيب */
export const SEERAH_NODES: SeerahNode[] = SEERAH_STATIONS.flatMap((station) =>
  ([0, ...stagesOf(station)] as NodeStage[]).map((stage) => ({ id: nodeId(station.key, stage), station, stage, index: 0 }))
).map((n, index) => ({ ...n, index }));

/** آخر مرحلة في المحطة (بإتمامها تُعدّ المحطة منجزة) */
export const lastStageOf = (s: SeerahStation): StageNo => {
  const st = stagesOf(s);
  return st[st.length - 1];
};

/** المحطات اللي خلصت كل مراحلها */
export const completedStationKeys = (nodes: string[]) =>
  SEERAH_STATIONS.filter((s) => nodes.includes(nodeId(s.key, lastStageOf(s)))).map((s) => s.key);

/** المرحلة الحالية = أول مرحلة غير منجزة بالترتيب (ما يمكن تخطي المراحل). -١ = خلص الدرب */
export const currentNodeIndex = (nodes: string[]) => SEERAH_NODES.findIndex((n) => !nodes.includes(n.id));

/* ---------- الشارات ---------- */
export interface SeerahBadge {
  id: string;
  title: string;
  desc: string;
  icon: IconName;
  earned: (doneKeys: string[], perfect: string[]) => boolean;
}

const all = (keys: string[]) => (doneKeys: string[]) => keys.every((k) => doneKeys.includes(k));
const MAKKI = SEERAH_STATIONS.slice(0, SEERAH_STATIONS.findIndex((s) => s.key === "hijra")).map((s) => s.key);

export const SEERAH_BADGES: SeerahBadge[] = [
  { id: "start", title: "بداية الدرب", desc: "أتممت محطة المولد", icon: "footsteps", earned: all(["mawlid"]) },
  { id: "makki", title: "العهد المكي", desc: "أتممت محطات مكة كلها", icon: "moon", earned: all(MAKKI) },
  { id: "hijra", title: "طريق الهجرة", desc: "أتممت الهجرة وقباء والمدينة", icon: "compass", earned: all(["hijra", "madina"]) },
  { id: "ghazawat", title: "أيام الغزوات", desc: "أتممت بدراً وأحداً والخندق", icon: "shield", earned: all(["badr", "uhud", "khandaq"]) },
  { id: "fath", title: "الفتح المبين", desc: "أتممت الحديبية وخيبر ومؤتة وفتح مكة", icon: "flag", earned: all(["hudaybiya", "khaybar", "mutah", "fath"]) },
  { id: "thabat", title: "الثبات", desc: "أتممت حنيناً وتبوك", icon: "shield-checkmark", earned: all(["hunayn", "tabuk"]) },
  { id: "perfect", title: "بلا خطأ", desc: "أتممت مرحلة دون أي خطأ", icon: "sparkles", earned: (_c, p) => p.length > 0 },
  { id: "done", title: "أتممت الدرب", desc: "أتممت المحطات الثلاثين", icon: "ribbon", earned: all(SEERAH_STATIONS.map((s) => s.key)) },
];

export const earnedBadges = (nodes: string[], perfect: string[]) => {
  const done = completedStationKeys(nodes);
  return SEERAH_BADGES.filter((b) => b.earned(done, perfect));
};
