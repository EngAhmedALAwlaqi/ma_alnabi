/**
 * الحساب المحلي — كل بيانات المستخدم تُحفظ على الجهاز (AsyncStorage).
 * لا يوجد أي اتصال بباك إند. عند إضافة الباك إند لاحقاً تصبح هذه الحالة
 * مصدر المزامنة نفسه.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const STORAGE_KEY = "maa-alnabi:user:v1";

export interface SavedHadith {
  id: string;
  text: string;
  narrator?: string;
  source?: string;
  savedAt: string;
}

/** محتوى اليوم القابل للقراءة */
export type ReadItem = "hadith" | "verse" | "name" | "sunnah";
export const READ_ITEMS: ReadItem[] = ["hadith", "verse", "name", "sunnah"];
export const READ_LABELS: Record<ReadItem, string> = {
  hadith: "حديث اليوم",
  verse: "آية اليوم",
  name: "اسم من أسماء الله",
  sunnah: "السنة المهجورة",
};
export const READ_POINTS = 2;
export const READ_ALL_BONUS = 5;

export interface UserState {
  version: 1;
  onboarded: boolean;
  name: string;
  /** معلوماتي: الاسم فقط (email وphone ملغيان، يبقيان فارغين). name = الاسم الأول للعرض */
  profile: { firstName: string; lastName: string; email: string; phone: string };
  createdAt: string;
  points: number;
  salawatTotal: number;
  salawatGoal: number;
  tasbihTotal: number;
  daily: {
    date: string;
    salawat: number;
    sunnah: number[];
    quizAnswered: boolean;
    quizCorrect: boolean;
    /** ما قرأه اليوم من محتوى اليوم */
    read: ReadItem[];
    /** حديث اليوم: رقم الحديث التالي في رحلة ختم رياض الصالحين (يثبت طوال اليوم) */
    hadithN: number;
  };
  streak: { count: number; best: number; lastActiveDate: string | null };
  savedHadiths: SavedHadith[];
  /** سجل الأيام (آخر ٦٠ يوماً): عدد الصلوات والطاعات في كل يوم */
  log: Record<string, { salawat: number; tasks: number }>;
  /** أرقام أسماء الله الحسنى المحفوظة */
  savedNames: number[];
  riyadh: {
    /** نسخة بيانات الكتاب: ٣ = طبعة IslamEnc المشكولة بالأبواب (رقم الكتاب ← أرقام الأحاديث المقروءة ١..١٨٩٦) */
    dataVersion: number;
    /** bookId -> hadith numbers marked as read */
    read: Record<string, number[]>;
    completed: number[];
    lastChapterId: number | null;
    /** آخر حديث سجّل قراءته (من أي كتاب): منه يكمل حديث اليوم */
    lastRead: number | null;
    reminderEnabled: boolean;
    /** موعد تذكير القراءة اليومي */
    reminderHour: number;
    reminderMinute: number;
  };
  /** درب السيرة: المراحل المنجزة، والقلوب (٣ تتجدد يومياً) */
  seerah: {
    /** نسخة البيانات: ٢ = ٣٠ محطة بثلاث مراحل */
    v: 2;
    /** المراحل المنجزة بصيغة "key:stage" (stage من ١ إلى ٣)، والمحطة تُعدّ منجزة بعد المرحلة الثالثة */
    nodes: string[];
    /** مفاتيح المحطات اللي أُنجزت فيها مرحلة بلا أي خطأ */
    perfect: string[];
    hearts: number;
    heartsDate: string;
  };
  settings: {
    salawatReminder: boolean;
    /** كل كم ساعة يُذكَّر بالصلاة على النبي ﷺ (بين ٨ص و١٠م)؛ ٠٫٥ = كل نص ساعة */
    salawatInterval: 0.5 | 1 | 2 | 3 | 4;
    adhkarReminder: boolean;
    morningHour: number;
    eveningHour: number;
    fridayReminder: boolean;
    /** تذكير ورد المعرفة (مرتين يومياً بحد أقصى، يُلغى بعد القراءة) */
    readingReminder: boolean;
    /** تذكير صلاة الضحى */
    duhaReminder: boolean;
    duhaHour: number;
    /** تذكير صلاة الوتر — الوقت بالدقائق من منتصف الليل (مثلاً ٦٠ = ١:٠٠ ص) */
    witrReminder: boolean;
    witrTime: number;
    haptics: boolean;
    fontScale: number;
  };
}

