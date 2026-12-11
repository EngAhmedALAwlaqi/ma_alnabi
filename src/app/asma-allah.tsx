import React, { memo, useEffect, useMemo, useState } from "react";
import {
  Animated,
  Easing,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { IslamicWatermark } from "../components/IslamicWatermark";

import { useUser } from "../store/UserStore";
import { FadeInView, useReducedMotion, OpacityPressable } from "../components/ui";
import { COLORS } from "../constants/theme";

import { ASMA_ALLAH, type AsmaItem } from "../data/asmaAllah";
import { shareCard } from "../components/ShareCard";

type CategoryKey = "all" | "mercy" | "majesty" | "provision" | "wisdom" | "saved";

const CATEGORIES: { key: CategoryKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "all", label: "الكل", icon: "sparkles" },
  { key: "saved", label: "المفضلة", icon: "bookmark" },
  { key: "mercy", label: "الرحمة والمغفرة", icon: "heart-outline" },
  { key: "majesty", label: "الجلال والقدرة", icon: "shield-checkmark-outline" },
  { key: "provision", label: "الرزق والعطاء", icon: "leaf-outline" },
  { key: "wisdom", label: "الحكمة والعلم", icon: "compass-outline" },
];

const TODAY_FEATURED_INDEX = (() => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)
  );
  return Math.abs(dayOfYear % ASMA_ALLAH.length);
})();

/* بطاقة الاسم في الشبكة: مكوّن منفصل بـ memo حتى لا تُعاد ٩٩ بطاقة مع كل رسم */
interface AsmaGridItemProps {
  item: AsmaItem;
  index: number;
  isSaved: boolean;
  onOpen: (item: AsmaItem) => void;
  onToggleSave: (id: number) => void;
}

const AsmaGridItem = memo(function AsmaGridItem({ item, index, isSaved, onOpen, onToggleSave }: AsmaGridItemProps) {
  return (
      <FadeInView delay={(index % 8) * 45} style={styles.gridCell}>
      <Pressable accessibilityRole="button"
        style={[styles.modernCard, isSaved && dark.savedCard]}
        onPress={() => onOpen(item)}
        android_ripple={{ color: COLORS.beige }}
      >
        {/* الشريط العلوي للبطاقة: الرقم والمفضلة */}
        <View style={styles.cardTopRow}>
          <View style={styles.cardIndexBadge}>
            <Text style={styles.cardIndexText}>
              {toArabicNumerals(item.id)}
            </Text>
          </View>

          <OpacityPressable accessibilityRole="button"
            onPress={() => onToggleSave(item.id)}
            accessibilityLabel={isSaved ? `إزالة ${item.name} من المحفوظات` : `حفظ ${item.name}`}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={16}
              color={isSaved ? COLORS.gold : COLORS.textMuted}
            />
          </OpacityPressable>
        </View>

        {/* الاسم في المنتصف بخط النسخ القرآني المتقن */}
        <View style={styles.cardNameContainer}>
          <Text style={styles.cardNameText}>{item.name}</Text>
        </View>

        {/* خط زخرفي متلاشي */}
        <View style={styles.cardDivider} />

        {/* نبذة عن المعنى بخط نظيف */}
        <Text style={styles.cardMeaningText} numberOfLines={2}>
          {item.meaning || "ورد في السنة النبوية"}
        </Text>

        {/* مؤشر تفاعلي أنيق أسفل الكرت */}
        <View style={styles.cardFooter}>
          <Text style={styles.cardFooterText}>المعنى والدليل</Text>
          <Ionicons name="chevron-back" size={13} color={COLORS.goldDark} />
        </View>
      </Pressable>
      </FadeInView>
  );
});

