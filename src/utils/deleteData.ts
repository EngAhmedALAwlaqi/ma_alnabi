/**
 * «حذف بياناتي» (شرط أبل لأي تطبيق فيه حساب): يمسح كل ما حُفظ على الجهاز
 * من اسم وتقدم ونقاط ومحفوظات وإعدادات، ويلغي التذكيرات المجدولة، ثم يرجع لشاشة الترحيب.
 */
import { Alert, Platform } from "react-native";
import { router } from "expo-router";
import { setAppearancePref } from "./appearance";
import { cancelAllReminders } from "./notifications";

export function confirmDeleteAllData(resetAll: () => void) {
  Alert.alert(
    "حذف بياناتي",
    "سيُحذف كل ما حفظه التطبيق على جهازك: اسمك، وتقدمك ونقاطك، ومحفوظاتك، وإعداداتك وتذكيراتك. لا يمكن التراجع عن ذلك.",
    [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف نهائي",
        style: "destructive",
        onPress: async () => {
          await cancelAllReminders().catch(() => {});
          resetAll();
          // على الويب يعيد التحميل، فنتركه آخر شي
          if (Platform.OS !== "web") setAppearancePref("system");
          router.replace("/welcome");
        },
      },
    ]
  );
}