/* ---------- تواريخ ---------- */
export const todayKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const yesterdayKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
};

export const RIYADH_LAST = 1896;

/* ---------- درب السيرة ---------- */
export const SEERAH_HEARTS = 3;
/** نقاط كل إجابة صحيحة، ومكافأة أول إتمام لكل مرحلة (والمرحلة الأخيرة تكمل المحطة، والكبيرة أكثر) */
export const SEERAH_CORRECT_POINTS = 3;
export const SEERAH_STAGE_POINTS = 10;
export const SEERAH_STATION_POINTS = 15;
export const SEERAH_BIG_STATION_POINTS = 20;
/** قبل إضافة «النبذة»: أي محطة بدأها المستخدم نعتبر نبذتها مقروءة، عشان ما يرجع لورا */
const withIntros = (nodes: string[]) => {
  const out = new Set(nodes);
  for (const id of nodes) out.add(`${id.split(":")[0]}:0`);
  return [...out];
};

const freshSeerah = (): UserState["seerah"] => ({ v: 2, nodes: [], perfect: [], hearts: SEERAH_HEARTS, heartsDate: todayKey() });

/**
 * الحديث التالي في رحلة الختم: أول حديث غير مقروء بترتيب الكتاب (الأصغر رقماً)،
 * فالحديث اللي فات ولم يُقرأ له الأولوية حتى لو قرأ أحاديث بعده من كتاب آخر.
 * وإن ختم الكتاب يبدأ من جديد. أرقام الأحاديث متصلة ١..١٨٩٦ فلا نحتاج تحميل نص الكتاب.
 */
export function nextRiyadhHadith(riyadh: UserState["riyadh"]): number {
  const readSet = new Set<number>();
  for (const list of Object.values(riyadh.read)) for (const n of list) readSet.add(n);
  for (let n = 1; n <= RIYADH_LAST; n++) if (!readSet.has(n)) return n;
  return 1;
}

const freshDaily = (riyadh?: UserState["riyadh"]): UserState["daily"] => ({
  date: todayKey(),
  salawat: 0,
  sunnah: [],
  quizAnswered: false,
  quizCorrect: false,
  read: [],
  hadithN: riyadh ? nextRiyadhHadith(riyadh) : 1,
});

const RIYADH_DATA_VERSION = 3;

export const createInitialState = (): UserState => ({
  version: 1,
  onboarded: false,
  name: "",
  profile: { firstName: "", lastName: "", email: "", phone: "" },
  createdAt: new Date().toISOString(),
  points: 0,
  salawatTotal: 0,
  salawatGoal: 100,
  tasbihTotal: 0,
  daily: freshDaily(),
  streak: { count: 0, best: 0, lastActiveDate: null },
  savedHadiths: [],
  log: {},
  savedNames: [],
  riyadh: {
    dataVersion: RIYADH_DATA_VERSION,
    read: {},
    completed: [],
    lastChapterId: null,
    lastRead: null,
    reminderEnabled: true,
    reminderHour: 21,
    reminderMinute: 0,
  },
  seerah: freshSeerah(),
  settings: {
    salawatReminder: true,
    salawatInterval: 2,
    adhkarReminder: true,
    morningHour: 6,
    eveningHour: 17,
    fridayReminder: true,
    readingReminder: true,
    duhaReminder: true,
    duhaHour: 10,
    witrReminder: true,
    witrTime: 60,
    haptics: true,
    fontScale: 1,
  },
});

