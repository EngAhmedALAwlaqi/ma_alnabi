import React, { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  ClosingVerse,
  ExpandableCard,
  KnowledgeScreen,
  TabsBar,
  TimelineItem,
  TopicHero,
} from "../components/KnowledgeKit";
import { FadeInView, SectionTitle } from "../components/ui";
import { CHILDREN_DATA, MOTHERS_DATA, NOBLE_LINEAGE, RELATIVES_DATA } from "../data/familyTreeData";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";

type TabKey = "lineage" | "mothers" | "children" | "family";

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap; count: number }[] = [
  { key: "lineage", label: "النسب الشريف", icon: "git-network", count: NOBLE_LINEAGE.length },
  { key: "mothers", label: "أمهات المؤمنين", icon: "rose", count: MOTHERS_DATA.length },
  { key: "children", label: "الأبناء والبنات", icon: "people", count: CHILDREN_DATA.length },
  { key: "family", label: "الأسرة والرعاية", icon: "home", count: RELATIVES_DATA.length },
];

const INTRO: Record<TabKey, { title: string; subtitle: string }> = {
  lineage: { title: "سلسلة النسب الشريف", subtitle: "من رسول الله ﷺ إلى عدنان" },
  mothers: { title: "أمهات المؤمنين", subtitle: "زوجاته الطاهرات رضي الله عنهن" },
  children: { title: "أبناؤه وبناته ﷺ", subtitle: "ذريته الطاهرة" },
  family: { title: "الوالدان وأسرة الرعاية", subtitle: "من أحاطوه بالحب والكفالة والرضاعة في صباه" },
};

const LINEAGE_PREVIEW = 8;
const asIcon = (name: string) => name as keyof typeof Ionicons.glyphMap;

