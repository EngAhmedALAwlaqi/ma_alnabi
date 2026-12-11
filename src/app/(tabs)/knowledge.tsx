import React, {
  useCallback,
  useMemo,
  useState,
  useEffect,
} from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TabBarSafeArea } from "../../components/TabBarSafeArea";
import { StatusBar } from "expo-status-bar";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { TopHeader } from "../../components/TopHeader";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals } from "../../utils/arabicNumerals";
import { COLORS } from "../../constants/theme";
import { SkyBand } from "../../components/SkyBand";

// ─── Palette (مطابقة لهوية التطبيق بالكامل) ───────────────────────────────────
const P = {
  bg: COLORS.background,
  brownDeep: COLORS.brandDeep,
  brown: COLORS.textPrimary,
  brownMid: COLORS.brandMid,
  brownLight: COLORS.textMid,
  gold: COLORS.gold,
  goldWarm: COLORS.goldLight,
  goldPale: COLORS.cream,
  goldBorder: COLORS.border,
  cream: COLORS.surface,
  beige: COLORS.mapLandLight,
  border: COLORS.border,
  textDark: COLORS.brandDeep,
  textMid: COLORS.textMid,
  textLight: COLORS.textMuted,
};

// ─── Category Data ───────────────────────────────────────────────────────────
type FilterKey = "all" | "seerah" | "hadith" | "akhlaq";

interface Category {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  iconFamily: "ionicons" | "material";
  icon: string;
  filters: FilterKey[];
  tag: string;
}

const CATEGORIES: Category[] = [
  {
    id: "sunan",
    num: "١",
    title: "سنن النبي ﷺ",
    subtitle: "الرواتب والضحى والوتر، بفضلها ودليلها",
    iconFamily: "ionicons",
    icon: "sunny-outline",
    filters: ["hadith"],
    tag: "الهدي",
  },
  {
    id: "duas",
    num: "٢",
    title: "أدعية النبي ﷺ",
    subtitle: "جوامع الدعاء التي كان يدعو بها",
    iconFamily: "ionicons",
    icon: "hand-left-outline",
    filters: ["hadith"],
    tag: "الهدي",
  },
  {
    id: "1",
    num: "٣",
    title: "شجرة النسب والعائلة",
    subtitle: "نسبه الشريف وآل بيته الأطهار",
    iconFamily: "material",
    icon: "family-tree",
    filters: ["seerah"],
    tag: "السيرة",
  },
  {
    id: "2",
    num: "٤",
    title: "الشمائل المحمدية",
    subtitle: "صفاته ونعوته الشريفة كأنك تراه ﷺ",
    iconFamily: "ionicons",
    icon: "sparkles",
    filters: ["seerah", "akhlaq"],
    tag: "الشمائل",
  },
  {
    id: "3",
    num: "٥",
    title: "الغزوات والخرائط",
    subtitle: "خريطة تفاعلية وخط زمني هجري",
    iconFamily: "ionicons",
    icon: "map",
    filters: ["seerah"],
    tag: "السيرة",
  },
  {
    id: "5",
    num: "٦",
    title: "الصحابة رضي الله عنهم",
    subtitle: "سيّر من أحبّوه وجاهدوا في سبيله ﷺ",
    iconFamily: "ionicons",
    icon: "people",
    filters: ["seerah"],
    tag: "السيرة",
  },
  {
    id: "6",
    num: "٧",
    title: "يوم في حياة النبي ﷺ",
    subtitle: "من صلاة الفجر حتى المنام الشريف",
    iconFamily: "ionicons",
    icon: "time",
    filters: ["seerah"],
    tag: "السيرة",
  },
  {
    id: "7",
    num: "٨",
    title: "دبلوماسية النبي ﷺ",
    subtitle: "الرسائل والسفراء والعهود والمواثيق",
    iconFamily: "ionicons",
    icon: "document-text",
    filters: ["seerah"],
    tag: "السيرة",
  },
  {
    id: "8",
    num: "٩",
    title: "تعامله مع أهله وبيته",
    subtitle: "الشمائل النبوية في المودة والوفاء وحسن العشرة",
    iconFamily: "ionicons",
    icon: "heart",
    filters: ["akhlaq"],
    tag: "الأخلاق",
  },
  {
    id: "9",
    num: "١٠",
    title: "المعجزات النبوية",
    subtitle: "دلائل النبوة ومعجزاته الباهرة",
    iconFamily: "ionicons",
    icon: "sparkles",
    filters: ["seerah"],
    tag: "السيرة",
  },
];