/** يدمج الحالة المحفوظة مع الافتراضية (لو أضفنا حقولاً جديدة لاحقاً) ويصفّر اليومي */
const normalize = (raw: Partial<UserState> | null): UserState => {
  const base = createInitialState();
  if (!raw) return base;
  const merged: UserState = {
    ...base,
    ...raw,
    // حديث اليوم يُحسب من التقدم المحفوظ (٠ = لم يُحسب بعد، فيحسبه rollDay)
    daily: { ...base.daily, ...raw.daily, hadithN: raw.daily?.hadithN ?? 0 },
    streak: { ...base.streak, ...raw.streak },
    riyadh:
      raw.riyadh?.dataVersion === RIYADH_DATA_VERSION
        ? { ...base.riyadh, ...raw.riyadh }
        : // تقدم البيانات التجريبية القديمة لا يطابق أرقام الكتاب الكامل، فنبدأ من جديد ونبقي إعدادات التذكير
          {
            ...base.riyadh,
            reminderEnabled: raw.riyadh?.reminderEnabled ?? base.riyadh.reminderEnabled,
            reminderHour: raw.riyadh?.reminderHour ?? base.riyadh.reminderHour,
            reminderMinute: raw.riyadh?.reminderMinute ?? base.riyadh.reminderMinute,
          },
    // تقدم النسخة القديمة (١٨ محطة بمرحلة واحدة) ما يطابق الدرب الجديد، فنبدأ من جديد ونبقي قلوب اليوم
    seerah:
      raw.seerah?.v === 2
        ? { ...base.seerah, ...raw.seerah, nodes: withIntros(raw.seerah.nodes ?? []) }
        : { ...base.seerah, hearts: raw.seerah?.hearts ?? base.seerah.hearts, heartsDate: raw.seerah?.heartsDate ?? base.seerah.heartsDate },
    // الحسابات القديمة: الاسم الأول = الاسم المحفوظ
    // البريد والجوال أُلغيا (لا حسابات)، فنمسح أي قيمة قديمة منهما
    profile: { ...base.profile, firstName: raw.name ?? "", ...raw.profile, email: "", phone: "" },
    settings: { ...base.settings, ...raw.settings },
    savedHadiths: raw.savedHadiths ?? [],
    log: raw.log ?? {},
    savedNames: raw.savedNames ?? [],
  };
  // بيانات المبارزات القديمة (أُزيلت مع درب السيرة) لا نبقيها في الحفظ
  delete (merged as UserState & { challenges?: unknown }).challenges;
  return rollDay(merged);
};

/** يصفّر بيانات اليوم إذا تغيّر التاريخ، ويقطع السلسلة إذا فات يوم */
const rollDay = (s: UserState): UserState => {
  const today = todayKey();
  let next = s;
  if (s.daily.date !== today) next = { ...next, daily: freshDaily(s.riyadh) };
  // القلوب تتعبّى مرة في اليوم فقط
  if (s.seerah.heartsDate !== today) next = { ...next, seerah: { ...next.seerah, hearts: SEERAH_HEARTS, heartsDate: today } };
  if (!next.daily.hadithN) next = { ...next, daily: { ...next.daily, hadithN: nextRiyadhHadith(s.riyadh) } };
  const last = s.streak.lastActiveDate;
  if (last && last !== today && last !== yesterdayKey() && s.streak.count !== 0) {
    next = { ...next, streak: { ...next.streak, count: 0 } };
  }
  return next;
};

/** تسجيل نشاط اليوم لحساب الأيام المتتالية */
const touchStreak = (s: UserState): UserState => {
  const today = todayKey();
  if (s.streak.lastActiveDate === today) return s;
  const count = s.streak.lastActiveDate === yesterdayKey() ? s.streak.count + 1 : 1;
  return {
    ...s,
    streak: { count, best: Math.max(count, s.streak.best), lastActiveDate: today },
  };
};