export default function AsmaAllahScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("all");
  const { state: userState, toggleSavedName } = useUser();
  const savedIds = userState.savedNames;
  const [glow] = useState(() => new Animated.Value(0));
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [glow, reduceMotion]);
  const [selectedItem, setSelectedItem] = useState<AsmaItem | null>(null);
  const [modalTab, setModalTab] = useState<"meaning" | "evidence">("meaning");

  const featuredName = ASMA_ALLAH[TODAY_FEATURED_INDEX];

  // تصفية الأسماء
  const filteredNames = useMemo(() => {
    let result = ASMA_ALLAH;

    if (selectedCategory === "saved") {
      result = result.filter((item) => savedIds.includes(item.id));
    } else if (selectedCategory !== "all") {
      result = result.filter((item) => item.category === selectedCategory);
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.name.includes(q) ||
          item.meaning.includes(q) ||
          item.evidence.includes(q) ||
          String(item.id) === q
      );
    }

    return result;
  }, [selectedCategory, searchQuery, savedIds]);

  const toggleSave = (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    toggleSavedName(id);
  };

  const handleOpenItem = (item: AsmaItem) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedItem(item);
    setModalTab("meaning");
  };

  const handleShare = (item: AsmaItem) => {
    const hasMeaning = !!item.meaning;
    shareCard({
      kind: "من أسماء الله الحسنى",
      icon: "sparkles-outline",
      title: item.name,
      text: hasMeaning ? item.meaning : item.evidence || item.evidenceRef,
      source: hasMeaning ? item.meaningSource : item.evidence ? item.evidenceRef : undefined,
      note: hasMeaning ? `الدليل: ${item.evidenceRef}` : undefined,
      message: `من أسماء الله الحسنى:\n\n${item.name}\n\n${item.meaning ? `المعنى: ${item.meaning} (${item.meaningSource})\n\n` : ""}الدليل: ${item.evidence ? `${item.evidence} ` : ""}(${item.evidenceRef})\n\n— تطبيق مع النبي ﷺ`,
    });
  };

  const goNext = () => {
    if (!selectedItem) return;
    const currentIdx = ASMA_ALLAH.findIndex((i) => i.id === selectedItem.id);
    if (currentIdx < ASMA_ALLAH.length - 1) {
      Haptics.selectionAsync().catch(() => {});
      setSelectedItem(ASMA_ALLAH[currentIdx + 1]);
    }
  };

  const goPrev = () => {
    if (!selectedItem) return;
    const currentIdx = ASMA_ALLAH.findIndex((i) => i.id === selectedItem.id);
    if (currentIdx > 0) {
      Haptics.selectionAsync().catch(() => {});
      setSelectedItem(ASMA_ALLAH[currentIdx - 1]);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* ── 1. الرأس العصري ── */}
      <View style={styles.header}>
        <OpacityPressable accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityLabel="رجوع"
        >
          <Ionicons name="chevron-forward" size={22} color={COLORS.brand} />
        </OpacityPressable>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>أسماء الله الحسنى</Text>
          <View style={styles.headerSubtitleRow}>
            <View style={styles.goldDot} />
            <Text style={styles.headerSubtitle}>
              {toArabicNumerals(ASMA_ALLAH.length)} اسماً، كما جمعها ابن عثيمين
            </Text>
          </View>
        </View>

        <OpacityPressable accessibilityRole="button"
          onPress={() => setSelectedCategory(selectedCategory === "saved" ? "all" : "saved")}
          style={[styles.savedHeaderBtn, selectedCategory === "saved" && styles.savedHeaderBtnActive]}
        >
          <Ionicons
            name={selectedCategory === "saved" ? "bookmark" : "bookmark-outline"}
            size={19}
            color={selectedCategory === "saved" ? COLORS.onBrand : COLORS.brand}
          />
        </OpacityPressable>
      </View>

      {/* ── 2. محتوى القائمة القابل للتمرير ── */}
      <FlatList
        data={filteredNames}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerComponents}>
            {/* بطاقة اسم اليوم المميزة (Hero Card) */}
            {searchQuery === "" && selectedCategory === "all" && (
              <Pressable accessibilityRole="button"
                style={[styles.featuredCard, dark.card]}
                onPress={() => handleOpenItem(featuredName)}
              >
                <IslamicWatermark opacity={0.08} size={190} />

                <View style={styles.featuredBadgeRow}>
                  <View style={[styles.featuredBadge, dark.badge]}>
                    <Ionicons name="sparkles" size={13} color={COLORS.goldLight} />
                    <Text style={[styles.featuredBadgeText, dark.badgeText]}>اسم اليوم للتأمل</Text>
                  </View>
                  <Text style={[styles.featuredNumber, dark.muted]}>
                    #{toArabicNumerals(featuredName.id)}
                  </Text>
                </View>

                <View style={styles.featuredCenter}>
                  <Animated.View
                    style={[
                      dark.glow,
                      {
                        opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.16] }),
                        transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) }],
                      },
                    ]}
                  />
                  <Text style={[styles.featuredName, dark.name]}>{featuredName.name}</Text>
                  <Text style={[styles.featuredMeaning, dark.meaning]} numberOfLines={3}>
                    {featuredName.meaning || "ورد في السنة النبوية"}
                  </Text>
                </View>

                <View style={[styles.featuredFooter, dark.footer]}>
                  <View style={[styles.featuredAction, dark.action]}>
                    <Text style={[styles.featuredActionText, dark.actionText]}>المعنى والدليل</Text>
                    <Ionicons name="arrow-back" size={14} color={COLORS.onGold} />
                  </View>
                  <View style={styles.featuredRubElHizb}>
                    <Ionicons name="diamond" size={10} color={COLORS.goldDark} />
                  </View>
                </View>
              </Pressable>
            )}

            {/* شريط البحث الذكي العصري */}
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="ابحث بالاسم أو المعنى أو الرقم..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                textAlign="right"
              />
              {searchQuery.length > 0 && (
                <OpacityPressable accessibilityRole="button" onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                </OpacityPressable>
              )}
            </View>

            {/* شريط التصنيفات بالكبسولات */}
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={CATEGORIES}
              keyExtractor={(cat) => cat.key}
              contentContainerStyle={styles.categoriesList}
              renderItem={({ item }) => {
                const isActive = selectedCategory === item.key;
                return (
                  <OpacityPressable accessibilityRole="button"
                    style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setSelectedCategory(item.key);
                    }}
                  >
                    <Ionicons
                      name={item.icon}
                      size={13}
                      color={isActive ? COLORS.onBrand : COLORS.textMuted}
                    />
                    <Text
                      style={[styles.categoryText, isActive && styles.categoryTextActive]}
                    >
                      {item.label}
                    </Text>
                  </OpacityPressable>
                );
              }}
            />

            {/* عنوان النتائج والعدد */}
            <View style={styles.resultsInfoRow}>
              <Text style={styles.resultsCount}>
                {toArabicNumerals(filteredNames.length)} اسماً
              </Text>
              <Text style={styles.resultsLabel}>
                {selectedCategory === "saved"
                  ? "المحفوظات"
                  : selectedCategory === "all"
                  ? "جميع الأسماء الجليلة"
                  : CATEGORIES.find((c) => c.key === selectedCategory)?.label}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <AsmaGridItem
            item={item}
            index={index}
            isSaved={savedIds.includes(item.id)}
            onOpen={handleOpenItem}
            onToggleSave={toggleSave}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="sparkles-outline" size={42} color={COLORS.goldInk} />
            <Text style={styles.emptyTitle}>لا توجد نتائج مطابقة</Text>
            <Text style={styles.emptySubtitle}>
              جرّب البحث بكلمة أخرى أو تصفح جميع الأسماء
            </Text>
          </View>
        }
      />

      {/* ── 3. الـ Bottom Sheet المعاصر للتأمل والتدبر ── */}
      <Modal
        visible={!!selectedItem}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <Pressable accessibilityRole="button"
          style={styles.modalOverlay}
          onPress={() => setSelectedItem(null)}
        >
          <Pressable accessibilityRole="button" style={styles.modalSheet} onPress={() => {}}>
            {selectedItem && (
              <>
                {/* مقبض السحب */}
                <View style={styles.sheetPill} />

                {/* الشريط العلوي للـ Sheet */}
                <View style={styles.sheetTopRow}>
                  <OpacityPressable accessibilityRole="button"
                    onPress={() => setSelectedItem(null)}
                    style={styles.sheetCloseBtn}
                  >
                    <Ionicons name="close" size={19} color={COLORS.textMid} />
                  </OpacityPressable>

                  <View style={styles.sheetIndexBadge}>
                    <Text style={styles.sheetIndexText}>
                      الاسم #{toArabicNumerals(selectedItem.id)} من {toArabicNumerals(99)}
                    </Text>
                  </View>

                  <View style={styles.sheetActions}>
                    <OpacityPressable accessibilityRole="button"
                      onPress={() => handleShare(selectedItem)}
                      style={styles.sheetActionBtn}
                    >
                      <Ionicons name="share-social-outline" size={18} color={COLORS.textMid} />
                    </OpacityPressable>
                    <OpacityPressable accessibilityRole="button"
                      onPress={() => toggleSave(selectedItem.id)}
                      style={styles.sheetActionBtn}
                    >
                      <Ionicons
                        name={savedIds.includes(selectedItem.id) ? "bookmark" : "bookmark-outline"}
                        size={18}
                        color={savedIds.includes(selectedItem.id) ? COLORS.goldDark : COLORS.textMid}
                      />
                    </OpacityPressable>
                  </View>
                </View>

                {/* اسم الله الجليل في إطار جمالي راقٍ */}
                <View style={styles.sheetHeroBox}>
                  <IslamicWatermark opacity={0.06} size={150} />
                  <Text style={styles.sheetHeroName}>{selectedItem.name}</Text>
                  <View style={styles.goldOrnament}>
                    <View style={styles.ornamentLine} />
                    <Ionicons name="diamond" size={10} color={COLORS.goldDark} />
                    <View style={styles.ornamentLine} />
                  </View>
                </View>

                {/* تبويبان: المعنى (من التفسير الميسر) والدليل (آية أو حديث) */}
                <View style={styles.sheetTabsRow}>
                  <OpacityPressable accessibilityRole="button"
                    style={[styles.sheetTab, modalTab === "meaning" && styles.sheetTabActive]}
                    onPress={() => setModalTab("meaning")}
                  >
                    <Text style={[styles.sheetTabText, modalTab === "meaning" && styles.sheetTabTextActive]}>المعنى</Text>
                  </OpacityPressable>

                  <OpacityPressable accessibilityRole="button"
                    style={[styles.sheetTab, modalTab === "evidence" && styles.sheetTabActive]}
                    onPress={() => setModalTab("evidence")}
                  >
                    <Text style={[styles.sheetTabText, modalTab === "evidence" && styles.sheetTabTextActive]}>الدليل</Text>
                  </OpacityPressable>
                </View>

                {/* مساحة المحتوى الخاص بالتبويب */}
                <View style={styles.tabContentCard}>
                  {modalTab === "meaning" && (
                    <View style={styles.tabContentInner}>
                      <View style={styles.tabBadge}>
                        <Ionicons name="book-outline" size={14} color={COLORS.goldDark} />
                        <Text style={styles.tabBadgeTitle}>المعنى</Text>
                      </View>
                      {selectedItem.meaning ? (
                        <>
                          <Text style={styles.tabBodyText}>{selectedItem.meaning}</Text>
                          <Text style={styles.tabSourceText}>{selectedItem.meaningSource}</Text>
                        </>
                      ) : (
                        <Text style={styles.tabBodyText}>اسم ثابت في السنة، ولم نُضف شرحه بعد لعدم وجود مصدر موثّق له في التطبيق. دليله في تبويب «الدليل».</Text>
                      )}
                    </View>
                  )}

                  {modalTab === "evidence" && (
                    <View style={styles.tabContentInner}>
                      <View style={styles.tabBadge}>
                        <Ionicons name={selectedItem.from === "quran" ? "book-outline" : "chatbubble-ellipses-outline"} size={14} color={COLORS.goldDark} />
                        <Text style={styles.tabBadgeTitle}>{selectedItem.from === "quran" ? "من القرآن الكريم" : "من السنة النبوية"}</Text>
                      </View>
                      {selectedItem.evidence ? (
                        <Text style={selectedItem.from === "quran" ? styles.tabVerseText : styles.tabBodyText}>{selectedItem.evidence}</Text>
                      ) : null}
                      <Text style={styles.tabSourceText}>{selectedItem.evidenceRef}</Text>
                    </View>
                  )}
                </View>

                {/* أزرار التنقل السلس بين الأسماء */}
                <View style={styles.sheetNavRow}>
                  <OpacityPressable accessibilityRole="button"
                    style={[
                      styles.sheetNavBtn,
                      selectedItem.id >= 99 && styles.sheetNavBtnDisabled,
                    ]}
                    onPress={goNext}
                    disabled={selectedItem.id >= 99}
                  >
                    <Ionicons
                      name="chevron-back"
                      size={18}
                      color={selectedItem.id >= 99 ? COLORS.border : COLORS.brand}
                    />
                    <Text
                      style={[
                        styles.sheetNavText,
                        selectedItem.id >= 99 && styles.sheetNavTextDisabled,
                      ]}
                    >
                      الاسم التالي
                    </Text>
                  </OpacityPressable>

                  <View style={styles.sheetNavCenter}>
                    <Text style={styles.sheetNavCounter}>
                      {toArabicNumerals(selectedItem.id)} / {toArabicNumerals(99)}
                    </Text>
                  </View>

                  <OpacityPressable accessibilityRole="button"
                    style={[
                      styles.sheetNavBtn,
                      selectedItem.id <= 1 && styles.sheetNavBtnDisabled,
                    ]}
                    onPress={goPrev}
                    disabled={selectedItem.id <= 1}
                  >
                    <Text
                      style={[
                        styles.sheetNavText,
                        selectedItem.id <= 1 && styles.sheetNavTextDisabled,
                      ]}
                    >
                      الاسم السابق
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={selectedItem.id <= 1 ? COLORS.border : COLORS.brand}
                    />
                  </OpacityPressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  gridCell: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  /* ── الرأس ── */
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleBox: {
    alignItems: "center",
  },
  headerTitle: {
    color: COLORS.brandDeep,
    fontSize: 20,
    fontFamily: FONTS.extraBold,
  },
  headerSubtitleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  goldDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.gold,
  },
  headerSubtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },
  savedHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  savedHeaderBtnActive: {
    backgroundColor: COLORS.brandFill,
    borderColor: COLORS.brandFill,
  },

  /* ── قائمة الأسماء ── */
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 36,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 12,
  },
  headerComponents: {
    marginBottom: 14,
  },

  /* ── بطاقة اسم اليوم المميزة ── */
  featuredCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 18,
    marginTop: 12,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    position: "relative",
    overflow: "hidden",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  featuredBadgeRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  featuredBadge: {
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
  featuredBadgeText: {
    color: COLORS.goldDeep,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
  },
  featuredNumber: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  featuredCenter: {
    alignItems: "center",
    marginVertical: 12,
  },
  featuredName: {
    color: COLORS.brandDeep,
    fontSize: 38,
    fontFamily: FONTS.quranBold,
    letterSpacing: 0.5,
    textAlign: "center",
    marginBottom: 6,
  },
  featuredMeaning: {
    color: COLORS.textMid,
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 12,
  },
  featuredFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.beige,
    paddingTop: 10,
    marginTop: 4,
  },
  featuredAction: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  featuredActionText: {
    color: COLORS.brand,
    fontSize: 12.5,
    fontFamily: FONTS.bold,
  },
  featuredRubElHizb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  /* ── شريط البحث ── */
  searchBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 46,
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

  /* ── كبسولات التصنيفات ── */
  categoriesList: {
    flexDirection: "row-reverse",
    gap: 7,
    paddingBottom: 6,
  },
  categoryChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.beige,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  categoryChipActive: {
    backgroundColor: COLORS.brandFill,
    borderColor: COLORS.brandFill,
  },
  categoryText: {
    color: COLORS.textMid,
    fontSize: 11.5,
    fontFamily: FONTS.semiBold,
  },
  categoryTextActive: {
    color: COLORS.onBrand,
    fontFamily: FONTS.bold,
  },

  /* ── معلومات النتائج ── */
  resultsInfoRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  resultsLabel: {
    color: COLORS.brand,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  resultsCount: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },

  /* ── بطاقات الشبكة (Grid Cards) بتصميم فاخر بلون موحد ── */
  modernCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    justifyContent: "space-between",
    minHeight: 160,
  },
  cardTopRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardIndexBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cardIndexText: {
    color: COLORS.goldDeep,
    fontSize: 11,
    fontFamily: FONTS.bold,
  },
  cardNameContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  cardNameText: {
    color: COLORS.brandDeep,
    fontSize: 22,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.beige,
    marginBottom: 8,
  },
  cardMeaningText: {
    color: COLORS.textMid,
    fontSize: 11.5,
    fontFamily: FONTS.regular,
    lineHeight: 18,
    textAlign: "right",
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 3,
    marginTop: 8,
  },
  cardFooterText: {
    color: COLORS.goldDark,
    fontSize: 11,
    fontFamily: FONTS.bold,
  },

  /* ── حالة القائمة الفارغة ── */
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    color: COLORS.brandDeep,
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontFamily: FONTS.regular,
    textAlign: "center",
  },

  /* ── الـ Modal / Bottom Sheet ── */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(22, 11, 2, 0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.surfaceWarm,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.shadowStrong,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 20,
    maxHeight: "88%",
  },
  sheetPill: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: "center",
    marginBottom: 14,
  },
  sheetTopRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetIndexBadge: {
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sheetIndexText: {
    color: COLORS.goldDeep,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
  },
  sheetActions: {
    flexDirection: "row-reverse",
    gap: 6,
  },
  sheetActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },

  /* مساحة الاسم في الـ Modal */
  sheetHeroBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    position: "relative",
    overflow: "hidden",
  },
  sheetHeroName: {
    color: COLORS.brandDeep,
    fontSize: 44,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
    letterSpacing: 1,
  },
  goldOrnament: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  ornamentLine: {
    width: 40,
    height: 1,
    backgroundColor: COLORS.border,
  },

  /* تبويبات الـ Modal */
  sheetTabsRow: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.beige,
    borderRadius: 16,
    padding: 3,
    marginBottom: 14,
    gap: 4,
  },
  sheetTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetTabActive: {
    backgroundColor: COLORS.brandFill,
  },
  sheetTabText: {
    color: COLORS.textMid,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },
  sheetTabTextActive: {
    color: COLORS.onBrand,
    fontFamily: FONTS.bold,
  },

  /* محتوى التبويب */
  tabContentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    marginBottom: 16,
    minHeight: 120,
  },
  tabContentInner: {
    gap: 10,
  },
  tabBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  tabBadgeTitle: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  tabBodyText: {
    color: COLORS.brand,
    fontSize: 14.5,
    fontFamily: FONTS.semiBold,
    lineHeight: 25,
    textAlign: "right",
  },
  tabVerseText: {
    color: COLORS.brandDeep,
    fontSize: 18,
    fontFamily: FONTS.quranBold,
    lineHeight: 36,
    textAlign: "right",
  },
  tabSourceText: {
    marginTop: 8,
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.regular,
    textAlign: "right",
  },

  /* أزرار التنقل السفلية */
  sheetNavRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetNavBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.beige,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  sheetNavBtnDisabled: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.borderSoft,
  },
  sheetNavText: {
    color: COLORS.brand,
    fontSize: 13,
    fontFamily: FONTS.bold,
  },
  sheetNavTextDisabled: {
    color: COLORS.textOnDarkMuted,
  },
  sheetNavCenter: {
    alignItems: "center",
  },
  sheetNavCounter: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },
});

/* بطاقة «اسم اليوم» الداكنة */
const dark = StyleSheet.create({
  card: { backgroundColor: COLORS.brandFill, borderColor: COLORS.heroBorder },
  badge: { backgroundColor: "rgba(215,173,65,0.14)", borderColor: "rgba(215,173,65,0.35)" },
  badgeText: { color: COLORS.goldLight },
  muted: { color: COLORS.textOnDarkMuted },
  glow: { position: "absolute", width: 150, height: 150, borderRadius: 75, backgroundColor: COLORS.gold, alignSelf: "center", top: -36 },
  footer: { borderTopColor: "rgba(215,173,65,0.2)" },
  name: { color: COLORS.goldGlow, fontSize: 54 },
  meaning: { color: COLORS.heroLine },
  action: { backgroundColor: COLORS.goldLight, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  actionText: { color: COLORS.onGold },
  savedCard: { borderColor: COLORS.textOnDarkMuted, backgroundColor: COLORS.surfaceWarm },
});
