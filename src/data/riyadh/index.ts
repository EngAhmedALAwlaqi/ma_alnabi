/**
 * رياض الصالحين للإمام النووي: النص الكامل مشكولاً (١٨٩٦ حديثاً، ٣٧٢ باباً، ٢٠ كتاباً) مضمّن داخل التطبيق.
 * المصدر: موسوعة رياض الصالحين، IslamHouse.com / IslamEnc.com (https://riyadh.islamenc.com)،
 * طبعة «رَوْحٌ وَرَيَاحِينُ شرح رياض الصالحين». يُعرض النص كما هو حرفياً مع ذكر المصدر.
 * تنبيه (٢٠٢٦-١٢-١١): لم يُعثر على سياسة نشر مكتوبة للموسوعة تأذن بالاستخدام في التطبيقات؛ الإذن يُطلب من IslamHouse.
 * المأخوذ: عناوين الأبواب وآياتها، ونص الأحاديث، والتخريج، وتنبيه «إسناده ضعيف» من حواشي الطبعة.
 * ملف كل كتاب لا يُقرأ إلا عند فتحه أول مرة، فلا يثقل فتح التطبيق.
 */
import BOOKS_INDEX from "./index.json";

export interface RiyadhHadith {
  /** رقم الحديث في الكتاب كاملاً (١ إلى ١٨٩٦) */
  n: number;
  /** نص الحديث */
  t: string;
  /** التخريج كما ذكره النووي، مثل «متفق عليه» (فارغ إذا جاء داخل النص) */
  s: string;
  /** حاشية الطبعة على الإسناد، مثل «الحديث إسناده ضعيف.» */
  w?: string;
  /** الشرح المختصر من طبعة «رَوْحٌ وَرَيَاحِينُ»: غريب الحديث، هداية الحديث، فوائد وتنبيهات (أسطر بـ 
) */
  c?: { g?: string; h?: string; f?: string };
}

export interface RiyadhChapter {
  /** رقم الباب في الكتاب (١ إلى ٣٧٢) */
  id: number;
  title: string;
  /** ما صدّر به النووي الباب من الآيات (قد يكون فارغاً) */
  intro: string;
  /** رقم أول حديث في الباب */
  first: number;
  /** باب آيات فقط في آخر كتابه: يظهر بعد آخر حديث */
  end?: 1;
}

interface BookFile {
  chapters: RiyadhChapter[];
  hadiths: RiyadhHadith[];
}

export const RIYADH_SOURCE = "موسوعة رياض الصالحين، IslamHouse.com";
export const RIYADH_COMMENTARY = "رَوْحٌ وَرَيَاحِينُ شرح رياض الصالحين";


export const RIYADH_SOURCE_URL = "https://riyadh.islamenc.com";

export interface RiyadhBook {
  id: number;
  title: string;
  count: number;
  first: number;
  last: number;
  chapters: number;
}

export const RIYADH_BOOKS: RiyadhBook[] = BOOKS_INDEX;
export const RIYADH_TOTAL = RIYADH_BOOKS.reduce((n, b) => n + b.count, 0);
export const RIYADH_CHAPTER_TOTAL = RIYADH_BOOKS.reduce((n, b) => n + b.chapters, 0);

/* require ثابت لكل ملف: Metro يضمّها في الحزمة، لكن لا يحللها إلا عند أول استدعاء */
const LOADERS: Record<number, () => BookFile> = {
  1: () => require("./books/b01.json"),
  2: () => require("./books/b02.json"),
  3: () => require("./books/b03.json"),
  4: () => require("./books/b04.json"),
  5: () => require("./books/b05.json"),
  6: () => require("./books/b06.json"),
  7: () => require("./books/b07.json"),
  8: () => require("./books/b08.json"),
  9: () => require("./books/b09.json"),
  10: () => require("./books/b10.json"),
  11: () => require("./books/b11.json"),
  12: () => require("./books/b12.json"),
  13: () => require("./books/b13.json"),
  14: () => require("./books/b14.json"),
  15: () => require("./books/b15.json"),
  16: () => require("./books/b16.json"),
  17: () => require("./books/b17.json"),
  18: () => require("./books/b18.json"),
  19: () => require("./books/b19.json"),
  20: () => require("./books/b20.json"),
};

const EMPTY_BOOK: BookFile = { chapters: [], hadiths: [] };

/**
 * عرض «صلى الله عليه وسلم» في نص الحديث بالرمز «ﷺ» وقت العرض فقط؛ ملفات الكتاب تبقى حرفية كما من المصدر.
 * مُطفأ حتى يأذن IslamHouse (شرطهم عدم تغيير النص). للتفعيل: true. للتراجع: false.
 */
export const SALAWAT_AS_SYMBOL = false;