/** يحدّث سجل اليوم من بيانات اليوم، ويحذف ما هو أقدم من ٦٠ يوماً */
const LOG_DAYS = 60;
const withLog = (s: UserState): UserState => {
  const entry = {
    salawat: s.daily.salawat,
    tasks: s.daily.sunnah.length + (s.daily.quizAnswered ? 1 : 0) + (s.daily.read?.length ?? 0),
  };
  const prev = s.log[s.daily.date];
  if (prev && prev.salawat === entry.salawat && prev.tasks === entry.tasks) return s;
  const log = { ...s.log, [s.daily.date]: entry };
  const keys = Object.keys(log).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - LOG_DAYS))) delete log[k];
  return { ...s, log };
};

/* ---------- الرتب والمستويات ----------
 * الرتبة تتبع مجموع النقاط (سلّم من ٩ درجات)، والمستوى كل ٢٠٠ نقطة.
 * المستخدم النشيط يجمع تقريباً ٥٠ إلى ١٠٠ نقطة يومياً، فالرتبة الأخيرة تحتاج شهوراً من الاستمرار.
 */
export interface Rank {
  min: number;
  title: string;
  icon: string;
  desc: string;
}
export const RANKS: Rank[] = [
  { min: 0, title: "السائر في الطريق", icon: "leaf-outline", desc: "أول خطوة في رحلتك مع هدي النبي ﷺ." },
  { min: 150, title: "طالب علم", icon: "book-outline", desc: "صرت تقرأ من سنته وسيرته ﷺ كل يوم." },
  { min: 400, title: "مُحبّ للسنة", icon: "heart-outline", desc: "تعرّفت على سننه، وبدأت تحرص عليها." },
  { min: 800, title: "متّبع للهدي", icon: "footsteps-outline", desc: "السنن صارت جزءاً من يومك." },
  { min: 1500, title: "قارئ السيرة", icon: "library-outline", desc: "قطعت شوطاً في سيرته ﷺ وأحاديثه." },
  { min: 2500, title: "رفيق الدرب", icon: "compass-outline", desc: "استمرارك هو سرّ تقدّمك." },
  { min: 4000, title: "مستمسك بالسنة", icon: "shield-checkmark-outline", desc: "ثبات يومي على الورد والذكر." },
  { min: 6000, title: "فارس السيرة", icon: "ribbon-outline", desc: "أتقنت الدرب وعرفت تفاصيله." },
  { min: 9000, title: "سفير السنة", icon: "star-outline", desc: "أعلى رتبة في التطبيق، فشارك الخير مع غيرك." },
];
const POINTS_PER_LEVEL = 200;

export const getLevelInfo = (points: number) => {
  const level = Math.floor(points / POINTS_PER_LEVEL) + 1;
  const into = points % POINTS_PER_LEVEL;
  let rankIndex = 0;
  RANKS.forEach((r, i) => {
    if (points >= r.min) rankIndex = i;
  });
  const rank = RANKS[rankIndex];
  return {
    level,
    rank: rank.title,
    rankIndex,
    progress: into / POINTS_PER_LEVEL,
    remaining: POINTS_PER_LEVEL - into,
  };
};

