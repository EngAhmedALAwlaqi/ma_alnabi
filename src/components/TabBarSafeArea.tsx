/**
 * يحجز مكان شريط التبويبات السفلي حتى لا يغطي آخر محتوى الصفحة.
 * الإزاحة التلقائية في التبويبات الأصلية تُطبَّق على أول ScrollView فقط وليست مضمونة،
 * لذلك أُطفئت في (tabs)/_layout.tsx (disableAutomaticContentInsets) ونحسبها هنا:
 * SafeAreaView من react-native-screens يعرف ارتفاع شريط التبويبات الفعلي (آيفون وأندرويد).
 */
import React from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";

const BOTTOM = { bottom: true } as const;

export function TabBarSafeArea({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView edges={BOTTOM} style={styles.fill}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