// ─── Icon Helper ─────────────────────────────────────────────────────────────
const CatIcon: React.FC<{
  iconFamily: "ionicons" | "material";
  icon: string;
  size: number;
  color: string;
}> = ({ iconFamily, icon, size, color }) =>
  iconFamily === "ionicons" ? (
    <Ionicons
      name={icon as keyof typeof Ionicons.glyphMap}
      size={size}
      color={color}
    />
  ) : (
    <MaterialCommunityIcons
      name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
      size={size}
      color={color}
    />
  );

// ─── Unified Elegant Category Card ──────────────────────────────────────────
const UnifiedCategoryCard: React.FC<{
  item: Category;
  index: number;
  onPress: (c: Category) => void;
}> = ({ item, index, onPress }) => {
  const [enterAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.spring(enterAnim, {
      toValue: 1,
      delay: Math.min(index * 60, 400),
      friction: 8,
      tension: 65,
      useNativeDriver: true,
    }).start();
  }, [enterAnim, index]);

  const translateY = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  return (
    <Animated.View
      style={[
        styles.cardItemWrapper,
        {
          opacity: enterAnim,
          transform: [{ translateY }, { scale: scaleAnim }],
        },
      ]}
    >
      <Pressable
        onPressIn={() =>
          Animated.spring(scaleAnim, {
            toValue: 0.98,
            friction: 10,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 6,
            useNativeDriver: true,
          }).start()
        }
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
            () => {},
          );
          onPress(item);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}، ${item.subtitle}`}
      >
        <View style={styles.cardItem}>
          {/* شريط ذهبي أيمن ناعم */}

          {/* دائرة الأيقونة الفاخرة */}
          <View style={styles.cardIconCircle}>
            <CatIcon
              iconFamily={item.iconFamily}
              icon={item.icon}
              size={22}
              color={P.brownMid}
            />
          </View>

          {/* نصوص البطاقة */}
          <View style={styles.cardTextBlock}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <View style={styles.cardTagBadge}>
                <Text style={styles.cardTagText}>{item.tag}</Text>
              </View>
            </View>
            <Text style={styles.cardSubtitle} numberOfLines={1}>
              {item.subtitle}
            </Text>
          </View>

          {/* رقم الباب والسهم */}
          <View style={styles.cardLeftCol}>
            <Text style={styles.cardNum}>{item.num}</Text>
            <Ionicons name="chevron-back" size={17} color={P.textLight} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

// ─── Search Bar ──────────────────────────────────────────────────────────────
const SearchBar: React.FC<{ value: string; onChange: (v: string) => void }> = ({
  value,
  onChange,
}) => {
  // حالة التركيز تغيّر لون الحد مباشرة (بدون تحريك لون على خيط JS)
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.searchWrap, { borderColor: focused ? P.gold : P.border }]}>
      <Ionicons name="search" size={18} color={value ? P.gold : P.textLight} />
      <TextInput
        style={styles.searchInput}
        placeholder="ابحث: بدر، الصحابة، السواك..."
        placeholderTextColor={P.textLight}
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        textAlign="right"
        returnKeyType="search"
      />
      {value.length > 0 && (
        <Pressable accessibilityRole="button" accessibilityLabel="مسح البحث" onPress={() => onChange("")}>
          <Ionicons name="close-circle" size={17} color={P.textLight} />
        </Pressable>
      )}
    </View>
  );
};

// ─── Header Info ─────────────────────────────────────────────────────────────
const ScreenHeaderTitle: React.FC = () => {
  return (
    <View style={styles.screenHeader}>
      <Text style={styles.screenHeaderTitle}>عن النبي ﷺ</Text>
      <Text style={styles.screenHeaderSubtitle}>
        أبواب ميسرة لتعرف نبيك ﷺ أكثر
      </Text>
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function KnowledgeScreen() {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim();
    if (q === "") return CATEGORIES;
    return CATEGORIES.filter(
      (c) =>
        c.title.includes(q) ||
        c.subtitle.includes(q) ||
        c.tag.includes(q)
    );
  }, [searchQuery]);

  const handleCardPress = useCallback((item: Category) => {
    switch (item.id) {
      case "sunan":
        router.push("/sunan");
        break;
      case "duas":
        router.push("/duas");
        break;
      case "1":
        router.push("/family-tree");
        break;
      case "2":
        router.push("/shamael");
        break;
      case "3":
        router.push("/battles");
        break;
      case "5":
        router.push("/companions");
        break;
      case "6":
        router.push("/day-in-life");
        break;
      case "7":
        router.push("/diplomacy");
        break;
      case "8":
        router.push("/dealings");
        break;
      case "9":
        router.push("/miracles");
        break;
      default:
        // للأقسام التي لم يرسل المستخدم تصميمها بعد
        break;
    }
  }, []);


  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar style="auto" />
      <TabBarSafeArea>

      {/* الشريط العلوي المشترك */}
      <TopHeader />

      {/* المحتوى القابل للتمرير */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* سماء هادئة خلف العنوان والبحث */}
        <View>
          <SkyBand height={190} />

          {/* عنوان ووصف الشاشة */}
          <ScreenHeaderTitle />

          {/* شريط البحث */}
          <View style={styles.searchSection}>
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </View>
        </View>

        {/* عداد الأبواب */}
        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {toArabicNumerals(filtered.length)} أبواب متاحة
          </Text>
        </View>

        {/* قائمة البطاقات الموحدة */}
        {filtered.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Ionicons name="search-outline" size={34} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>
              لا توجد نتائج لـ «{searchQuery}»
            </Text>
            <Text style={styles.emptySub}>
              جرّب البحث بكلمة أخرى مثل: السيرة، الصحابة، الغزوات
            </Text>
          </View>
        ) : (
          <View style={styles.cardsContainer}>
            {filtered.map((item, index) => (
              <UnifiedCategoryCard
                key={item.id}
                item={item}
                index={index}
                onPress={handleCardPress}
              />
            ))}
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
      </TabBarSafeArea>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const CARD_RADIUS = 22;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: P.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 8,
  },

  // ── Header Title ──
  screenHeader: {
    paddingHorizontal: 18,
    paddingTop: 34,
    paddingBottom: 22,
    alignItems: "flex-end",
  },
  screenHeaderTitle: {
    color: P.textDark,
    fontSize: 28,
    fontFamily: FONTS.extraBold,
    textAlign: "right",
  },
  screenHeaderSubtitle: {
    color: P.textLight,
    fontSize: 13,
    fontFamily: FONTS.regular,
    marginTop: 2,
    textAlign: "right",
  },

  // ── Search ──
  searchSection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchWrap: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: P.cream,
    borderRadius: 20,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
    shadowColor: P.brownMid,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: P.textDark,
  },

  // ── Result count ──
  resultRow: {
    paddingHorizontal: 20,
    marginBottom: 10,
    flexDirection: "row-reverse",
  },
  resultText: {
    fontSize: 12.5,
    fontFamily: FONTS.semiBold,
    color: P.textLight,
  },

  // ── Cards List Container ──
  cardsContainer: {
    paddingHorizontal: 16,
    gap: 11,
  },
  cardItemWrapper: {},
  cardItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: P.cream,
    borderRadius: CARD_RADIUS,
    borderWidth: 1.2,
    borderColor: P.border,
    overflow: "hidden",
    paddingVertical: 14,
    paddingRight: 16,
    paddingLeft: 14,
    gap: 12,
    shadowColor: P.brownMid,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: P.beige,
    borderWidth: 1.2,
    borderColor: P.goldBorder,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardTextBlock: {
    flex: 1,
    alignItems: "flex-end",
    gap: 3,
  },
  cardTitleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  cardTitle: {
    color: P.textDark,
    fontSize: 15,
    fontFamily: FONTS.bold,
    textAlign: "right",
  },
  cardTagBadge: {
    backgroundColor: P.goldPale,
    borderWidth: 1,
    borderColor: P.goldBorder,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  cardTagText: {
    color: P.brownLight,
    fontSize: 11,
    fontFamily: FONTS.semiBold,
  },
  cardSubtitle: {
    color: P.textLight,
    fontSize: 12,
    fontFamily: FONTS.regular,
    textAlign: "right",
  },
  cardLeftCol: {
    alignItems: "center",
    flexShrink: 0,
    gap: 2,
  },
  cardNum: {
    color: P.gold,
    fontSize: 18,
    fontFamily: FONTS.extraBold,
  },

  // ── Empty State ──
  emptyWrap: {
    paddingVertical: 50,
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 30,
  },
  emptyIcon: {
    fontSize: 44,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: P.textDark,
    textAlign: "center",
  },
  emptySub: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: P.textLight,
    textAlign: "center",
    lineHeight: 20,
  },
});