/* ---------- السياق ---------- */
interface UserContextValue {
  hydrated: boolean;
  state: UserState;
  displayName: string;
  setName: (name: string) => void;
  updateProfile: (patch: Partial<UserState["profile"]>) => void;
  completeOnboarding: (name: string) => void;
  addPoints: (n: number) => void;
  incrementSalawat: () => void;
  setSalawatGoal: (goal: number) => void;
  toggleSunnah: (id: number) => void;
  answerQuiz: (correct: boolean, reward: number) => void;
  /** يسجّل قراءة عنصر من محتوى اليوم ويرجع true إذا اكتمل الورد بهذه القراءة */
  markRead: (item: ReadItem) => boolean;
  addTasbih: (n?: number) => void;
  toggleSavedHadith: (h: Omit<SavedHadith, "savedAt">) => boolean;
  isHadithSaved: (id: string) => boolean;
  toggleSavedName: (id: number) => void;
  toggleHadithRead: (chapterId: number, hadithId: number) => void;
  completeChapter: (chapterId: number, hadithIds: number[]) => void;
  setLastChapter: (chapterId: number) => void;
  updateRiyadh: (patch: Partial<Pick<UserState["riyadh"], "reminderEnabled" | "reminderHour" | "reminderMinute">>) => void;
  /** إجابة في درب السيرة: الصحيحة تعطي نقاطاً (إن لم تكن مراجعة)، والخاطئة تنقص قلباً (إلا في المحطة الهادئة) */
  seerahAnswer: (correct: boolean, opts: { review: boolean; calm: boolean }) => void;
  /** إتمام مرحلة (node = "key:stage"): أول مرة يضيف مكافأتها، و perfectKey لو ما فيها أي خطأ */
  completeSeerahStage: (node: string, bonus: number, perfectKey: string | null) => void;
  /** قرأ نبذة المحطة: تنفتح أول مرحلة أسئلة */
  completeSeerahIntro: (stationKey: string) => void;
  /** للتجربة في وضع التطوير فقط: يرجّع قلوب اليوم كاملة */
  refillSeerahHearts: () => void;
  updateSettings: (patch: Partial<UserState["settings"]>) => void;
  resetAll: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** لو تعذّرت قراءة الحفظ من الجهاز نوقف الحفظ في هذه الجلسة، حتى لا نكتب حساباً فاضياً فوق بيانات المستخدم */
  const saveBlocked = useRef(false);

  // تحميل البيانات من الجهاز
  useEffect(() => {
    let alive = true;
    const read = () => AsyncStorage.getItem(STORAGE_KEY);
    read()
      .catch(() => read()) // محاولة ثانية قبل الاستسلام
      .then(
        (json) => {
          if (!alive) return;
          let next: UserState;
          try {
            next = normalize(json ? JSON.parse(json) : null);
          } catch {
            // بيانات تالفة: نحتفظ بنسخة منها قبل البدء من جديد، فلا تضيع نهائياً
            if (json) AsyncStorage.setItem(`${STORAGE_KEY}:backup:${Date.now()}`, json).catch(() => {});
            next = createInitialState();
          }
          setState(next);
        },
        () => {
          saveBlocked.current = true;
        }
      )
      .finally(() => alive && setHydrated(true));
    return () => {
      alive = false;
    };
  }, []);

