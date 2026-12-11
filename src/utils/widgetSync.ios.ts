/**
 * يغذّي ويدجت «حديث اليوم» بجدول الأيام القادمة.
 * اليوم: نفس حديث الرئيسية. الأيام التالية: الأحاديث غير المقروءة بالترتيب،
 * على افتراض أن المستخدم يقرأ حديث كل يوم. وإن تغيّر شيء، يُعاد الجدول عند فتح التطبيق.
 *
 * مكتبة الويدجت غير موجودة في Expo Go، فلا نحمّلها إلا إذا وُجدت وحدتها الأصلية؛
 * وإلا ينهار التطبيق عند الفتح.
 */
import { requireOptionalNativeModule } from "expo";
import type { HadithWidgetProps } from "../widgets/HadithWidget";
import { RIYADH_LAST, type UserState } from "../store/UserStore";
import { getRiyadhHadith } from "../data/riyadh";
import { toArabicNumerals } from "./arabicNumerals";

const DAYS = 7;
let lastKey = "";

type WidgetModule = typeof import("../widgets/HadithWidget");
let widget: WidgetModule["default"] | null | undefined;

function getWidget() {
  if (widget !== undefined) return widget;
  widget = null;
  if (requireOptionalNativeModule("ExpoWidgets")) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- تحميل مشروط: الوحدة غير موجودة في Expo Go
      widget = (require("../widgets/HadithWidget") as WidgetModule).default;
    } catch {
      widget = null;
    }
  }
  return widget;
}

function propsOf(n: number): HadithWidgetProps | null {
  const d = getRiyadhHadith(n);
  if (!d) return null;
  return {
    text: d.hadith.t,
    source: `رياض الصالحين، حديث ${toArabicNumerals(n)}`,
    grade: d.hadith.s || undefined,
  };
}

function upcoming(state: UserState): number[] {
  const read = new Set<number>();
  for (const list of Object.values(state.riyadh.read)) for (const n of list) read.add(n);
  const first = state.daily.hadithN || 1;
  const out = [first];
  read.add(first);
  let n = first;
  while (out.length < DAYS && read.size < RIYADH_LAST) {
    n = n >= RIYADH_LAST ? 1 : n + 1;
    if (!read.has(n)) {
      out.push(n);
      read.add(n);
    }
  }
  return out;
}

export function syncHadithWidget(state: UserState): void {
  const HadithWidget = getWidget();
  if (!HadithWidget) return;
  const nums = upcoming(state);
  const key = `${state.daily.date}|${nums.join(",")}`;
  if (key === lastKey) return;
  lastKey = key;
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const entries = nums
      .map((n, i) => {
        const props = propsOf(n);
        if (!props) return null;
        const date = i === 0 ? new Date() : new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        return { date, props };
      })
      .filter((e): e is { date: Date; props: HadithWidgetProps } => e !== null);
    if (entries.length) HadithWidget.updateTimeline(entries);
  } catch {
    // الويدجت غير متاح (مثل Expo Go): لا شيء نفعله
  }
}
