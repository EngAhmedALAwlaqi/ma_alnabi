/**
 * المظهر: تلقائي (حسب الجوال) أو فاتح أو داكن.
 * - الويب: نعيد تحميل الصفحة لتُبنى الألوان من جديد.
 * - آيفون وأندرويد: يُحفظ ويُطبّق عند فتح التطبيق مرة ثانية،
 *   حتى لا يتبدّل شريط التبويبات الأصلي وحده قبل بقية الألوان.
 */
import { Appearance, Platform } from "react-native";
import { readStored, writeStored } from "./appearanceStore";

export type AppearancePref = "system" | "light" | "dark";

export function getAppearancePref(): AppearancePref {
  const v = readStored();
  return v === "light" || v === "dark" ? v : "system";
}

function applyNative(pref: AppearancePref) {
  if (Platform.OS === "web") return;
  try {
    Appearance.setColorScheme(pref === "system" ? "unspecified" : pref);
  } catch {
    // نسخ قديمة لا تدعم التجاوز
  }
}

let started = false;

/** الوضع الفعلي عند التشغيل (يُستدعى مرة واحدة من theme.ts قبل بناء الألوان) */
export function startScheme(): "light" | "dark" {
  const pref = getAppearancePref();
  if (!started) {
    started = true;
    applyNative(pref);
  }
  if (pref !== "system") return pref;
  return Appearance.getColorScheme() === "dark" ? "dark" : "light";
}

/** يرجّع true إذا تطبّق فوراً (الويب)، و false إذا يحتاج فتح التطبيق من جديد */
export function setAppearancePref(pref: AppearancePref): boolean {
  writeStored(pref);
  if (Platform.OS === "web") {
    globalThis.location?.reload();
    return true;
  }
  return false;
}
