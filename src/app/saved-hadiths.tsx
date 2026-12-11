/** الأحاديث المحفوظة: كل ما حفظه المستخدم، الأحدث أولاً، بنصه كاملاً */
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader } from "../components/ui";
import { Card } from "../components/ui/Tactile";
import { SavedHadithRow } from "../components/SavedHadithRow";
import { useUserActions, useUserSelector } from "../store/UserStore";
import { COLORS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals as ar } from "../utils/arabicNumerals";

export default function SavedHadithsScreen() {
  const saved = useUserSelector((s) => s.savedHadiths);
  const { toggleSavedHadith } = useUserActions();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <ScreenHeader title="أحاديث محفوظة" subtitle={saved.length ? `${ar(saved.length)} حديثاً` : undefined} />
      <FlatList
        data={saved}
        keyExtractor={(h) => h.id}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Card>
            <SavedHadithRow hadith={item} onRemove={toggleSavedHadith} />
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bookmark-outline" size={30} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>احفظ أي حديث من علامة الحفظ بجانبه، وستجده هنا.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40, gap: 12 },
  empty: { alignItems: "center", gap: 10, paddingVertical: 60 },
  emptyText: { fontSize: 14, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
