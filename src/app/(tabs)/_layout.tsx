/**
 * التبويبات الأصلية (UITabBarController على آيفون).
 * كل تبويب يحفظ حالته، والتنقل بينها لا يكدّس شاشات جديدة.
 * الترتيب معكوس حتى تظهر «الرئيسية» في أقصى اليمين كما في التطبيقات العربية.
 */
import React from "react";
import { NativeTabs } from "expo-router/native-tabs";
import { COLORS } from "../../constants/theme";

export const unstable_settings = { anchor: "index" };

export default function TabsLayout() {
  return (
    <NativeTabs
      tintColor={COLORS.tabActive}
      iconColor={{ default: COLORS.tabInactive, selected: COLORS.tabActive }}
      labelStyle={{ default: { color: COLORS.tabInactive }, selected: { color: COLORS.tabActive } }}
      backgroundColor={COLORS.surface}
    >
      <NativeTabs.Trigger name="profile" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf={{ default: "person", selected: "person.fill" }} md="person" />
        <NativeTabs.Trigger.Label>رحلتي</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="challenges" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf={{ default: "map", selected: "map.fill" }} md="map" />
        <NativeTabs.Trigger.Label>درب السيرة</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="riyadh" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf={{ default: "book", selected: "book.fill" }} md="menu_book" />
        <NativeTabs.Trigger.Label>رياض الصالحين</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="knowledge" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf={{ default: "safari", selected: "safari.fill" }} md="explore" />
        <NativeTabs.Trigger.Label>عن النبي ﷺ</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="index" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} md="home" />
        <NativeTabs.Trigger.Label>الرئيسية</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
