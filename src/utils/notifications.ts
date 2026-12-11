/**
 * التذكيرات المحلية — تُجدوَل على الجهاز نفسه (بدون باك إند ولا إنترنت).
 * عند كل تغيير في الإعدادات نلغي الجدولة القديمة ونعيد بناءها من حالة الحساب.
 */
import { Linking, Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { READ_ITEMS, READ_LABELS, nextRiyadhHadith, todayKey, type UserState } from "../store/UserStore";
import { getRiyadhHadith } from "../data/riyadh";
import { toArabicNumerals } from "./arabicNumerals";

/**
 * نص تذكير رياض الصالحين: يذكر الحديث الذي يكمل منه رحلة الختم.
 * إن قرأ حديث اليوم فالتذكير يشير إلى الحديث الذي بعده (حديث الغد).
 */
function riyadhReminderBody(state: UserState): string {
  const { riyadh, daily: today, name } = state;
  const allRead = new Set(Object.values(riyadh.read).flat());
  const n = today.hadithN && !allRead.has(today.hadithN) ? today.hadithN : nextRiyadhHadith(riyadh);
  const info = getRiyadhHadith(n);
  const hello = name ? `${name}، ` : "";
  if (!info) return `${hello}دقائق قليلة مع حديث نبوي تنير يومك`;
  const where = info.chapter ? info.chapter.title : info.book.title;
  return `${hello}أكمل رحلة الختم: الحديث ${toArabicNumerals(n)} من ${where}`;
}

export type PermissionStatus = "granted" | "denied" | "undetermined" | "unsupported";

const CHANNEL_ID = "reminders";
/** قناة أندرويد خاصة بتذكير الصلاة على النبي ﷺ، لأن نغمة الإشعار في أندرويد تُحدَّد للقناة لا للإشعار */
const SALAWAT_CHANNEL_ID = "salawat";

/**
 * نغمة «صلِّ على محمد» المخصصة لتذكير الصلاة على النبي ﷺ — موقوفة حالياً (النغمة الافتراضية للجوال).
 * لإرجاعها: ضع الملف في assets/sounds، وأضفه في app.json ضمن expo-notifications (sounds)،
 * ثم اجعل CUSTOM_SOUND = !IS_EXPO_GO (النغمات المخصصة لا تعمل داخل Expo Go).
 */
const SALAWAT_SOUND = "salli_ala_muhammad.wav";
const CUSTOM_SOUND: boolean = false;
const salawatSound = (): boolean | string => (CUSTOM_SOUND ? SALAWAT_SOUND : true);
const salawatChannel = () => (CUSTOM_SOUND ? SALAWAT_CHANNEL_ID : CHANNEL_ID);
const SUPPORTED = Platform.OS !== "web";

if (SUPPORTED) {
  // إظهار التذكير حتى لو كان التطبيق مفتوحاً
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const SALAWAT_MESSAGES = [
  "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ",
  "«من صلّى عليّ صلاةً صلّى الله عليه بها عشراً» (رواه مسلم)",
  "لا تنسَ وِردك اليوم من الصلاة على الحبيب ﷺ",
  "«أولى الناس بي يوم القيامة أكثرهم عليّ صلاة» (رواه الترمذي)",
  "صلِّ على النبي ﷺ تُكفَ همّك ويُغفر ذنبك",
];

/** أوقات تذكير الصلاة على النبي ﷺ بين ٨ صباحاً و١٠ مساءً (الفاصل بالساعات، ٠٫٥ = كل نص ساعة) */
export function salawatTimes(interval: number): { hour: number; minute: number }[] {
  const times: { hour: number; minute: number }[] = [];
  const step = Math.round(interval * 60);
  for (let m = 8 * 60; m <= 22 * 60; m += step) times.push({ hour: Math.floor(m / 60), minute: m % 60 });
  return times;
}

export function formatHour(hour: number, minute = 0): string {
  const period = hour < 12 ? "ص" : "م";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const ar = (n: number) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  return `${ar(h12)}:${ar(minute).padStart(2, "٠")} ${period}`;
}

export async function getPermission(): Promise<PermissionStatus> {
  if (!SUPPORTED) return "unsupported";
  const { status } = await Notifications.getPermissionsAsync();
  return status as PermissionStatus;
}

/** يطلب الإذن (تظهر نافذة النظام مرة واحدة فقط على آيفون) */
export async function requestPermission(): Promise<PermissionStatus> {
  if (!SUPPORTED) return "unsupported";
  const current = await Notifications.getPermissionsAsync();
  if (current.status === "granted") return "granted";
  if (current.status === "denied" && !current.canAskAgain) return "denied";
  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return status as PermissionStatus;
}

export const openSystemSettings = () => Linking.openSettings().catch(() => {});

/** ساعات تذكير ورد المعرفة (مرتان يومياً بحد أقصى) */
export const READING_HOURS = [13, 20];
const READING_DAYS_AHEAD = 7;

const atDate = (date: Date): Notifications.NotificationTriggerInput => ({
  type: Notifications.SchedulableTriggerInputTypes.DATE,
  date,
  channelId: CHANNEL_ID,
});

const daily = (hour: number, minute = 0, channelId = CHANNEL_ID): Notifications.NotificationTriggerInput => ({
  type: Notifications.SchedulableTriggerInputTypes.DAILY,
  hour,
  minute,
  channelId,
});

const weekly = (weekday: number, hour: number, minute = 0): Notifications.NotificationTriggerInput => ({
  type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
  weekday, // ١ = الأحد ... ٦ = الجمعة
  hour,
  minute,
  channelId: CHANNEL_ID,
});

/** قنوات أندرويد (التذكيرات العامة، وقناة نغمة الصلاة على النبي ﷺ) */
async function ensureChannels() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "التذكيرات",
      importance: AndroidImportance.HIGH,
    });
    if (CUSTOM_SOUND) {
      await Notifications.setNotificationChannelAsync(SALAWAT_CHANNEL_ID, {
        name: "الصلاة على النبي ﷺ",
        importance: AndroidImportance.HIGH,
        sound: SALAWAT_SOUND,
      });
    }
  }
}

