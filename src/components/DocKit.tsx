/**
 * عناصر صفحات «المصادر والمنهج» و«الخصوصية» و«الشروط» و«الدعم»:
 * إطار مزدوج رفيع مثل حواشي المصحف للافتتاحية، وأقسام هادئة على سطح فاتح، وذهبي للتمييز فقط.
 */
import React, { useState } from "react";
import { LayoutAnimation, Linking, Platform, ScrollView, StyleSheet, Text, UIManager, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { FadeInView, PressableScale, ScreenHeader } from "./ui";
import { IslamicWatermark } from "./IslamicWatermark";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { CONTACT_EMAIL } from "../constants/app";
import { toArabicNumerals } from "../utils/arabicNumerals";

type IconName = keyof typeof Ionicons.glyphMap;

if (Platform.OS === "android") UIManager.setLayoutAnimationEnabledExperimental?.(true);

/** يبدّل {EMAIL} بالبريد الحالي */
export const fill = (t: string) => t.replace(/\{EMAIL\}/g, CONTACT_EMAIL);

export const DocScreen: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({ title, subtitle, children }) => (
  <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
    <StatusBar style="auto" />
    <ScreenHeader title={title} subtitle={subtitle} />
    <View style={styles.flex}>
      <FadeInView style={styles.flex}>
        <ScrollArea>{children}</ScrollArea>
      </FadeInView>
    </View>
  </SafeAreaView>
);

// ScrollView منفصل حتى يبقى العنوان ثابتاً فوق
const ScrollArea: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    {children}
  </ScrollView>
);

/** افتتاحية الصفحة: أيقونة في ختم ذهبي، وسطر تمهيدي داخل إطار مزدوج */
export const DocHero: React.FC<{ icon: IconName; text: string; meta?: string }> = ({ icon, text, meta }) => (
  <View style={styles.heroFrame}>
    <View style={styles.heroInner}>
      <IslamicWatermark opacity={0.06} size={170} />
      <View style={styles.seal}>
        <Ionicons name={icon} size={24} color={COLORS.goldInk} />
      </View>
      <Text style={styles.heroText}>{fill(text)}</Text>
      {!!meta && <Text style={styles.heroMeta}>{meta}</Text>}
    </View>
  </View>
);

/** عنوان قسم بخط ذهبي قصير */
export const DocHeading: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <View style={styles.heading}>
    <View style={styles.headingRow}>
      <View style={styles.headingBar} />
      <Text style={styles.headingText}>{title}</Text>
    </View>
    {!!subtitle && <Text style={styles.headingSub}>{subtitle}</Text>}
  </View>
);

/** نقاط مختصرة في شبكة من عمودين */
export const Highlights: React.FC<{ items: { icon: string; text: string }[] }> = ({ items }) => (
  <View style={styles.grid}>
    {items.map((h) => (
      <View key={h.text} style={styles.gridCell}>
        <Ionicons name={h.icon as IconName} size={20} color={COLORS.goldInk} />
        <Text style={styles.gridText}>{h.text}</Text>
      </View>
    ))}
  </View>
);

/** قسم نصي: فقرات ثم نقاط */
export const DocSection: React.FC<{ index?: number; title: string; paragraphs?: string[]; bullets?: string[] }> = ({
  index,
  title,
  paragraphs,
  bullets,
}) => (
  <View style={styles.section}>
    <View style={styles.sectionHead}>
      {index !== undefined && (
        <View style={styles.sectionNo}>
          <Text style={styles.sectionNoText}>{toArabicNumerals(index)}</Text>
        </View>
      )}
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    {paragraphs?.map((p) => (
      <Text key={p} style={styles.para} selectable>
        {fill(p)}
      </Text>
    ))}
    {bullets?.map((b) => (
      <View key={b} style={styles.bullet}>
        <View style={styles.bulletDot} />
        <Text style={styles.bulletText} selectable>
          {fill(b)}
        </Text>
      </View>
    ))}
  </View>
);

/** بطاقة مبدأ من مبادئ المنهج */
export const Principle: React.FC<{ icon: string; title: string; text: string }> = ({ icon, title, text }) => (
  <View style={styles.principle}>
    <View style={styles.principleIcon}>
      <Ionicons name={icon as IconName} size={19} color={COLORS.goldInk} />
    </View>
    <View style={styles.flex}>
      <Text style={styles.principleTitle}>{title}</Text>
      <Text style={styles.principleText}>{text}</Text>
    </View>
  </View>
);

/** بطاقة كتاب: الاسم بخط النسخ، ثم المؤلف والطبعة وموضع استعماله في التطبيق */
export const BookCard: React.FC<{ name: string; author: string; edition: string; use: string; last?: boolean }> = ({
  name,
  author,
  edition,
  use,
  last,
}) => (
  <View style={[styles.book, !last && styles.bookBorder]}>
    <View style={styles.bookSpine} />
    <View style={styles.flex}>
      <Text style={styles.bookName}>{name}</Text>
      <Text style={styles.bookAuthor}>{author}</Text>
      <Text style={styles.bookEdition}>{edition}</Text>
      <View style={styles.bookUse}>
        <Ionicons name="apps-outline" size={12} color={COLORS.textMuted} />
        <Text style={styles.bookUseText}>{use}</Text>
      </View>
    </View>
  </View>
);

