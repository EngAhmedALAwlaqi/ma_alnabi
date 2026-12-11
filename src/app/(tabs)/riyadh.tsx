import React, { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  FlatList,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals } from "../../utils/arabicNumerals";
import { IslamicWatermark } from "../../components/IslamicWatermark";
import { TopHeader } from "../../components/TopHeader";
import { HadithCommentary } from "../../components/HadithCommentary";
import { WeakHadithNotice } from "../../components/WeakHadithNotice";
import { TabBarSafeArea } from "../../components/TabBarSafeArea";
import {
  RIYADH_BOOKS,
  RIYADH_CHAPTER_TOTAL,
  RIYADH_SOURCE,
  RIYADH_SOURCE_URL,
  RIYADH_TOTAL,
  RiyadhBook,
  RiyadhChapter,
  RiyadhHadith,
  bookOfHadith,
  chapterOfHadith,
  getBookChapters,
  getBookHadiths,
  riyadhSaveKey,
  searchRiyadh,
  warmRiyadhSearch,
} from "../../data/riyadh";
import { nextRiyadhHadith, useUserActions, useUserSelector } from "../../store/UserStore";
import { formatHour } from "../../utils/notifications";
import { ProgressBar, OpacityPressable } from "../../components/ui";
import { COLORS, RADIUS, SHADOW } from "../../constants/theme";
import { ReadingText } from "../../utils/readingScale";
import { shareCard } from "../../components/ShareCard";

const ar = toArabicNumerals;
/** تمييز العدد: حديث واحد، حديثان، ٣–١٠ أحاديث، وما فوقها حديثاً */
const hadithsLabel = (n: number) =>
  n === 1 ? "حديث واحد" : n === 2 ? "حديثان" : n >= 3 && n <= 10 ? `${ar(n)} أحاديث` : `${ar(n)} حديثاً`;

