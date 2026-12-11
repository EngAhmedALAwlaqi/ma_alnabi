/**
 * ويدجت «حديث اليوم» لشاشة الآيفون الرئيسية (صغير، متوسط، كبير).
 *
 * تنبيه للمطوّر: دالة الويدجت تعمل في بيئة معزولة داخل امتداد الويدجت:
 * لا hooks، ولا استيراد، ولا أي ثابت معرّف خارج الدالة. كل الألوان والقيم داخلها.
 * البيانات تصلها من التطبيق عبر updateTimeline في src/utils/widgetSync.ios.ts.
 * لا يعمل في Expo Go ولا على الويب؛ يحتاج بناء تطوير (development build).
 */
import { Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  lineSpacing,
  minimumScaleFactor,
  multilineTextAlignment,
  padding,
  widgetURL,
} from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

export type HadithWidgetProps = {
  /** نص الحديث بلفظه */
  text: string;
  /** «رياض الصالحين، حديث ١٢» */
  source: string;
  /** التخريج المختصر: «متفق عليه» */
  grade?: string;
};

const HadithWidget = (props: HadithWidgetProps, environment: WidgetEnvironment) => {
  "widget";
  const dark = environment.colorScheme === "dark";
  const bg = dark ? "#1e1710" : "#fcf8ee";
  const ink = dark ? "#f3e8d6" : "#2c1705";
  const gold = dark ? "#d7ad41" : "#a97c1c";
  const muted = dark ? "#b8a283" : "#806548";
  const family = environment.widgetFamily ?? "systemMedium";
  const small = family === "systemSmall";
  const large = family === "systemLarge";
  const size = small ? 13 : large ? 17 : 14.5;
  const lines = small ? 5 : large ? 13 : 4;
  const source = props.grade && !small ? `${props.source}، ${props.grade}` : props.source;

  return (
    <VStack
      spacing={small ? 6 : 8}
      alignment="center"
      modifiers={[
        containerBackground(bg, "widget"),
        frame({ maxWidth: 10000, maxHeight: 10000 }),
        padding({ top: small ? 2 : 4, bottom: 2, leading: 2, trailing: 2 }),
        widgetURL("maaalnabi:///"),
      ]}
    >
      <Text modifiers={[font({ size: small ? 11 : 12, weight: "bold" }), foregroundStyle(gold)]}>✦ حديث اليوم ✦</Text>
      {large && <Spacer />}
      <Text
        modifiers={[
          font({ family: "Geeza Pro", size }),
          foregroundStyle(ink),
          multilineTextAlignment("center"),
          lineSpacing(small ? 2 : 4),
          lineLimit(lines),
          minimumScaleFactor(0.85),
        ]}
      >
        {props.text}
      </Text>
      <Spacer />
      <Text
        modifiers={[
          font({ size: small ? 9.5 : 10.5, weight: "medium" }),
          foregroundStyle(muted),
          multilineTextAlignment("center"),
          lineLimit(1),
          minimumScaleFactor(0.8),
        ]}
      >
        {source}
      </Text>
    </VStack>
  );
};

export default createWidget<HadithWidgetProps>("HadithWidget", HadithWidget, {
  text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
  source: "صحيح البخاري (١)",
});