/** سؤال شائع يفتح جوابه بالضغط */
export const FaqItem: React.FC<{ q: string; a: string; first?: boolean }> = ({ q, a, first }) => {
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.faq, !first && styles.bookBorder]}>
      <PressableScale
        haptic={false}
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setOpen((o) => !o);
        }}
        accessibilityLabel={q}
        accessibilityState={{ expanded: open }}
        style={styles.faqHead}
      >
        <Text style={styles.faqQ}>{q}</Text>
        <Ionicons name={open ? "remove" : "add"} size={18} color={COLORS.goldInk} />
      </PressableScale>
      {open && (
        <Text style={styles.faqA} selectable>
          {fill(a)}
        </Text>
      )}
    </View>
  );
};

/** بطاقة التواصل بالبريد */
export const ContactCard: React.FC<{ subject?: string }> = ({ subject = "تطبيق مع النبي ﷺ" }) => (
  <PressableScale
    onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`).catch(() => {})}
    accessibilityLabel={`راسلنا على ${CONTACT_EMAIL}`}
    style={styles.contact}
  >
    <View style={styles.contactIcon}>
      <Ionicons name="mail-outline" size={20} color={COLORS.onBrand} />
    </View>
    <View style={styles.flex}>
      <Text style={styles.contactTitle}>راسلنا</Text>
      <Text style={styles.contactMail}>{CONTACT_EMAIL}</Text>
    </View>
    <Ionicons name="chevron-back" size={18} color={COLORS.textOnDarkMuted} />
  </PressableScale>
);

export const DocCard: React.FC<{ children: React.ReactNode }> = ({ children }) => <View style={styles.card}>{children}</View>;

export const DocClosing: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.closing}>
    <Text style={styles.closingStar}>۞</Text>
    <Text style={styles.closingText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  scroll: { paddingBottom: 40 },

  heroFrame: {
    marginHorizontal: 16,
    marginTop: 4,
    padding: 5,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    ...SHADOW.card,
  },
  heroInner: {
    borderRadius: RADIUS.lg - 5,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.goldTint,
    paddingVertical: 22,
    paddingHorizontal: 20,
    alignItems: "center",
    overflow: "hidden",
  },
  seal: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  heroText: { fontSize: 15.5, lineHeight: 28, color: COLORS.textPrimary, fontFamily: FONTS.semiBold, textAlign: "center" },
  heroMeta: { marginTop: 10, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },

  heading: { marginHorizontal: 20, marginTop: 26, marginBottom: 10 },
  headingRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  headingBar: { width: 3, height: 18, borderRadius: 2, backgroundColor: COLORS.gold },
  headingText: { fontSize: 17, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  headingSub: { marginTop: 3, marginRight: 11, fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },

  grid: { marginHorizontal: 16, marginTop: 14, flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 },
  gridCell: {
    width: "48%",
    flexGrow: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    padding: 13,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  gridText: { flex: 1, fontSize: 12.5, lineHeight: 19, color: COLORS.textMid, fontFamily: FONTS.semiBold, textAlign: "right" },

  card: {
    marginHorizontal: 16,
    paddingHorizontal: 16,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.card,
  },

  section: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHead: { flexDirection: "row-reverse", alignItems: "center", gap: 10, marginBottom: 8 },
  sectionNo: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.goldTintStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionNoText: { fontSize: 12.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "800" },
  sectionTitle: { flex: 1, fontSize: 15.5, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  para: { fontSize: 14, lineHeight: 25, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  bullet: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 10, marginTop: 8 },
  bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.gold, marginTop: 10 },
  bulletText: { flex: 1, fontSize: 14, lineHeight: 25, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },

  principle: {
    marginHorizontal: 16,
    marginTop: 10,
    flexDirection: "row-reverse",
    gap: 12,
    padding: 15,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  principleIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  principleTitle: { fontSize: 15, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  principleText: { marginTop: 4, fontSize: 13.5, lineHeight: 23, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },

  book: { flexDirection: "row-reverse", gap: 12, paddingVertical: 15 },
  bookBorder: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  bookSpine: { width: 4, borderRadius: 2, backgroundColor: COLORS.successBorder },
  bookName: { fontSize: 18, lineHeight: 30, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  bookAuthor: { fontSize: 13, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textAlign: "right" },
  bookEdition: { marginTop: 2, fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  bookUse: {
    marginTop: 8,
    alignSelf: "flex-end",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.beige,
  },
  bookUseText: { fontSize: 11.5, color: COLORS.textMid, fontFamily: FONTS.semiBold, textAlign: "right", flexShrink: 1 },

  faq: { paddingVertical: 4 },
  faqHead: { flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingVertical: 12 },
  faqQ: { flex: 1, fontSize: 14.5, lineHeight: 23, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  faqA: { paddingBottom: 14, fontSize: 13.5, lineHeight: 24, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },

  contact: {
    marginHorizontal: 16,
    marginTop: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.brandFill,
    ...SHADOW.strong,
  },
  contactIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.goldDark,
    alignItems: "center",
    justifyContent: "center",
  },
  contactTitle: { fontSize: 15, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  contactMail: { marginTop: 2, fontSize: 13, color: COLORS.goldGlow, fontFamily: FONTS.semiBold, textAlign: "right" },

  closing: { marginTop: 26, marginHorizontal: 30, alignItems: "center", gap: 6 },
  closingStar: { fontSize: 18, color: COLORS.gold },
  closingText: { fontSize: 14, lineHeight: 24, color: COLORS.textMid, fontFamily: FONTS.quranRegular, textAlign: "center" },
});