export default function FamilyTreeScreen() {
  const [tab, setTab] = useState<TabKey>("lineage");
  const [showAll, setShowAll] = useState(false);
  const lineage = showAll ? NOBLE_LINEAGE : NOBLE_LINEAGE.slice(0, LINEAGE_PREVIEW);

  return (
    <KnowledgeScreen title="شجرة النسب والعائلة" subtitle="نسبه الشريف وآل بيته الأطهار">
      <TopicHero
        icon="git-network"
        label="شرف الاصطفاء"
        quote="«إن الله اصطفى كنانة من ولد إسماعيل، واصطفى قريشاً من كنانة، واصطفى من قريش بني هاشم، واصطفاني من بني هاشم»"
        source="رواه مسلم عن واثلة بن الأسقع رضي الله عنه"
      />

      <TabsBar tabs={TABS} active={tab} onChange={setTab} />
      <SectionTitle title={INTRO[tab].title} subtitle={INTRO[tab].subtitle} />

      {tab === "lineage" && (
        <>
          {lineage.map((a, i) => (
            <TimelineItem
              key={a.name}
              time={a.isProphet ? "رسول الله ﷺ" : `الجد ${toArabicNumerals(a.generation - 1)}`}
              icon={a.isProphet ? "star" : "person-outline"}
              title={a.name}
              text={[a.title, a.story].filter(Boolean).join("، ")}
              highlight={a.isProphet}
              last={i === lineage.length - 1}
              delay={Math.min(i, 8) * 40}
            />
          ))}
          <Pressable accessibilityRole="button"
            style={styles.moreBtn}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setShowAll((v) => !v);
            }}
          >
            <Ionicons name={showAll ? "chevron-up" : "chevron-down"} size={18} color={COLORS.goldDeep} />
            <Text style={styles.moreText}>
              {showAll ? "عرض أقل" : `عرض السلسلة كاملة (${toArabicNumerals(NOBLE_LINEAGE.length)} جيلاً)`}
            </Text>
          </Pressable>
        </>
      )}

      {tab === "mothers" &&
        MOTHERS_DATA.map((m, i) => (
          <ExpandableCard
            key={m.id}
            index={i + 1}
            avatar={m.name.charAt(0)}
            title={m.name}
            meta={m.title}
            summary={m.virtue}
            sections={[
              { label: "الاسم الكامل", text: m.fullName, icon: "person-outline" },
              { label: "الزواج", text: m.marriageYear, icon: "calendar-outline" },
              { label: "من سيرتها", text: m.ageOrContext, icon: "reader-outline" },
            ]}
            delay={Math.min(i, 6) * 50}
          />
        ))}

      {tab === "children" && (
        <>
          {CHILDREN_DATA.map((c, i) => (
            <ExpandableCard
              key={c.id}
              icon={c.gender === "male" ? "male" : "female"}
              title={c.name}
              meta={c.order}
              tag={`أمه: ${c.mother}`}
              summary={c.virtue}
              sections={[{ label: "من سيرته", text: c.bio, icon: "reader-outline" }]}
              delay={Math.min(i, 6) * 50}
            />
          ))}
          <FadeInView delay={250} style={styles.grandsons}>
            <View style={styles.grandsonsHead}>
              <Ionicons name="ribbon" size={18} color={COLORS.goldLight} />
              <Text style={styles.grandsonsTitle}>السبطان ريحانتا رسول الله ﷺ</Text>
            </View>
            <Text style={styles.grandsonsSub}>من فاطمة الزهراء وعلي بن أبي طالب رضي الله عنهما</Text>
            <View style={styles.grandsonsRow}>
              {[
                { n: "الحسن بن علي", d: "سيد شباب أهل الجنة، وأصلح الله به بين فئتين من المسلمين" },
                { n: "الحسين بن علي", d: "ريحانة النبي ﷺ من الدنيا، وسيد شباب أهل الجنة" },
              ].map((g) => (
                <View key={g.n} style={styles.grandson}>
                  <Text style={styles.grandsonName}>{g.n}</Text>
                  <Text style={styles.grandsonDesc}>{g.d}</Text>
                </View>
              ))}
            </View>
          </FadeInView>
        </>
      )}

      {tab === "family" &&
        RELATIVES_DATA.map((r, i) => (
          <ExpandableCard
            key={r.id}
            icon={asIcon(r.icon)}
            title={r.name}
            meta={r.relationship}
            summary={r.virtue}
            sections={[{ label: "من سيرته", text: r.bio, icon: "reader-outline" }]}
            delay={Math.min(i, 6) * 50}
          />
        ))}

      <ClosingVerse
        text="﴿إِنَّمَا يُرِيدُ اللَّهُ لِيُذْهِبَ عَنكُمُ الرِّجْسَ أَهْلَ الْبَيْتِ وَيُطَهِّرَكُمْ تَطْهِيرًا﴾"
        source="سورة الأحزاب: ٣٣"
      />
    </KnowledgeScreen>
  );
}

const styles = StyleSheet.create({
  moreBtn: {
    marginHorizontal: 16,
    marginTop: 4,
    height: 46,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldTint,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  moreText: { fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  grandsons: { marginHorizontal: 16, marginTop: 16, backgroundColor: COLORS.brand, borderRadius: RADIUS.xl, padding: 18, ...SHADOW.strong },
  grandsonsHead: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  grandsonsTitle: { fontSize: 16.5, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "800" },
  grandsonsSub: { marginTop: 4, fontSize: 12.5, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular, textAlign: "right" },
  grandsonsRow: { flexDirection: "row-reverse", gap: 10, marginTop: 14 },
  grandson: {
    flex: 1,
    backgroundColor: "rgba(215,173,65,0.1)",
    borderWidth: 1,
    borderColor: "rgba(215,173,65,0.3)",
    borderRadius: RADIUS.md,
    padding: 12,
  },
  grandsonName: { fontSize: 14.5, color: COLORS.goldLight, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  grandsonDesc: { marginTop: 4, fontSize: 12.5, lineHeight: 20, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular, textAlign: "right" },
});
