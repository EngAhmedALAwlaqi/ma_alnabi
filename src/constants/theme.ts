/**
 * ألوان هوية «مع النبي ﷺ» بوضعين: فاتح (الأصل) وداكن (ليل دافئ بنّي، مو أسود).
 * استخدم COLORS في أي شاشة بدل كتابة الألوان مباشرة.
 *
 * يُختار الوضع مرة واحدة عند تشغيل التطبيق على كل الأجهزة (انظر utils/appearance).
 * لا نستخدم DynamicColorIOS: في المعمارية الجديدة تأخذ ألوان الحدود وضع الجوال لا وضع التطبيق،
 * فتظهر حدود شبه سوداء على الوضع الفاتح لو كان الجوال داكناً (react-native PR #57837).
 *
 * مفاتيح «التعبئة» مفصولة عن مفاتيح «الحبر» لأن الداكن يقلبها بشكل مختلف:
 * - brandFill/brandFillDeep/brandFillMid: خلفيات البطاقات والأزرار البنّية، ونصها onBrand.
 * - brand/brandDeep/brandMid/brandSoft: نصوص وأيقونات بنّية (تصير فاتحة في الداكن).
 * - cream: سطح كريمي فاتح (يصير بنّياً غامقاً في الداكن)، و textOnDark نص فاتح فوق البنّي.
 */
import { startScheme } from "../utils/appearance";

const LIGHT = {
  // البني: حبر
  brandDeep: "#271403",
  brand: "#351e08",
  brandMid: "#3b2004",
  brandSoft: "#5a3812",
  // البني: تعبئة (بطاقات وأزرار)
  brandFill: "#351e08",
  brandFillDeep: "#271403",
  brandFillMid: "#3b2004",
  /** نص وأيقونات فوق التعبئة البنّية أو الذهبية */
  onBrand: "#ffffff",
  /** بطاقات البطولة الغامقة (الصلاة على النبي ﷺ، الأذكار) وحدودها وخطوطها الخافتة */
  heroFill: "#2c1705",
  heroBorder: "#5a3812",
  heroLine: "#ebdcc9",
  /** تعبئة حالة الإنجاز تحت أيقونة بيضاء */
  successFill: "#85601b",
  /** نص وأيقونات فوق الذهبي الفاتح (أزرار ذهبية) */
  onGold: "#271403",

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
  cream: "#fdf8ee",
  /** طبقة شفافة فوق البطاقات الملوّنة */
  glass: "rgba(255,255,255,0.65)",
  /** سحب السماء الهادئة */
  cloud: "#ffffff",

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

  // التبويبات السفلية: بني واضح للمختار (البني الأساسي غامق يبان أسود)، وبني فاتح لغير المختار
  tabActive: "#7b4a1e",
  tabInactive: "#a8917a",

  // الظلال
  shadow: "#3b2004",
  shadowStrong: "#241203",
};

export type ColorKey = keyof typeof LIGHT;

/** الليل الدافئ: بنّي محروق بدل الأسود، والنص كريمي، والذهبي يبقى ذهبياً */
const DARK: Record<ColorKey, string> = {
  brandDeep: "#ece8e1",
  brand: "#e6e1d9",
  brandMid: "#ddd7cd",
  brandSoft: "#c4bcb0",
  brandFill: "#4a453d",
  brandFillDeep: "#3b3731",
  brandFillMid: "#433e37",
  onBrand: "#f2eee7",
  heroFill: "#22201d",
  heroBorder: "#3a3630",
  heroLine: "#a39a8d",
  successFill: "#8c7340",
  onGold: "#1a1814",

  gold: "#c9a75e",
  goldDark: "#b8975a",
  goldLight: "#d6b873",
  goldDeep: "#d8bf85",
  goldInk: "#cfb06b",
  goldTint: "#24211c",
  goldTintStrong: "#2e2a22",

  background: "#131211",
  surface: "#1c1b19",
  surfaceWarm: "#201f1c",
  beige: "#262421",
  cream: "#1f1e1b",
  glass: "rgba(255,255,255,0.04)",
  cloud: "#2a2825",

  border: "#2f2d29",
  borderSoft: "#262421",

  textPrimary: "#ece8e1",
  textMid: "#bdb5a9",
  textMuted: "#948b7f",
  textOnDark: "#ece8e1",
  textOnDarkMuted: "#bdb5a9",

  success: "#d8bf85",
  successTint: "#2e2a22",
  successBorder: "#4a4232",
  successOnDark: "#e6cf98",
  dangerOnDark: "#f2afaf",
  dangerBorder: "#4a2c2a",
  danger: "#e57373",
  dangerTint: "#2a1c1b",
  fire: "#e8895a",
  rose: "#dc8c86",
  roseTint: "#2a1f1e",
  roseBorder: "#44302e",
  sageTint: "#1a1f1b",
  sageBorder: "#2e3a31",
  sageInk: "#93be9a",
  night: "#8faeda",
  nightInk: "#a8c0e4",
  nightTint: "#191c22",
  nightBorder: "#2e3647",
  goldGlow: "#e6cf98",

  mapLandLight: "#24221e",
  mapLand: "#2a2723",
  mapSea: "#1a2220",
  mapSeaDeep: "#161d1b",
  mapCoast: "#34443d",
  mapCoastLine: "#5a7568",
  mapSeaLabel: "#7f9789",
  mapRidge: "#5c5447",

  // الداكن بلا بني: المختار ذهبي هادئ، وغير المختار رمادي دافئ
  tabActive: "#c9a75e",
  tabInactive: "#948b7f",

  shadow: "#000000",
  shadowStrong: "#000000",
};

export const PALETTES = { light: LIGHT, dark: DARK } as const;

/** يبني لوحة ألوان تتبع الوضع: ديناميكية على iOS، وحسب وضع البداية على غيره */
export function themed<K extends string>(light: Record<K, string>, dark: Record<K, string>): Record<K, string> {
  return startScheme() === "dark" ? dark : light;
}

function build(): Record<ColorKey, string> {
  return startScheme() === "dark" ? DARK : LIGHT;
}

export const COLORS = build();

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const SHADOW = {
  card: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  strong: {
    shadowColor: COLORS.shadowStrong,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;
