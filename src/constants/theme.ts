/**
 * ألوان هوية «مع النبي ﷺ» — مأخوذة من الألوان المعتمدة في الكود.
 * استخدم هذا الملف في أي شاشة جديدة بدل كتابة الألوان مباشرة.
 */
export const COLORS = {
  // البني (الأساسي)
  brandDeep: "#271403",
  brand: "#351e08",
  brandMid: "#3b2004",
  brandSoft: "#5a3812",

  // الذهبي
  gold: "#c59428",
  goldDark: "#b58525",
  goldLight: "#d7ad41",
  goldDeep: "#85601b",
  /** ذهبي للأيقونات على الفاتح (٣٫٥:١) — الذهبي الأصلي للتعبئة والحدود فقط */
  goldInk: "#a97c1c",
  goldTint: "#fcf8ee",
  goldTintStrong: "#f6ebd3",

  // الخلفيات والأسطح
  background: "#faf7f2",
  surface: "#ffffff",
  surfaceWarm: "#fdfbf7",
  beige: "#f5eee4",

  // الحدود
  border: "#ebdcc9",
  borderSoft: "#f0e6d8",

  // النصوص
  textPrimary: "#2c1705",
  textMid: "#7a5c3a",
  // ٥٫١:١ على الخلفية — يحقق تباين النص (٤٫٥:١)
  textMuted: "#806548",
  textOnDark: "#fdf8ee",
  textOnDarkMuted: "#d9c4a5",

  // الحالات
  /**
   * الصح والإنجاز = ذهبي، مثل السنن لما تنضغط (الغلط يبقى أحمر).
   * الذهبي الغامق يحقق تباين النص (٥٫٥:١) ويصلح تعبئة تحت نص أبيض.
   */
  success: "#85601b",
  successTint: "#f6ebd3",
  successBorder: "#e6cf9c",
  successOnDark: "#f3d48a",
  dangerOnDark: "#ffb4b4",
  dangerBorder: "#f3cfcf",
  danger: "#c62828",
  dangerTint: "#fbeaea",
  fire: "#e0662b",
  /** وردي القلب (الصلاة على النبي ﷺ) */
  rose: "#c25953",
  roseTint: "#fbefee",
  roseBorder: "#f1d5d2",
  /** أخضر هادئ (آية اليوم) */
  sageTint: "#f1f6ef",
  sageBorder: "#d6e5d3",
  sageInk: "#4a7550",
  /** أزرق ليلي (أذكار المساء) */
  night: "#6b8cba",
  nightInk: "#46618c",
  nightTint: "#eef2f9",
  nightBorder: "#c8d8ef",
  /** توهج ذهبي على الداكن */
  goldGlow: "#f3d48a",

  // ألوان الخريطة
  mapLandLight: "#f7f0e3",
  mapLand: "#efe3cf",
  mapSea: "#dfe6dc",
  mapSeaDeep: "#cfdad2",
  mapCoast: "#b9c7bb",
  mapCoastLine: "#8fa597",
  mapSeaLabel: "#5f7a6b",
  mapRidge: "#b89a72",
} as const;

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const SHADOW = {
  card: {
    shadowColor: "#3b2004",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  strong: {
    shadowColor: "#241203",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;
