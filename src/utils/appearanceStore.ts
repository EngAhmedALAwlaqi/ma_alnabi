/**
 * حفظ اختيار المظهر في ملف صغير يُقرأ بشكل متزامن عند تشغيل التطبيق،
 * عشان تُبنى الألوان على الوضع الصحيح قبل أول رسم (بدون وميض).
 */
import { File, Paths } from "expo-file-system";

const file = () => new File(Paths.document, "appearance.txt");

export function readStored(): string | null {
  try {
    const f = file();
    return f.exists ? f.textSync().trim() : null;
  } catch {
    return null;
  }
}

export function writeStored(value: string): void {
  try {
    const f = file();
    if (!f.exists) f.create();
    f.write(value);
  } catch {
    // لو فشل الحفظ يبقى الاختيار للجلسة الحالية فقط
  }
}