  const stateRef = useRef(state);
  const persist = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    if (saveBlocked.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current)).catch(() => {});
  }, []);

  // الحفظ التلقائي (مع تأخير بسيط لتجميع التغييرات)
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(persist, 250);
  }, [state, hydrated, persist]);

  // عند خروج المستخدم من التطبيق نحفظ فوراً ما لم يُحفظ بعد
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active" && saveTimer.current) persist();
    });
    return () => sub.remove();
  }, [persist]);

  const update = useCallback((fn: (s: UserState) => UserState) => {
    setState((prev) => withLog(fn(rollDay(prev))));
  }, []);

  // مخزن خارجي للاشتراك الانتقائي (useUserSelector): المكوّن يُعاد رسمه فقط إذا تغيّر الجزء الذي يقرؤه
  const listeners = useRef(new Set<() => void>());
  useEffect(() => {
    stateRef.current = state;
    listeners.current.forEach((l) => l());
  }, [state]);
  const store = useMemo<UserStoreApi>(
    () => ({
      getState: () => stateRef.current,
      subscribe: (l: () => void) => {
        listeners.current.add(l);
        return () => listeners.current.delete(l);
      },
    }),
    []
  );

  const setName = useCallback(
    (name: string) => update((s) => ({ ...s, name: name.trim(), profile: { ...s.profile, firstName: name.trim() } })),
    [update]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserState["profile"]>) =>
      update((s) => {
        const profile = { ...s.profile, ...patch };
        return { ...s, profile, name: profile.firstName.trim() || s.name };
      }),
    [update]
  );

  const completeOnboarding = useCallback(
    (name: string) =>
      update((s) => touchStreak({ ...s, name: name.trim(), profile: { ...s.profile, firstName: name.trim() }, onboarded: true })),
    [update]
  );

  const addPoints = useCallback(
    (n: number) => update((s) => ({ ...s, points: Math.max(0, s.points + n) })),
    [update]
  );

  const incrementSalawat = useCallback(
    () =>
      update((s) => {
        const salawat = s.daily.salawat + 1;
        return touchStreak({
          ...s,
          salawatTotal: s.salawatTotal + 1,
          points: s.points + (salawat % 5 === 0 ? 1 : 0),
          daily: { ...s.daily, salawat },
        });
      }),
    [update]
  );

  const setSalawatGoal = useCallback(
    (goal: number) => update((s) => ({ ...s, salawatGoal: goal })),
    [update]
  );

  const toggleSunnah = useCallback(
    (id: number) =>
      update((s) => {
        const has = s.daily.sunnah.includes(id);
        const sunnah = has ? s.daily.sunnah.filter((x) => x !== id) : [...s.daily.sunnah, id];
        const next = { ...s, daily: { ...s.daily, sunnah } };
        return has ? next : touchStreak(next);
      }),
    [update]
  );

  const markRead = useCallback(
    (item: ReadItem) => {
      const current = stateRef.current.daily;
      const alreadyToday = current.date === todayKey() && current.read.includes(item);
      if (alreadyToday) return false;
      const completes = current.date === todayKey() && READ_ITEMS.every((r) => r === item || current.read.includes(r));
      update((s) => {
        if (s.daily.read.includes(item)) return s;
        const read = [...s.daily.read, item];
        const done = READ_ITEMS.every((r) => read.includes(r));
        return touchStreak({
          ...s,
          points: s.points + READ_POINTS + (done ? READ_ALL_BONUS : 0),
          daily: { ...s.daily, read },
        });
      });
      return completes;
    },
    [update]
  );

  const answerQuiz = useCallback(
    (correct: boolean, reward: number) =>
      update((s) => {
        if (s.daily.quizAnswered) return s;
        return touchStreak({
          ...s,
          points: s.points + (correct ? reward : 0),
          daily: { ...s.daily, quizAnswered: true, quizCorrect: correct },
        });
      }),
    [update]
  );

  const addTasbih = useCallback(
    (n = 1) => update((s) => ({ ...s, tasbihTotal: s.tasbihTotal + n })),
    [update]
  );

  const isHadithSaved = useCallback(
    (id: string) => state.savedHadiths.some((h) => h.id === id),
    [state.savedHadiths]
  );

  const toggleSavedHadith = useCallback(
    (h: Omit<SavedHadith, "savedAt">) => {
      const willSave = !stateRef.current.savedHadiths.some((x) => x.id === h.id);
      update((s) => ({
        ...s,
        savedHadiths: willSave
          ? [{ ...h, savedAt: new Date().toISOString() }, ...s.savedHadiths.filter((x) => x.id !== h.id)]
          : s.savedHadiths.filter((x) => x.id !== h.id),
      }));
      return willSave;
    },
    [update]
  );

  const toggleSavedName = useCallback(
    (id: number) =>
      update((s) => ({
        ...s,
        savedNames: s.savedNames.includes(id) ? s.savedNames.filter((x) => x !== id) : [...s.savedNames, id],
      })),
    [update]
  );

  const toggleHadithRead = useCallback(
    (chapterId: number, hadithId: number) =>
      update((s) => {
        const key = String(chapterId);
        const list = s.riyadh.read[key] ?? [];
        const has = list.includes(hadithId);
        const nextList = has ? list.filter((x) => x !== hadithId) : [...list, hadithId];
        const next = {
          ...s,
          riyadh: {
            ...s.riyadh,
            lastChapterId: chapterId,
            lastRead: has ? s.riyadh.lastRead : hadithId,
            read: { ...s.riyadh.read, [key]: nextList },
            completed: has ? s.riyadh.completed.filter((c) => c !== chapterId) : s.riyadh.completed,
          },
        };
        return has ? next : touchStreak(next);
      }),
    [update]
  );

  const completeChapter = useCallback(
    (chapterId: number, hadithIds: number[]) =>
      update((s) => {
        if (s.riyadh.completed.includes(chapterId)) return s;
        return touchStreak({
          ...s,
          points: s.points + 20,
          riyadh: {
            ...s.riyadh,
            lastChapterId: chapterId,
            lastRead: hadithIds.length ? Math.max(...hadithIds) : s.riyadh.lastRead,
            read: { ...s.riyadh.read, [String(chapterId)]: hadithIds },
            completed: [...s.riyadh.completed, chapterId],
          },
        });
      }),
    [update]
  );

  const setLastChapter = useCallback(
    (chapterId: number) => update((s) => ({ ...s, riyadh: { ...s.riyadh, lastChapterId: chapterId } })),
    [update]
  );

  const updateRiyadh = useCallback(
    (patch: Partial<Pick<UserState["riyadh"], "reminderEnabled" | "reminderHour" | "reminderMinute">>) =>
      update((s) => ({ ...s, riyadh: { ...s.riyadh, ...patch } })),
    [update]
  );

  const seerahAnswer = useCallback(
    (correct: boolean, { review, calm }: { review: boolean; calm: boolean }) =>
      update((s) => {
        if (correct) return review ? s : touchStreak({ ...s, points: s.points + SEERAH_CORRECT_POINTS });
        if (calm || review) return s;
        return { ...s, seerah: { ...s.seerah, hearts: Math.max(0, s.seerah.hearts - 1) } };
      }),
    [update]
  );

  const completeSeerahIntro = useCallback(
    (stationKey: string) =>
      update((s) => {
        const id = `${stationKey}:0`;
        return s.seerah.nodes.includes(id) ? s : { ...s, seerah: { ...s.seerah, nodes: [...s.seerah.nodes, id] } };
      }),
    [update]
  );

  const refillSeerahHearts = useCallback(
    () => update((s) => ({ ...s, seerah: { ...s.seerah, hearts: SEERAH_HEARTS } })),
    [update]
  );

  const completeSeerahStage = useCallback(
    (node: string, bonus: number, perfectKey: string | null) =>
      update((s) => {
        const first = !s.seerah.nodes.includes(node);
        return touchStreak({
          ...s,
          points: s.points + (first ? bonus : 0),
          seerah: {
            ...s.seerah,
            nodes: first ? [...s.seerah.nodes, node] : s.seerah.nodes,
            perfect: perfectKey && !s.seerah.perfect.includes(perfectKey) ? [...s.seerah.perfect, perfectKey] : s.seerah.perfect,
          },
        });
      }),
    [update]
  );

  const updateSettings = useCallback(
    (patch: Partial<UserState["settings"]>) =>
      update((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
    [update]
  );

  const resetAll = useCallback(() => {
    setState(createInitialState());
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  const value = useMemo<UserContextValue>(
    () => ({
      hydrated,
      state,
      displayName: state.name || "ضيف",
      setName,
      updateProfile,
      completeOnboarding,
      addPoints,
      incrementSalawat,
      setSalawatGoal,
      toggleSunnah,
      answerQuiz,
      markRead,
      addTasbih,
      toggleSavedHadith,
      isHadithSaved,
      toggleSavedName,
      toggleHadithRead,
      completeChapter,
      setLastChapter,
      updateRiyadh,
      seerahAnswer,
      completeSeerahStage,
      refillSeerahHearts,
      completeSeerahIntro,
      updateSettings,
      resetAll,
    }),
    [
      hydrated, state, setName, updateProfile, completeOnboarding, addPoints, incrementSalawat, setSalawatGoal,
      toggleSunnah, answerQuiz, markRead, addTasbih, toggleSavedHadith, isHadithSaved, toggleSavedName, toggleHadithRead,
      completeChapter, setLastChapter, updateRiyadh, seerahAnswer, completeSeerahStage, refillSeerahHearts, completeSeerahIntro, updateSettings, resetAll,
    ]
  );

  // دوال ثابتة لا تتغير مراجعها، فمن يحتاج الدوال فقط لا يُعاد رسمه مع كل تغيير
  const actions = useMemo<UserActions>(
    () => ({
      setName, updateProfile, completeOnboarding, addPoints, incrementSalawat, setSalawatGoal, toggleSunnah, answerQuiz, markRead,
      addTasbih, toggleSavedHadith, toggleSavedName, toggleHadithRead, completeChapter, setLastChapter,
      updateRiyadh, seerahAnswer, completeSeerahStage, refillSeerahHearts, completeSeerahIntro, updateSettings, resetAll,
    }),
    [
      setName, updateProfile, completeOnboarding, addPoints, incrementSalawat, setSalawatGoal, toggleSunnah, answerQuiz, markRead,
      addTasbih, toggleSavedHadith, toggleSavedName, toggleHadithRead, completeChapter, setLastChapter,
      updateRiyadh, seerahAnswer, completeSeerahStage, refillSeerahHearts, completeSeerahIntro, updateSettings, resetAll,
    ]
  );

  return (
    <UserStoreContext.Provider value={store}>
      <UserActionsContext.Provider value={actions}>
        <UserContext.Provider value={value}>{children}</UserContext.Provider>
      </UserActionsContext.Provider>
    </UserStoreContext.Provider>
  );
}

interface UserStoreApi {
  getState: () => UserState;
  subscribe: (listener: () => void) => () => void;
}
type UserActions = Omit<UserContextValue, "hydrated" | "state" | "displayName" | "isHadithSaved">;
const UserStoreContext = createContext<UserStoreApi | null>(null);
const UserActionsContext = createContext<UserActions | null>(null);

/** يقرأ جزءاً من الحالة ويُعاد الرسم فقط عند تغيّره (أرجِع قيمة أولية أو جزءاً موجوداً، لا كائناً جديداً) */
export function useUserSelector<T>(selector: (s: UserState) => T): T {
  const store = useContext(UserStoreContext);
  if (!store) throw new Error("useUserSelector must be used inside <UserProvider>");
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
}

/** الدوال فقط (مراجع ثابتة) */
export function useUserActions(): UserActions {
  const ctx = useContext(UserActionsContext);
  if (!ctx) throw new Error("useUserActions must be used inside <UserProvider>");
  return ctx;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside <UserProvider>");
  return ctx;
}

/* ---------- التاريخ الهجري ---------- */
// المُنسِّق يُنشأ مرة واحدة على مستوى الملف (إنشاؤه مكلف)
const HIJRI_FORMAT = (() => {
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return null;
  }
})();
const HIJRI_MONTH_YEAR = (() => {
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", { month: "long", year: "numeric" });
  } catch {
    return null;
  }
})();

export function getHijriDate(d = new Date()): string {
  return HIJRI_FORMAT ? HIJRI_FORMAT.format(d) : d.toLocaleDateString("ar");
}

/** الشهر والسنة الهجرية، مثل «جمادى الآخرة ١٤٤٨ هـ» */
export function getHijriMonthYear(d = new Date()): string {
  return HIJRI_MONTH_YEAR ? HIJRI_MONTH_YEAR.format(d) : d.toLocaleDateString("ar");
}

/** رقم اليوم في السنة — لاختيار محتوى اليوم من قائمة محلية */
export function dayOfYear(d = new Date()): number {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86400000);
}