const SALAWAT = /صلى الله عليه وسلم/g;
const shownBooks: Record<number, BookFile> = {};
const loadBook = (bookId: number): BookFile => {
  const raw = LOADERS[bookId]?.() ?? EMPTY_BOOK;
  if (!SALAWAT_AS_SYMBOL) return raw;
  return (shownBooks[bookId] ??= { ...raw, hadiths: raw.hadiths.map((h) => ({ ...h, t: h.t.replace(SALAWAT, "ﷺ") })) });
};

export function getBookHadiths(bookId: number): RiyadhHadith[] {
  return loadBook(bookId).hadiths;
}

export function getBookChapters(bookId: number): RiyadhChapter[] {
  return loadBook(bookId).chapters;
}

/** الباب الذي يقع فيه الحديث */
export function chapterOfHadith(bookId: number, n: number): RiyadhChapter | undefined {
  const chs = getBookChapters(bookId);
  let found: RiyadhChapter | undefined;
  for (const c of chs) {
    if (c.end) continue;
    if (c.first <= n) found = c;
    else break;
  }
  return found;
}

export const bookOfHadith = (n: number) => RIYADH_BOOKS.find((b) => n >= b.first && n <= b.last);

/** حديث برقمه مع كتابه وبابه (يحمّل ملف كتابه فقط) */
export function getRiyadhHadith(n: number): { book: RiyadhBook; hadith: RiyadhHadith; chapter?: RiyadhChapter } | null {
  const book = bookOfHadith(n);
  const hadith = book ? getBookHadiths(book.id).find((h) => h.n === n) : undefined;
  return book && hadith ? { book, hadith, chapter: chapterOfHadith(book.id, n) } : null;
}

/** مفتاح الحفظ في المحفوظات (يختلف عن البيانات القديمة حتى لا تتصادم) */
export const riyadhSaveKey = (n: number) => `riyadh2-${n}`;

/** توحيد الحروف للبحث: بلا تشكيل ولا تطويل، والهمزات ألف، والتاء المربوطة هاء، والياء */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[ً-ٰٟـۥۦ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ﷺ/g, "صلى الله عليه وسلم")
    .toLowerCase();
}

export interface RiyadhSearchHit {
  book: RiyadhBook;
  hadith: RiyadhHadith;
  chapter?: RiyadhChapter;
}

type IndexEntry = { book: RiyadhBook; hadith: RiyadhHadith; chapter?: RiyadhChapter; norm: string };
/** فهرس البحث يُبنى كتاباً كتاباً؛ indexed = عدد الكتب المفهرسة */
const searchIndex: IndexEntry[] = [];
let indexed = 0;

function indexNextBook() {
  const book = RIYADH_BOOKS[indexed++];
  for (const hadith of getBookHadiths(book.id)) {
    const chapter = chapterOfHadith(book.id, hadith.n);
    // عنوان الباب داخل الفهرس: البحث عن «الصبر» يجد أحاديث باب الصبر أيضاً
    searchIndex.push({ book, hadith, chapter, norm: normalizeArabic(`${hadith.t} ${hadith.s} ${chapter?.title ?? ""}`) });
  }
}

let warming = false;
/**
 * يجهّز فهرس البحث في الخلفية كتاباً بعد كتاب، مع راحة بين كل كتاب،
 * فلا تعلق الشاشة. يُستدعى أول ما يضغط المستخدم على خانة البحث.
 */
export function warmRiyadhSearch() {
  if (warming || indexed >= RIYADH_BOOKS.length) return;
  warming = true;
  const step = () => {
    if (indexed >= RIYADH_BOOKS.length) return void (warming = false);
    indexNextBook();
    setTimeout(step, 0);
  };
  setTimeout(step, 0);
}

/** بحث في الكتاب كاملاً. يقبل رقم الحديث أيضاً. */
export function searchRiyadh(query: string, limit = 40): { hits: RiyadhSearchHit[]; total: number } {
  const raw = query.trim();
  if (!raw) return { hits: [], total: 0 };
  const asNumber = Number(raw.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))));
  if (Number.isInteger(asNumber) && asNumber > 0) {
    const book = bookOfHadith(asNumber);
    const hadith = book ? getBookHadiths(book.id).find((h) => h.n === asNumber) : undefined;
    return book && hadith ? { hits: [{ book, hadith, chapter: chapterOfHadith(book.id, hadith.n) }], total: 1 } : { hits: [], total: 0 };
  }
  // لو بحث قبل ما يكمل التجهيز، نكمل الباقي الآن
  while (indexed < RIYADH_BOOKS.length) indexNextBook();
  const words = normalizeArabic(raw).split(/\s+/).filter(Boolean);
  const hits: RiyadhSearchHit[] = [];
  let total = 0;
  for (const e of searchIndex) {
    if (words.every((w) => e.norm.includes(w))) {
      total++;
      if (hits.length < limit) hits.push({ book: e.book, hadith: e.hadith, chapter: e.chapter });
    }
  }
  return { hits, total };
}
