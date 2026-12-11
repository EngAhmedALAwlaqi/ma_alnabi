/**
 * التبويبات على الويب فقط (نسخة المتصفح المعروضة في Lovable).
 * التبويبات الأصلية (NativeTabs) تظهر في المتصفح شريطاً علوياً يغطي الهيدر،
 * فنستخدم هنا شريطاً سفلياً عادياً بنفس الترتيب والألوان. ملف iOS لا يتأثر.
 */
import React from "react";
import type { ColorValue } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/theme";
import { FONTS } from "../../constants/fonts";

export const unstable_settings = { anchor: "index" };

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type TabIconProps = { focused: boolean; color: ColorValue; size: number };

function icon(on: IconName, off: IconName) {
  function TabIcon({ focused, color, size }: TabIconProps) {
    return <Ionicons name={focused ? on : off} color={color as string} size={size - 2} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.tabActive,
        tabBarInactiveTintColor: COLORS.tabInactive,
        tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.border },
        tabBarLabelStyle: { fontFamily: FONTS.bold, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="profile" options={{ title: "رحلتي", tabBarIcon: icon("person", "person-outline") }} />
      <Tabs.Screen name="challenges" options={{ title: "درب السيرة", tabBarIcon: icon("map", "map-outline") }} />
      <Tabs.Screen name="riyadh" options={{ title: "رياض الصالحين", tabBarIcon: icon("book", "book-outline") }} />
      <Tabs.Screen name="knowledge" options={{ title: "عن النبي ﷺ", tabBarIcon: icon("compass", "compass-outline") }} />
      <Tabs.Screen name="index" options={{ title: "الرئيسية", tabBarIcon: icon("home", "home-outline") }} />
    </Tabs>
  );
}
