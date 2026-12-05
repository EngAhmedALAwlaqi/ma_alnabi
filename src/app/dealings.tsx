import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ClosingVerse, ExpandableCard, KnowledgeScreen, TabsBar, TopicHero } from "../components/KnowledgeKit";
import { FadeInView, SectionTitle } from "../components/ui";
import { DEALINGS_CATEGORIES } from "../data/dealingsData";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";

const asIcon = (name: string) => name as keyof typeof Ionicons.glyphMap;

export default function DealingsScreen() {
  const [tab, setTab] = useState(DEALINGS_CATEGORIES[0].id);
  const category = DEALINGS_CATEGORIES.find((c) => c.id === tab) ?? DEALINGS_CATEGORIES[0];
  const totalStories = DEALINGS_CATEGORIES.reduce((n, c) => n + c.stories.length, 0);

  return (
    <KnowledgeScreen title="تعامله مع أهله وبيته" subtitle="المودة والوفاء وحسن العشرة">
      <TopicHero
        icon="home"
        label="خير الناس لأهله"
        stats={`${toArabicNumerals(totalStories)} موقفاً`}
        quote="«خيركم خيركم لأهله، وأنا خيركم لأهلي»"
        source="رواه الترمذي وصححه الألباني"
      />

      <TabsBar
        tabs={DEALINGS_CATEGORIES.map((c) => ({ key: c.id, label: c.title, icon: asIcon(c.icon), count: c.stories.length }))}
        active={tab}
        onChange={setTab}
      />
      <SectionTitle title={category.title} subtitle={category.subtitle} />

      {category.stories.map((s, i) => (
        <ExpandableCard
          key={s.id}
          icon={asIcon(category.icon)}
          title={s.title}
          meta={`يرويه: ${s.narrator}`}
          tag={s.tag}
          summary={s.practicalTakeaway}
          evidence={s.hadithText}
          source={s.source}
          shareText={`من هدي النبي ﷺ في تعامله مع أهله:\n«${s.title}»\n\n${s.hadithText}\n(${s.source})`}
          delay={Math.min(i, 6) * 50}
        />
      ))}

      {/* سنة عملية لليوم */}
      <FadeInView delay={200} style={styles.practice}>
        <View style={styles.practiceHead}>
          <View style={styles.practiceIcon}>
            <Ionicons name="sparkles" size={18} color={COLORS.brandDeep} />
          </View>
          <Text style={styles.practiceTitle}>سنة في بيتك اليوم</Text>
        </View>
        <Text style={styles.practiceText}>
          أدخل السرور على أهل بيتك: ساعدهم في شأن من شؤون المنزل، أو لاطف صغيراً، أو قل كلمة طيبة تديم بها المودة، اقتداءً
          بالحبيب ﷺ الذي «كان يكون في مهنة أهله».
        </Text>
      </FadeInView>

      <ClosingVerse text="﴿وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ﴾" source="سورة النساء: ١٩" />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  practice: {
    marginHorizontal: 16,
    marginTop: 18,
    backgroundColor: COLORS.brand,
    borderRadius: RADIUS.xl,
    padding: 18,
    ...SHADOW.strong,
  },
  practiceHead: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  practiceIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.goldLight, alignItems: "center", justifyContent: "center" },
  practiceTitle: { fontSize: 17, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "800" },
  practiceText: { marginTop: 10, fontSize: 14, lineHeight: 25, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular, textAlign: "right" },
});
