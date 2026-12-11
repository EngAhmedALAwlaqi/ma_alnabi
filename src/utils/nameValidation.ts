/**
 * التحقق من الاسم الأول واسم العائلة: كلمة واحدة بحروف فقط (عربية أو إنجليزية)،
 * بلا مسافات ولا أرقام ولا رموز، وعشرة حروف كحد أقصى.
 */
export const NAME_MAX = 10;

const DIGITS = /[0-9٠-٩۰-۹]/;
const LETTERS_ONLY = /^[A-Za-zء-غف-يً-ْٰ]+$/;

/** يرجع رسالة الخطأ، أو null إذا الاسم سليم. الاسم الفارغ خطأ فقط إذا كان مطلوباً */
export function nameError(value: string, required: boolean, label = "الاسم"): string | null {
  if (!value) return required ? `${label} مطلوب` : null;
  if (/\s/.test(value)) return "اكتب كلمة واحدة بدون مسافات";
  if (DIGITS.test(value)) return "بدون أرقام";
  if (!LETTERS_ONLY.test(value)) return "حروف فقط، بدون رموز";
  if ([...value].length > NAME_MAX) return `${NAME_MAX} حروف كحد أقصى`;
  return null;
}