/**
 * يعيد بناء كل التذكيرات من إعدادات الحساب. يرجع عدد التذكيرات المجدولة.
 * الطلبات تمشي بالدور: لو اشتغلت عمليتان معاً (مسح ثم إضافة) تتكرر التذكيرات.
 */
let syncQueue: Promise<unknown> = Promise.resolve();
export function syncReminders(state: UserState): Promise<number> {
  const run = syncQueue.then(() => rebuildReminders(state));
  syncQueue = run.catch(() => {});
  return run;
}

/** يلغي كل التذكيرات بعد أي إعادة جدولة جارية، فلا ترجع تذكيرات بعد الحذف */
export function cancelAllReminders(): Promise<void> {
  if (!SUPPORTED) return Promise.resolve();
  const run = syncQueue.then(() => Notifications.cancelAllScheduledNotificationsAsync());
  syncQueue = run.catch(() => {});
  return run;
}

async function rebuildReminders(state: UserState): Promise<number> {
  if (!SUPPORTED) return 0;
  if ((await getPermission()) !== "granted") return 0;

  await ensureChannels();

  await Notifications.cancelAllScheduledNotificationsAsync();
  const { settings, riyadh } = state;
  const jobs: Promise<string>[] = [];
  const add = (
    title: string,
    body: string,
    trigger: Notifications.NotificationTriggerInput,
    screen?: string,
    sound: boolean | string = true
  ) =>
    jobs.push(
      Notifications.scheduleNotificationAsync({
        content: { title, body, sound, data: screen ? { screen } : {} },
        trigger,
      })
    );

  if (settings.salawatReminder) {
    salawatTimes(settings.salawatInterval).forEach((t, i) =>
      add("الصلاة على النبي ﷺ", SALAWAT_MESSAGES[i % SALAWAT_MESSAGES.length], daily(t.hour, t.minute, salawatChannel()), "/", salawatSound())
    );
  }

  if (settings.adhkarReminder) {
    add("أذكار الصباح", "ابدأ يومك بذكر الله، وحصّن نفسك بأذكار الصباح", daily(settings.morningHour), "/adhkar");
    add("أذكار المساء", "حان وقت أذكار المساء، لا تفوّت أجرها", daily(settings.eveningHour), "/adhkar");
  }

  if (settings.duhaReminder) {
    add(
      "صلاة الضحى",
      "«يُصبح على كل سُلامى من أحدكم صدقة… ويُجزئ من ذلك ركعتان يركعهما من الضحى» (رواه مسلم)",
      daily(settings.duhaHour),
      "/"
    );
  }

  if (settings.witrReminder) {
    add(
      "صلاة الوتر",
      "«اجعلوا آخر صلاتكم بالليل وتراً» (متفق عليه)",
      daily(Math.floor(settings.witrTime / 60) % 24, settings.witrTime % 60),
      "/"
    );
  }

  // ورد المعرفة: تذكيرات لمرة واحدة للأيام السبعة القادمة (لا تتكرر يومياً حتى نتخطى اليوم المقروء)
  if (settings.readingReminder) {
    const now = new Date();
    const readToday = state.daily.date === todayKey() ? state.daily.read : [];
    const remainingToday = READ_ITEMS.filter((r) => !readToday.includes(r));
    for (let dayOffset = 0; dayOffset < READING_DAYS_AHEAD; dayOffset++) {
      for (const hour of READING_HOURS) {
        const when = new Date(now);
        when.setDate(now.getDate() + dayOffset);
        when.setHours(hour, 0, 0, 0);
        if (when <= now) continue;
        if (dayOffset === 0) {
          if (remainingToday.length === 0) continue; // قرأ كل شيء اليوم: لا تذكير
          const list = remainingToday.map((r) => READ_LABELS[r]).join("، ");
          add("ورد المعرفة اليوم", `باقي لك: ${list}. دقائق قليلة تنير يومك.`, atDate(when), "/");
        } else {
          add("ورد المعرفة اليوم", "لا تنسَ قراءة حديث اليوم وآية اليوم واسم من أسماء الله الحسنى.", atDate(when), "/");
        }
      }
    }
  }

  if (settings.fridayReminder) {
    add("يوم الجمعة", "أكثروا من الصلاة على النبي ﷺ يوم الجمعة، ولا تنسَ قراءة سورة الكهف", weekly(6, 9), "/");
  }

  if (riyadh.reminderEnabled) {
    add(
      "موعدك مع رياض الصالحين",
      riyadhReminderBody(state),
      daily(riyadh.reminderHour, riyadh.reminderMinute),
      "/"
    );
  }

  await Promise.all(jobs);
  return jobs.length;
}

/** تذكير تجريبي بعد ٥ ثوانٍ للتأكد من عمل الإشعارات */
export async function sendTestNotification(): Promise<boolean> {
  if ((await requestPermission()) !== "granted") return false;
  await ensureChannels();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "مع النبي ﷺ",
      body: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ، التذكيرات تعمل بنجاح ✓",
      sound: salawatSound(),
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: salawatChannel() },
  });
  return true;
}

/** فتح الشاشة المناسبة عند الضغط على التذكير */
export function addNotificationTapListener(onOpen: (screen: string) => void) {
  if (!SUPPORTED) return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((res) => {
    const screen = res.notification.request.content.data?.screen;
    if (typeof screen === "string") onOpen(screen);
  });
  return () => sub.remove();
}