/* احتفال إتمام الكتاب */
const CompletionCelebration: React.FC<{ visible: boolean; title: string; onDone: () => void }> = ({ visible, title, onDone }) => {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!visible) return;
    v.setValue(0);
    Animated.sequence([
      Animated.spring(v, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
      Animated.delay(1400),
      Animated.timing(v, { toValue: 2, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => onDone());
  }, [visible, v, onDone]);
  if (!visible) return null;
  const opacity = v.interpolate({ inputRange: [0, 0.4, 1, 2], outputRange: [0, 1, 1, 0] });
  const scale = v.interpolate({ inputRange: [0, 1, 2], outputRange: [0.4, 1, 1.1] });
  return (
    <Animated.View style={[celebrate.overlay, { opacity }]} pointerEvents="none">
      <Animated.View style={[celebrate.card, { transform: [{ scale }] }]}>
        <View style={celebrate.circle}>
          <Ionicons name="checkmark" size={46} color={COLORS.onGold} />
        </View>
        <Text style={celebrate.title}>أتممت الكتاب، بارك الله فيك</Text>
        <Text style={celebrate.sub}>{title}</Text>
        <View style={celebrate.points}>
          <Ionicons name="sparkles" size={14} color={COLORS.goldDeep} />
          <Text style={celebrate.pointsText}>+٢٠ نقطة</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const celebrate = StyleSheet.create({
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(39,20,3,0.55)", alignItems: "center", justifyContent: "center", zIndex: 50 },
  card: { width: 280, backgroundColor: COLORS.brandFill, borderRadius: RADIUS.xl, padding: 26, alignItems: "center", ...SHADOW.strong },
  circle: { width: 86, height: 86, borderRadius: 43, backgroundColor: COLORS.goldLight, alignItems: "center", justifyContent: "center" },
  title: { marginTop: 16, fontSize: 18, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "center" },
  sub: { marginTop: 6, fontSize: 13.5, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular, textAlign: "center" },
  points: { marginTop: 14, flexDirection: "row-reverse", alignItems: "center", gap: 5, backgroundColor: COLORS.goldTint, borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 6 },
  pointsText: { fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
});

/* بطاقة الكتاب في القائمة */
interface BookCardProps {
  item: RiyadhBook;
  done: boolean;
  readCount: number;
  onOpen: (book: RiyadhBook) => void;
}

const BookCard = memo(function BookCard({ item, done, readCount, onOpen }: BookCardProps) {
  const pct = item.count ? Math.min(1, readCount / item.count) : 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}، ${hadithsLabel(item.count)}${done ? "، مكتمل" : ""}`}
      style={[styles.chapterCard, done && styles.chapterCardDone]}
      onPress={() => onOpen(item)}
      android_ripple={{ color: COLORS.beige }}
    >
      <View style={styles.chapterHeader}>
        <View style={[styles.chapterNumberCircle, done && styles.chapterNumberDone]}>
          {done ? <Ionicons name="checkmark" size={18} color={COLORS.onBrand} /> : <Text style={styles.chapterNumberText}>{ar(item.id)}</Text>}
        </View>
        <View style={styles.chapterTitlesBox}>
          <Text style={styles.chapterTitleText}>{item.title}</Text>
          <Text style={styles.chapterBookTag}>
            {item.chapters === 1 ? "باب واحد" : item.chapters === 2 ? "بابان" : item.chapters <= 10 ? `${ar(item.chapters)} أبواب` : `${ar(item.chapters)} باباً`}، الأحاديث {ar(item.first)}–{ar(item.last)}
          </Text>
        </View>
      </View>

      <View style={styles.chapterProgressRow}>
        <ProgressBar value={pct} height={5} color={done ? COLORS.success : COLORS.gold} style={styles.flexOne} />
        <Text style={[styles.chapterProgressText, done && { color: COLORS.success }]}>
          {done ? "مكتمل" : readCount > 0 ? `${ar(readCount)}/${ar(item.count)}` : "لم يبدأ"}
        </Text>
      </View>

      <View style={styles.chapterFooter}>
        <View style={styles.hadithCountBadge}>
          <MaterialCommunityIcons name="script-text-outline" size={14} color={COLORS.goldDeep} />
          <Text style={styles.hadithCountText}>{hadithsLabel(item.count)}</Text>
        </View>
        <View style={styles.openChapterBtn}>
          <Text style={styles.openChapterText}>{done ? "راجع الكتاب" : readCount > 0 ? "تابع القراءة" : "ابدأ القراءة"}</Text>
          <Ionicons name="chevron-back" size={14} color={COLORS.goldDark} />
        </View>
      </View>
    </Pressable>
  );
});

/* صف الباب داخل الكتاب: يُضغط فتنفتح أحاديثه تحته */
interface ChapterRowProps {
  chapter: RiyadhChapter;
  count: number;
  readCount: number;
  open: boolean;
  onToggle: (id: number) => void;
}

const ChapterRow = memo(function ChapterRow({ chapter, count, readCount, open, onToggle }: ChapterRowProps) {
  const done = count > 0 && readCount >= count;
  return (
    <Pressable
      onPress={() => onToggle(chapter.id)}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`باب ${ar(chapter.id)}: ${chapter.title}، ${count ? hadithsLabel(count) : "آيات فقط"}${done ? "، مقروء" : ""}`}
      accessibilityHint={open ? "اضغط لإخفاء أحاديث الباب" : "اضغط لعرض أحاديث الباب"}
      style={({ pressed }) => [styles.babRow, open && styles.babRowOpen, done && !open && styles.babRowDone, pressed && styles.pressed]}
    >
      <View style={styles.babNum}>
        {done ? (
          <View style={styles.babDoneDot}>
            <Ionicons name="checkmark" size={13} color={COLORS.onBrand} />
          </View>
        ) : (
          <Text style={[styles.babNumLabel, open && styles.babNumLabelOpen]}>{ar(chapter.id)}</Text>
        )}
      </View>
      <View style={styles.flexOne}>
        <Text style={styles.babRowTitle} numberOfLines={open ? undefined : 2}>
          {chapter.title}
        </Text>
        <Text style={[styles.babRowMeta, done && { color: COLORS.success }]}>
          {count === 0 ? "آيات فقط" : readCount > 0 ? `${hadithsLabel(count)}، قرأت ${ar(readCount)}` : hadithsLabel(count)}
        </Text>
      </View>
      <Ionicons name={open ? "remove" : "add"} size={18} color={open ? COLORS.goldInk : COLORS.textMuted} />
    </Pressable>
  );
});

/* ما صدّر به النووي الباب من الآيات (يظهر تحت الباب المفتوح) */
const ChapterIntro = memo(function ChapterIntro({ chapter }: { chapter: RiyadhChapter }) {
  const [open, setOpen] = useState(false);
  const long = chapter.intro.length > 260;
  return (
    <Pressable
      disabled={!long}
      onPress={() => setOpen((o) => !o)}
      accessibilityRole={long ? "button" : undefined}
      accessibilityLabel={long ? (open ? "إخفاء آيات الباب" : "عرض آيات الباب كاملة") : undefined}
      style={styles.babIntroBox}
    >
      <Text style={styles.babIntro} numberOfLines={long && !open ? 5 : undefined}>
        {chapter.intro}
      </Text>
      {long ? <Text style={styles.babMore}>{open ? "إخفاء" : "عرض الآيات كاملة"}</Text> : null}
    </Pressable>
  );
});

/* بطاقة الحديث: الضغط عليها يسجّل القراءة (مرة واحدة) */
interface HadithRowProps {
  hadith: RiyadhHadith;
  book: RiyadhBook;
  isRead: boolean;
  isSaved: boolean;
  /** يظهر اسم الكتاب والباب (في نتائج البحث) */
  showBook?: boolean;
  chapter?: RiyadhChapter;
  onRead: (h: RiyadhHadith, book: RiyadhBook, alreadyRead: boolean) => void;
  onShare: (h: RiyadhHadith, book: RiyadhBook) => void;
  onBookmark: (h: RiyadhHadith, book: RiyadhBook) => void;
}

const HadithRow = memo(function HadithRow({ hadith, book, chapter, isRead, isSaved, showBook, onRead, onShare, onBookmark }: HadithRowProps) {
  return (
    <Pressable
      onPress={() => onRead(hadith, book, isRead)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isRead }}
      accessibilityLabel={`حديث رقم ${ar(hadith.n)}${isRead ? "، مقروء" : ""}`}
      accessibilityHint={isRead ? undefined : "اضغط على البطاقة بعد القراءة لتسجيلها"}
      style={({ pressed }) => [styles.hadithCard, isRead && styles.hadithCardRead, pressed && !isRead ? styles.pressed : null]}
    >
      <View style={styles.hadithTopRow}>
        <View style={[styles.hadithNumberBadge, isRead && styles.hadithNumberBadgeRead]}>
          {isRead ? <Ionicons name="checkmark" size={13} color={COLORS.success} /> : null}
          <Text style={[styles.hadithNumberText, isRead && { color: COLORS.success }]}>
            حديث {ar(hadith.n)}
            {isRead ? "، مقروء" : ""}
          </Text>
        </View>
        <View style={styles.hadithActions}>
          <OpacityPressable accessibilityRole="button" onPress={() => onShare(hadith, book)} accessibilityLabel="مشاركة الحديث" style={styles.hadithIconBtn}>
            <Ionicons name="share-social-outline" size={17} color={COLORS.textMid} />
          </OpacityPressable>
          <OpacityPressable
            accessibilityRole="button"
            onPress={() => onBookmark(hadith, book)}
            accessibilityLabel={isSaved ? "إزالة من المحفوظات" : "حفظ الحديث"}
            style={styles.hadithIconBtn}
          >
            <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={17} color={isSaved ? COLORS.gold : COLORS.textMid} />
          </OpacityPressable>
        </View>
      </View>

      {showBook ? (
        <Text style={styles.narratorText} numberOfLines={2}>
          {book.title}
          {chapter ? `، ${chapter.title}` : ""}
        </Text>
      ) : null}

      <View style={styles.hadithTextWrapper}>
        <ReadingText style={styles.hadithMainText}>{hadith.t}</ReadingText>
      </View>

      {hadith.s ? (
        <View style={styles.sourceRow}>
          <Ionicons name={hadith.w ? "document-text-outline" : "shield-checkmark"} size={13} color={COLORS.goldInk} />
          <Text style={styles.hadithSourceText}>{hadith.s}</Text>
        </View>
      ) : null}

      {hadith.w ? <WeakHadithNotice note={hadith.w} /> : null}

      {hadith.c ? <HadithCommentary c={hadith.c} /> : null}

      {!isRead ? <Text style={styles.readHint}>اضغط على البطاقة بعد القراءة</Text> : null}
    </Pressable>
  );
});

type ListItem = { kind: "book"; book: RiyadhBook } | { kind: "hit"; book: RiyadhBook; hadith: RiyadhHadith; chapter?: RiyadhChapter };

type BookItem =
  | { kind: "chapter"; chapter: RiyadhChapter; count: number; readCount: number; open: boolean }
  | { kind: "intro"; chapter: RiyadhChapter }
  | { kind: "hadith"; hadith: RiyadhHadith }
  | { kind: "next"; chapter: RiyadhChapter; next?: RiyadhChapter };

/** أبواب الكتاب بالترتيب، ومع كل باب أحاديثه (باب الآيات فقط ليس له أحاديث) */
function chaptersWithHadiths(bookId: number): { chapter: RiyadhChapter; hadiths: RiyadhHadith[] }[] {
  const list = getBookChapters(bookId).map((chapter) => ({ chapter, hadiths: [] as RiyadhHadith[] }));
  const byId = new Map(list.map((x) => [x.chapter.id, x]));
  for (const h of getBookHadiths(bookId)) {
    const c = chapterOfHadith(bookId, h.n);
    if (c) byId.get(c.id)?.hadiths.push(h);
  }
  return list;
}

const bookItemKey = (item: BookItem) =>
  item.kind === "chapter" ? `c${item.chapter.id}` : item.kind === "intro" ? `i${item.chapter.id}` : item.kind === "next" ? `x${item.chapter.id}` : `h${item.hadith.n}`;

const EMPTY: number[] = [];

export default function RiyadhScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);
  const [selectedBook, setSelectedBook] = useState<RiyadhBook | null>(null);
  const [openChapter, setOpenChapter] = useState<number | null>(null);
  /** بعد فتح باب: ننزل إليه في القائمة */
  const [scrollTo, setScrollTo] = useState<number | null>(null);
  /** حديث بعينه ننزل إليه (لما يجي من «تابع في رياض الصالحين») */
  const [focusHadith, setFocusHadith] = useState<number | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const listRef = useRef<FlatList<BookItem>>(null);
  const riyadhState = useUserSelector((s) => s.riyadh);
  const savedHadiths = useUserSelector((s) => s.savedHadiths);
  const dailyHadithN = useUserSelector((s) => s.daily.hadithN);
  const { toggleHadithRead, completeChapter, setLastChapter, toggleSavedHadith, markRead } = useUserActions();
  const { read, completed } = riyadhState;

  /* جاي من الرئيسية برقم حديث: نفتح كتابه وبابه وننزل للحديث نفسه.
     «at» يتغير مع كل ضغطة، فالضغط مرة ثانية على نفس الحديث يشتغل بعد */
  const params = useLocalSearchParams<{ hadith?: string; at?: string }>();
  const [handledAt, setHandledAt] = useState<string | undefined>(undefined);
  if (params.at && params.at !== handledAt) {
    setHandledAt(params.at);
    const n = Number(params.hadith);
    const book = bookOfHadith(n);
    const chapter = book ? chapterOfHadith(book.id, n) : undefined;
    if (book && chapter) {
      setSearchQuery("");
      setOpenChapter(chapter.id);
      setScrollTo(null);
      setFocusHadith(n);
      setSelectedBook(book);
    }
  }

  const savedSet = useMemo(() => new Set(savedHadiths.map((h) => h.id)), [savedHadiths]);
  const readOf = (b: RiyadhBook) => (read[String(b.id)] ?? EMPTY).length;
  const totalRead = RIYADH_BOOKS.reduce((n, b) => n + readOf(b), 0);
  const overall = RIYADH_TOTAL ? totalRead / RIYADH_TOTAL : 0;
  // «تابع من حيث توقفت»: أول حديث غير مقروء بترتيب الكتاب (الفائت له الأولوية)
  const nextN = useMemo(() => nextRiyadhHadith(riyadhState), [riyadhState]);
  const nextBook = bookOfHadith(nextN);
  const openNext = () => {
    if (!nextBook) return;
    Haptics.selectionAsync().catch(() => {});
    const chapter = chapterOfHadith(nextBook.id, nextN);
    setSearchQuery("");
    setOpenChapter(chapter?.id ?? null);
    setScrollTo(null);
    setFocusHadith(nextN);
    setLastChapter(nextBook.id);
    setSelectedBook(nextBook);
  };

  /* البحث في الكتاب كاملاً (نص الحديث والتخريج، أو رقم الحديث) */
  const query = deferredQuery.trim();
  const searching = query.length >= 2 || /^[0-9٠-٩]+$/.test(query);
  const search = useMemo(() => (searching ? searchRiyadh(query) : null), [searching, query]);
  const listData: ListItem[] = search
    ? search.hits.map((h) => ({ kind: "hit", book: h.book, hadith: h.hadith, chapter: h.chapter }))
    : RIYADH_BOOKS.map((book) => ({ kind: "book", book }));

  const bookChapters = useMemo(() => (selectedBook ? chaptersWithHadiths(selectedBook.id) : []), [selectedBook]);
  const selectedRead = useMemo(() => new Set(selectedBook ? read[String(selectedBook.id)] ?? EMPTY : EMPTY), [read, selectedBook]);

  /* القائمة: الأبواب فقط، والباب المفتوح تظهر تحته آياته وأحاديثه */
  const bookItems = useMemo(() => {
    const items: BookItem[] = [];
    bookChapters.forEach(({ chapter, hadiths }, idx) => {
      const open = openChapter === chapter.id;
      items.push({ kind: "chapter", chapter, count: hadiths.length, readCount: hadiths.filter((h) => selectedRead.has(h.n)).length, open });
      if (!open) return;
      if (chapter.intro) items.push({ kind: "intro", chapter });
      for (const h of hadiths) items.push({ kind: "hadith", hadith: h });
      const next = bookChapters[idx + 1]?.chapter;
      items.push({ kind: "next", chapter, next });
    });
    return items;
  }, [bookChapters, openChapter, selectedRead]);

  const toggleChapter = (id: number) => {
    Haptics.selectionAsync().catch(() => {});
    const nextOpen = openChapter === id ? null : id;
    setOpenChapter(nextOpen);
    if (nextOpen !== null) setScrollTo(nextOpen);
  };

  useEffect(() => {
    if (scrollTo === null) return;
    // الباب المفتوح وحده يتمدد، فموقعه في القائمة هو ترتيبه بين الأبواب
    const index = bookChapters.findIndex((c) => c.chapter.id === scrollTo);
    const t = setTimeout(() => {
      if (index >= 0) listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0, viewOffset: 6 });
      setScrollTo(null);
    }, 120);
    return () => clearTimeout(t);
  }, [scrollTo, bookChapters]);

  useEffect(() => {
    if (focusHadith === null) return;
    // تحديث المتجر هنا لا أثناء الرسم (وإلا يطلع خطأ Cannot update a component (UserProvider))
    if (selectedBook) setLastChapter(selectedBook.id);
    const index = bookItems.findIndex((it) => it.kind === "hadith" && it.hadith.n === focusHadith);
    if (index < 0) return;
    // ننتظر فتح نافذة الكتاب ثم ننزل، ونعيدها بعد ما تستقر النافذة (أول محاولة قد تسبق القياس)؛
    // لو الحديث بعيد يتكفل onScrollToIndexFailed
    const go = () => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0, viewOffset: 6 });
    const t1 = setTimeout(go, 450);
    const t2 = setTimeout(() => {
      go();
      setFocusHadith(null);
    }, 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [focusHadith, bookItems, selectedBook, setLastChapter]);

  const toggleBookmark = (h: RiyadhHadith, book: RiyadhBook) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    toggleSavedHadith({ id: riyadhSaveKey(h.n), text: h.t, narrator: `رياض الصالحين، ${book.title}، حديث ${ar(h.n)}`, source: h.s });
  };

  const handleMarkRead = (h: RiyadhHadith, book: RiyadhBook, alreadyRead: boolean) => {
    if (alreadyRead) {
      Haptics.selectionAsync().catch(() => {});
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toggleHadithRead(book.id, h.n);
    // هذا حديث اليوم: يُحسب في ورد الرئيسية أيضاً
    if (h.n === dailyHadithN) markRead("hadith");
  };

  const handleCompleteBook = (book: RiyadhBook) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    completeChapter(book.id, getBookHadiths(book.id).map((h) => h.n));
    setCelebrating(true);
  };

  const handleShareHadith = (h: RiyadhHadith, book: RiyadhBook) => {
    shareCard({
      kind: "من رياض الصالحين",
      icon: "book-outline",
      text: h.t,
      source: `${book.title}، حديث رقم ${ar(h.n)}`,
      note: [h.s ? `(${h.s})` : "", h.w ? `تنبيه: ${h.w}` : ""].filter(Boolean).join("\n") || undefined,
      message: `من كتاب رياض الصالحين للإمام النووي\n${book.title}، حديث رقم ${ar(h.n)}\n\n${h.t}${h.s ? `\n\n(${h.s})` : ""}${h.w ? `\n\nتنبيه: ${h.w}` : ""}\n\nالمصدر: ${RIYADH_SOURCE}\n— تطبيق مع النبي ﷺ`,
    });
  };

  /** يفتح الكتاب على قائمة أبوابه؛ ولو بدأ القراءة فيه نفتح له الباب الذي وقف عنده */
  const openBook = (book: RiyadhBook) => {
    Haptics.selectionAsync().catch(() => {});
    const readList = read[String(book.id)] ?? EMPTY;
    let resume: number | null = null;
    if (readList.length > 0 && !completed.includes(book.id)) {
      // نفتح على أول حديث غير مقروء في الكتاب (الفائت له الأولوية على ما بعده)
      const readSet = new Set(readList);
      const firstUnread = getBookHadiths(book.id).find((h) => !readSet.has(h.n));
      resume = firstUnread ? chapterOfHadith(book.id, firstUnread.n)?.id ?? null : null;
    }
    setOpenChapter(resume);
    setScrollTo(resume);
    setLastChapter(book.id);
    setSelectedBook(book);
  };

  const header = (
    <View style={styles.heroSection}>
      {/* بطاقة تقديم الكتاب */}
      <View style={styles.heroCard}>
        <IslamicWatermark opacity={0.06} size={220} />
        <View style={styles.heroBadgeRow}>
          <View style={styles.heroBadge}>
            <Ionicons name="sparkles" size={13} color={COLORS.goldInk} />
            <Text style={styles.heroBadgeText}>الكتاب كاملاً</Text>
          </View>
          <Text style={styles.heroStats}>
            {ar(RIYADH_TOTAL)} حديثاً في {ar(RIYADH_CHAPTER_TOTAL)} باباً
          </Text>
        </View>
        <Text style={styles.heroQuote}>«مِن كَلَامِ سَيِّدِ المُرْسَلِينَ ﷺ»</Text>
        <Text style={styles.heroDesc}>رياض الصالحين للإمام يحيى بن شرف النووي رحمه الله، بنصه الكامل مشكولاً، يعمل بلا إنترنت.</Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`المصدر: ${RIYADH_SOURCE}`}
          onPress={() => Linking.openURL(RIYADH_SOURCE_URL).catch(() => {})}
          style={styles.sourceCredit}
          hitSlop={6}
        >
          <Ionicons name="library-outline" size={13} color={COLORS.textMuted} />
          <Text style={styles.sourceCreditText}>المصدر: {RIYADH_SOURCE}</Text>
        </Pressable>
      </View>

      {/* رحلتك مع الكتاب */}
      <View style={styles.journeyCard}>
        <View style={styles.journeyTop}>
          <View style={styles.flexOne}>
            <Text style={styles.journeyTitle}>رحلتك مع الكتاب</Text>
            <Text style={styles.journeySub}>
              {ar(totalRead)} من {ar(RIYADH_TOTAL)} حديثاً مقروءاً، {ar(completed.length)} من {ar(RIYADH_BOOKS.length)} كتاباً مكتملاً
            </Text>
          </View>
          <Text style={styles.journeyPct}>{ar(totalRead > 0 && overall < 0.01 ? 1 : Math.round(overall * 100))}٪</Text>
        </View>
        <ProgressBar value={overall} height={8} color={COLORS.goldLight} track="rgba(215,173,65,0.18)" style={{ marginTop: 12 }} />
        {nextBook && (
          <Pressable accessibilityRole="button" style={styles.continueBtn} onPress={openNext}>
            <View style={styles.flexOne}>
              <Text style={styles.continueLabel}>{totalRead > 0 ? "تابع من حيث توقفت" : "ابدأ رحلة الختم"}</Text>
              <Text style={styles.continueChapter} numberOfLines={1}>
                {nextBook.title}، حديث {ar(nextN)}
              </Text>
            </View>
            <View style={styles.continueIcon}>
              <Ionicons name="play" size={16} color={COLORS.onGold} />
            </View>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" style={styles.reminderRow} onPress={() => router.push("/settings")}>
          <Ionicons name={riyadhState.reminderEnabled ? "notifications" : "notifications-off-outline"} size={14} color={COLORS.goldLight} />
          <Text style={styles.reminderText}>
            {riyadhState.reminderEnabled
              ? `موعدك مع القراءة يومياً ${formatHour(riyadhState.reminderHour, riyadhState.reminderMinute)}`
              : "فعّل تذكير القراءة اليومي"}
          </Text>
          <Ionicons name="chevron-back" size={13} color={COLORS.textOnDarkMuted} />
        </Pressable>
      </View>

      {/* البحث */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث في الكتاب كاملاً أو برقم الحديث..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={warmRiyadhSearch}
          textAlign="right"
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <OpacityPressable accessibilityRole="button" accessibilityLabel="مسح البحث" onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </OpacityPressable>
        )}
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionHeaderTitle}>{search ? "نتائج البحث" : "كتب رياض الصالحين"}</Text>
        <Text style={styles.sectionHeaderCount}>
          {search
            ? search.total > search.hits.length
              ? `أول ${ar(search.hits.length)} من ${ar(search.total)}`
              : hadithsLabel(search.total)
            : `${ar(RIYADH_BOOKS.length)} كتاباً`}
        </Text>
      </View>
      {search && search.total === 0 ? <Text style={styles.emptySearch}>لا توجد أحاديث مطابقة، جرّب كلمة أخرى</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="auto" />
      <TabBarSafeArea>
      <TopHeader />

      <FlatList
        data={listData}
        keyExtractor={(item) => (item.kind === "book" ? `b${item.book.id}` : `h${item.hadith.n}`)}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={header}
        extraData={read}
        renderItem={({ item }) =>
          item.kind === "book" ? (
            <BookCard item={item.book} done={completed.includes(item.book.id)} readCount={readOf(item.book)} onOpen={openBook} />
          ) : (
            <HadithRow
              hadith={item.hadith}
              book={item.book}
              showBook
              chapter={item.chapter}
              isRead={(read[String(item.book.id)] ?? EMPTY).includes(item.hadith.n)}
              isSaved={savedSet.has(riyadhSaveKey(item.hadith.n))}
              onRead={handleMarkRead}
              onShare={handleShareHadith}
              onBookmark={toggleBookmark}
            />
          )
        }
      />
      </TabBarSafeArea>

      {/* شاشة الكتاب */}
      <Modal visible={!!selectedBook} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedBook(null)}>
        <SafeAreaView style={styles.modalSafeArea} edges={["top", "bottom"]}>
          <StatusBar style="auto" />

          {selectedBook && (
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <OpacityPressable accessibilityRole="button" style={styles.modalCloseBtn} onPress={() => setSelectedBook(null)} accessibilityLabel="إغلاق الكتاب">
                  <Ionicons name="close" size={20} color={COLORS.brand} />
                </OpacityPressable>
                <View style={styles.modalTitleCenter}>
                  <Text style={styles.modalBookSmall}>رياض الصالحين</Text>
                  <Text style={styles.modalChapterName}>{selectedBook.title}</Text>
                </View>
                <View style={styles.modalIndexBox}>
                  <Text style={styles.modalIndexNumber}>{ar(selectedBook.id)}</Text>
                </View>
              </View>

              <View style={styles.modalProgress}>
                <ProgressBar
                  value={selectedBook.count ? selectedRead.size / selectedBook.count : 0}
                  height={6}
                  color={completed.includes(selectedBook.id) ? COLORS.success : COLORS.gold}
                  style={styles.flexOne}
                />
                <Text style={styles.modalProgressText}>
                  {ar(selectedRead.size)}/{ar(selectedBook.count)} مقروء
                </Text>
              </View>

              <FlatList
                ref={listRef}
                data={bookItems}
                extraData={[selectedRead, savedSet]}
                keyExtractor={bookItemKey}
                contentContainerStyle={styles.modalContentList}
                showsVerticalScrollIndicator
                initialNumToRender={20}
                maxToRenderPerBatch={10}
                windowSize={11}
                onScrollToIndexFailed={({ index, averageItemLength }) => {
                  listRef.current?.scrollToOffset({ offset: averageItemLength * index, animated: false });
                  setTimeout(() => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0, viewOffset: 6 }), 150);
                }}
                ListHeaderComponent={
                  <View style={styles.chapterOpeningHero}>
                    <IslamicWatermark opacity={0.06} size={200} />
                    <Text style={styles.chapterIntroDesc}>
                      {hadithsLabel(selectedBook.count)} في {selectedBook.chapters === 1 ? "باب واحد" : selectedBook.chapters === 2 ? "بابين" : selectedBook.chapters <= 10 ? `${ar(selectedBook.chapters)} أبواب` : `${ar(selectedBook.chapters)} باباً`}، من الحديث {ar(selectedBook.first)} إلى {ar(selectedBook.last)}.
                    </Text>
                    <View style={styles.hadithsCountBanner}>
                      <View style={styles.bannerDot} />
                      <Text style={styles.bannerText}>اضغط على الباب لتظهر أحاديثه</Text>
                      <View style={styles.bannerDot} />
                    </View>
                  </View>
                }
                renderItem={({ item }) => {
                  switch (item.kind) {
                    case "chapter":
                      return <ChapterRow chapter={item.chapter} count={item.count} readCount={item.readCount} open={item.open} onToggle={toggleChapter} />;
                    case "intro":
                      return <ChapterIntro chapter={item.chapter} />;
                    case "hadith":
                      return (
                        <View style={styles.babHadith}>
                          <HadithRow
                            hadith={item.hadith}
                            book={selectedBook}
                            isRead={selectedRead.has(item.hadith.n)}
                            isSaved={savedSet.has(riyadhSaveKey(item.hadith.n))}
                            onRead={handleMarkRead}
                            onShare={handleShareHadith}
                            onBookmark={toggleBookmark}
                          />
                        </View>
                      );
                    case "next":
                      return (
                        <View style={styles.babEndRow}>
                          <Pressable accessibilityRole="button" onPress={() => toggleChapter(item.chapter.id)} style={styles.babEndBtn} hitSlop={6}>
                            <Ionicons name="chevron-up" size={15} color={COLORS.textMid} />
                            <Text style={styles.babEndText}>إغلاق الباب</Text>
                          </Pressable>
                          {item.next ? (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`الباب التالي: ${item.next.title}`}
                              onPress={() => item.next && toggleChapter(item.next.id)}
                              style={[styles.babEndBtn, styles.babNextBtn]}
                              hitSlop={6}
                            >
                              <Text style={[styles.babEndText, { color: COLORS.goldLight }]}>الباب التالي</Text>
                              <Ionicons name="chevron-back" size={15} color={COLORS.goldLight} />
                            </Pressable>
                          ) : null}
                        </View>
                      );
                  }
                }}
                ListFooterComponent={(() => {
                  const done = completed.includes(selectedBook.id);
                  const allRead = selectedRead.size >= selectedBook.count;
                  return (
                    <View style={styles.completeWrap}>
                      {done ? (
                        <View style={styles.completedBanner}>
                          <Ionicons name="checkmark-done-circle" size={22} color={COLORS.success} />
                          <Text style={styles.completedText}>هذا الكتاب مكتمل، تقبّل الله منك</Text>
                        </View>
                      ) : (
                        <>
                          <Pressable
                            accessibilityRole="button"
                            disabled={!allRead}
                            style={[styles.completeBtn, !allRead && { opacity: 0.45 }]}
                            onPress={() => handleCompleteBook(selectedBook)}
                          >
                            <Ionicons name="ribbon" size={20} color={COLORS.onGold} />
                            <Text style={styles.completeBtnText}>إتمام الكتاب</Text>
                          </Pressable>
                          {!allRead && <Text style={styles.completeHint}>افتح الأبواب واضغط على كل حديث بعد قراءته، ثم أتمم الكتاب</Text>}
                        </>
                      )}
                    </View>
                  );
                })()}
              />
            </View>
          )}
          <CompletionCelebration visible={celebrating} title={selectedBook?.title ?? ""} onDone={() => setCelebrating(false)} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  pressed: { transform: [{ scale: 0.99 }] },
  /* الأبواب: فهرس مسطّر بلا بطاقات (يختلف عن بطاقات الكتب في الخارج) */
  babRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  babRowOpen: {
    backgroundColor: COLORS.goldTint,
    borderBottomColor: "transparent",
    borderRightWidth: 3,
    borderRightColor: COLORS.gold,
    borderTopLeftRadius: RADIUS.sm,
    borderBottomLeftRadius: RADIUS.sm,
    paddingHorizontal: 10,
    marginTop: 6,
    marginBottom: 12,
  },
  babRowDone: {},
  babNum: { width: 40, alignItems: "center", justifyContent: "center" },
  babNumLabel: { fontSize: 22, color: COLORS.goldDark, fontFamily: FONTS.quranBold, fontWeight: "700" },
  babNumLabelOpen: { color: COLORS.goldInk },
  babDoneDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.successFill, alignItems: "center", justifyContent: "center" },
  babRowTitle: { fontSize: 15.5, lineHeight: 25, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  babRowMeta: { marginTop: 3, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.semiBold, textAlign: "right" },
  babIntroBox: { marginBottom: 12, marginRight: 14, paddingRight: 12, borderRightWidth: 2, borderRightColor: COLORS.goldLight },
  babHadith: { marginRight: 10 },
  babEndRow: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 18, marginRight: 10 },
  babEndBtn: { flexDirection: "row-reverse", alignItems: "center", gap: 4, backgroundColor: COLORS.beige, borderRadius: RADIUS.pill, paddingHorizontal: 14, minHeight: 40 },
  babNextBtn: { backgroundColor: COLORS.brandFill },
  babEndText: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.bold, fontWeight: "700" },
  babIntro: { fontSize: 16, lineHeight: 32, color: COLORS.textMid, fontFamily: FONTS.quranRegular, textAlign: "right" },
  babMore: { marginTop: 4, fontSize: 12.5, color: COLORS.goldInk, fontFamily: FONTS.semiBold, textAlign: "right" },
  sourceCredit: { marginTop: 12, flexDirection: "row-reverse", alignItems: "center", gap: 5, alignSelf: "flex-end" },
  sourceCreditText: { fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textDecorationLine: "underline" },
  emptySearch: { marginTop: 18, fontSize: 14, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  /* ── المحتوى ── */
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  heroSection: {
    marginBottom: 14,
  },

  /* ── بطاقة المقدمة الفخمة ── */
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 26,
    padding: 20,
    marginTop: 12,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    position: "relative",
    overflow: "hidden",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  heroBadgeRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  heroBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  heroBadgeText: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  heroStats: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  heroQuote: {
    color: COLORS.brandDeep,
    fontSize: 16,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
    lineHeight: 28,
    marginBottom: 10,
  },
  heroDesc: {
    color: COLORS.textMid,
    fontSize: 13,
    fontFamily: FONTS.regular,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
  },

  /* ── شريط البحث ── */
  searchBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.brandDeep,
    fontSize: 13.5,
    fontFamily: FONTS.regular,
  },

  /* ── التصنيفات ── */
  categoriesList: {
    flexDirection: "row-reverse",
    gap: 7,
    paddingBottom: 6,
  },
  categoryChip: {
    backgroundColor: COLORS.beige,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryChipActive: {
    backgroundColor: COLORS.brandFill,
    borderColor: COLORS.brandFill,
  },
  categoryText: {
    color: COLORS.textMid,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },
  categoryTextActive: {
    color: COLORS.onBrand,
    fontFamily: FONTS.bold,
  },

  /* ── عنوان القسم ── */
  sectionHeaderRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  sectionHeaderTitle: {
    color: COLORS.brandDeep,
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
  sectionHeaderCount: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },

  /* ── بطاقة الباب ── */
  chapterCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  chapterHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  journeyCard: {
    backgroundColor: COLORS.brandFill,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: 14,
    ...SHADOW.strong,
  },
  journeyTop: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  journeyTitle: { fontSize: 18, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  journeySub: { marginTop: 4, fontSize: 12, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular, textAlign: "right" },
  journeyPct: { fontSize: 30, color: COLORS.goldLight, fontFamily: FONTS.bold, fontWeight: "900" },
  continueBtn: {
    marginTop: 14,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(215,173,65,0.12)",
    borderWidth: 1,
    borderColor: "rgba(215,173,65,0.3)",
    borderRadius: RADIUS.md,
    padding: 12,
  },
  reminderRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6, marginTop: 12 },
  reminderText: { flex: 1, fontSize: 12.5, color: COLORS.textOnDarkMuted, fontFamily: FONTS.semiBold, textAlign: "right" },
  continueLabel: { fontSize: 11.5, color: COLORS.goldLight, fontFamily: FONTS.semiBold, textAlign: "right" },
  continueChapter: { marginTop: 2, fontSize: 14.5, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  continueIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.goldLight, alignItems: "center", justifyContent: "center" },
  chapterCardDone: { borderColor: COLORS.successBorder },
  chapterNumberDone: { backgroundColor: COLORS.successFill, borderColor: COLORS.successFill },
  chapterProgressRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10, marginTop: 12 },
  chapterProgressText: { fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.semiBold, minWidth: 44, textAlign: "left" },
  modalProgress: { flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingHorizontal: 18, paddingBottom: 10 },
  modalProgressText: { fontSize: 12, color: COLORS.textMid, fontFamily: FONTS.semiBold },
  hadithCardRead: { borderColor: COLORS.success, borderWidth: 1.5, backgroundColor: COLORS.successTint },
  hadithNumberBadgeRead: { backgroundColor: COLORS.surface, borderColor: COLORS.successBorder, flexDirection: "row-reverse", alignItems: "center", gap: 3 },
  readHint: { marginTop: 12, fontSize: 11.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
  completeWrap: { paddingHorizontal: 4, paddingTop: 6, paddingBottom: 30, alignItems: "center" },
  completeBtn: {
    width: "100%",
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.goldLight,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    ...SHADOW.card,
  },
  completeBtnText: { fontSize: 16, color: COLORS.onGold, fontFamily: FONTS.bold, fontWeight: "800" },
  completeHint: { marginTop: 8, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular },
  completedBanner: {
    width: "100%",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.successTint,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  completedText: { fontSize: 14.5, color: COLORS.success, fontFamily: FONTS.bold, fontWeight: "700" },
  chapterNumberCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  chapterNumberText: {
    color: COLORS.goldDeep,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  chapterTitlesBox: {
    flex: 1,
    alignItems: "flex-end",
  },
  chapterBookTag: {
    color: COLORS.goldDark,
    fontSize: 11,
    fontFamily: FONTS.bold,
    marginBottom: 2,
  },
  chapterTitleText: {
    color: COLORS.brandDeep,
    fontSize: 17,
    fontFamily: FONTS.extraBold,
    textAlign: "right",
  },
  chapterDescText: {
    color: COLORS.textMid,
    fontSize: 12.5,
    fontFamily: FONTS.regular,
    lineHeight: 20,
    textAlign: "right",
    marginBottom: 10,
  },
  ayahSnippetBox: { borderRightWidth: 2, borderRightColor: COLORS.goldLight, paddingRight: 10, paddingVertical: 2, marginBottom: 10 },
  ayahSnippetText: {
    color: COLORS.brandSoft,
    fontSize: 12.5,
    fontFamily: FONTS.quranRegular,
    textAlign: "right",
  },
  chapterFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.beige,
    paddingTop: 10,
  },
  hadithCountBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
  },
  hadithCountText: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontFamily: FONTS.semiBold,
  },
  openChapterBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
  },
  openChapterText: {
    color: COLORS.goldDark,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },

  /* ── شاشة تفاصيل الباب (Modal) ── */
  modalSafeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
    backgroundColor: COLORS.background,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitleCenter: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  modalBookSmall: {
    color: COLORS.goldDark,
    fontSize: 11,
    fontFamily: FONTS.bold,
  },
  modalChapterName: {
    color: COLORS.brandDeep,
    fontSize: 16.5,
    fontFamily: FONTS.extraBold,
    textAlign: "center",
    marginTop: 2,
  },
  modalIndexBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.brandFill,
    alignItems: "center",
    justifyContent: "center",
  },
  modalIndexNumber: {
    color: COLORS.onBrand,
    fontSize: 13,
    fontFamily: FONTS.bold,
  },
  modalContentList: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  chapterOpeningHero: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 18,
    marginTop: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    position: "relative",
    overflow: "hidden",
  },
  quranFrame: { paddingBottom: 14, marginBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft },
  quranHeaderRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  quranHeaderLabel: {
    color: COLORS.goldDeep,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
  },
  quranAyahFull: {
    color: COLORS.brandDeep,
    fontSize: 16,
    fontFamily: FONTS.quranBold,
    lineHeight: 30,
    textAlign: "right",
    marginBottom: 6,
  },
  quranSurahRef: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
    textAlign: "left",
  },
  chapterIntroDesc: {
    color: COLORS.textMid,
    fontSize: 13.5,
    fontFamily: FONTS.semiBold,
    lineHeight: 22,
    textAlign: "right",
    marginBottom: 14,
  },
  hadithsCountBanner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.beige,
    paddingTop: 10,
  },
  bannerDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.gold,
  },
  bannerText: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },

  /* ── بطاقة الحديث الفردية ── */
  hadithCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  hadithTopRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  hadithNumberBadge: {
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  hadithNumberText: {
    color: COLORS.goldDeep,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
  },
  hadithActions: {
    flexDirection: "row-reverse",
    gap: 6,
  },
  hadithIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  narratorText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    textAlign: "right",
    marginBottom: 8,
  },
  hadithTextWrapper: { paddingVertical: 4, marginBottom: 10 },
  hadithMainText: {
    color: COLORS.brandDeep,
    fontSize: 17,
    fontFamily: FONTS.quranBold,
    lineHeight: 32,
    textAlign: "right",
  },
  sourceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  hadithSourceText: {
    color: COLORS.goldInk,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  explanationBox: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft, paddingTop: 12, gap: 6 },
  explanationTitle: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
    textAlign: "right",
  },
  explanationText: {
    color: COLORS.brandSoft,
    fontSize: 13,
    fontFamily: FONTS.regular,
    lineHeight: 21,
    textAlign: "right",
  },
  benefitSubBox: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 6,
    marginTop: 4,
  },
  benefitText: {
    color: COLORS.success,
    fontSize: 12.5,
    fontFamily: FONTS.semiBold,
    textAlign: "right",
  },
});
