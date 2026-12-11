import React, { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Stack, router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { UserProvider, useUser } from "../store/UserStore";
import { LoadingScreen } from "../components/LoadingScreen";
import { COLORS } from "../constants/theme";
import { addNotificationTapListener, syncReminders } from "../utils/notifications";
import { ShareSheetHost } from "../components/ShareCard";
import { syncHadithWidget } from "../utils/widgetSync";

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppGate() {
  const { hydrated, state } = useUser();
  const [showLoader, setShowLoader] = useState(true);

  // إخفاء شاشة البداية الأصلية فور ظهور واجهة التحميل المتحركة
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  // أول مرة: نوجّه المستخدم لشاشة الترحيب
  useEffect(() => {
    if (hydrated && !state.onboarded) router.replace("/welcome");
  }, [hydrated, state.onboarded]);

  // إعادة جدولة التذكيرات كلما تغيّرت إعداداتها
  const { settings, riyadh, name } = state;
  const reminderKey = JSON.stringify([
    settings.salawatReminder,
    settings.salawatInterval,
    settings.adhkarReminder,
    settings.morningHour,
    settings.eveningHour,
    settings.fridayReminder,
    settings.duhaReminder,
    settings.duhaHour,
    settings.witrReminder,
    settings.witrTime,
    riyadh.reminderEnabled,
    riyadh.reminderHour,
    riyadh.reminderMinute,
    settings.readingReminder,
    state.daily.date,
    state.daily.read.join(","),
    state.daily.hadithN,
    riyadh.lastRead,
    name,
  ]);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });
  useEffect(() => {
    if (!hydrated || !state.onboarded) return;
    syncReminders(stateRef.current).catch(() => {});
  }, [hydrated, state.onboarded, reminderKey]);

  // ويدجت «حديث اليوم» يتبع حديث الرئيسية
  useEffect(() => {
    if (hydrated && state.onboarded) syncHadithWidget(stateRef.current);
  }, [hydrated, state.onboarded, state.daily.date, state.daily.hadithN, state.riyadh.read]);

  // الضغط على التذكير يفتح الشاشة المناسبة
  useEffect(() => addNotificationTapListener((screen) => router.push(screen as never)), []);

  const handleFinish = useCallback(() => setShowLoader(false), []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: { backgroundColor: COLORS.background },
        }}
      />
      <ShareSheetHost />
      {showLoader && <LoadingScreen ready={hydrated} onFinish={handleFinish} />}
    </View>
  );
}

export default function RootLayout() {
  return (
    <UserProvider>
      <AppGate />
    </UserProvider>
  );
}
