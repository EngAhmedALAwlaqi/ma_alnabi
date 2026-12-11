/**
 * المشاركة كصورة: بطاقة أنيقة بهوية التطبيق (عاجي وذهبي) تُلتقط صورةً وتُشارك.
 *
 * الاستخدام من أي شاشة:
 *   shareCard({ kind: "حديث شريف", lead: "قال رسول الله ﷺ:", text, source, message })
 *
 * تفتح نافذة معاينة فيها البطاقة وزرّان: «مشاركة كصورة» و«مشاركة كنص».
 * البطاقة بألوان الوضع الفاتح دائماً، حتى تبدو الصورة واحدة أينما وصلت.
 * على الويب لا يتوفر التقاط الصورة، فتبقى المشاركة النصية وحدها.
 */
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Line, Path } from "react-native-svg";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { COLORS, PALETTES, RADIUS } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { octagramPath } from "./AppLogo";
import { PressableScale } from "./ui";
import { APP_NAME } from "../constants/app";

const L = PALETTES.light;
type IconName = keyof typeof Ionicons.glyphMap;
type ViewRef = React.ComponentRef<typeof View>;

export interface ShareCardData {
  /** نوع النص، يظهر تحت الختم: «حديث شريف»، «دعاء»، «من الشمائل»… */
  kind: string;
  icon?: IconName;
  /** عنوان بارز اختياري (اسم من أسماء الله، اسم الصحابي) */
  title?: string;
  /** تمهيد قبل النص: «قال رسول الله ﷺ:»، «عن عائشة رضي الله عنها:» */
  lead?: string;
  text: string;
  /** المصدر بلفظه: «صحيح البخاري (١)» */
  source?: string;
  /** سطر إضافي صغير: حكم أو تنبيه أو معنى */
  note?: string;
  /** النص الكامل للمشاركة النصية */
  message: string;
}

/* ---------- الجسر بين الشاشات والنافذة ---------- */
let openSheet: ((d: ShareCardData) => void) | null = null;

/** يفتح معاينة المشاركة. إن لم تكن النافذة مركّبة يشارك نصاً مباشرة. */
export function shareCard(data: ShareCardData) {
  if (openSheet) openSheet(data);
  else Share.share({ message: data.message }).catch(() => {});
}

const CAN_CAPTURE = Platform.OS !== "web";

/* ---------- حجم الخط حسب طول النص ---------- */
function textSize(len: number) {
  if (len <= 110) return 22;
  if (len <= 240) return 19;
  if (len <= 420) return 17;
  if (len <= 800) return 15.5;
  return 14.5;
}

/* ---------- زخرفة الفاصل: خط، نجمة، خط ---------- */
function Divider() {
  return (
    <Svg width={150} height={14} viewBox="0 0 150 14">
      <Line x1={0} y1={7} x2={62} y2={7} stroke={L.gold} strokeOpacity={0.55} strokeWidth={0.8} />
      <Path d={octagramPath(75, 7, 6.5)} fill={L.gold} />
      <Line x1={88} y1={7} x2={150} y2={7} stroke={L.gold} strokeOpacity={0.55} strokeWidth={0.8} />
    </Svg>
  );
}

/* ---------- البطاقة نفسها (هي ما يُلتقط) ---------- */
export const ShareCardView = React.forwardRef<ViewRef, { data: ShareCardData }>(function ShareCardView({ data }, ref) {
  const fs = textSize(data.text.length);
  return (
    <View ref={ref} collapsable={false} style={card.page}>
      <View style={card.frame}>
        <View style={card.frameInner}>
          {/* نجمة خافتة في الخلفية */}
          <View style={card.watermark} pointerEvents="none">
            <Svg width={230} height={230} viewBox="0 0 100 100">
              <Path d={octagramPath(50, 50, 48)} fill="none" stroke={L.gold} strokeOpacity={0.13} strokeWidth={0.7} />
              <Path d={octagramPath(50, 50, 38)} fill="none" stroke={L.gold} strokeOpacity={0.1} strokeWidth={0.5} />
            </Svg>
          </View>

          {/* الختم */}
          <View style={card.seal}>
            <Svg width={58} height={58} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
              <Path d={octagramPath(50, 50, 47)} fill={L.brandFill} stroke={L.gold} strokeWidth={3} strokeLinejoin="round" />
              <Path d={octagramPath(50, 50, 38)} fill="none" stroke={L.gold} strokeOpacity={0.5} strokeWidth={1.2} strokeLinejoin="round" />
            </Svg>
            <Ionicons name={data.icon ?? "book-outline"} size={20} color={L.goldLight} />
          </View>
          <Text style={card.kind} allowFontScaling={false}>
            {data.kind}
          </Text>

          {!!data.title && (
            <Text style={card.title} allowFontScaling={false}>
              {data.title}
            </Text>
          )}
          {!!data.lead && (
            <Text style={card.lead} allowFontScaling={false}>
              {data.lead}
            </Text>
          )}
          <Text style={[card.text, { fontSize: fs, lineHeight: fs * 1.95 }]} allowFontScaling={false}>
            {data.text}
          </Text>

          {(!!data.source || !!data.note) && (
            <View style={card.foot}>
              <Divider />
              {!!data.source && (
                <Text style={card.source} allowFontScaling={false}>
                  {data.source}
                </Text>
              )}
              {!!data.note && (
                <Text style={card.note} allowFontScaling={false}>
                  {data.note}
                </Text>
              )}
            </View>
          )}
        </View>
      </View>

      {/* توقيع التطبيق */}
      <View style={card.brand}>
        <Svg width={18} height={18} viewBox="0 0 100 100">
          <Path d={octagramPath(50, 50, 46)} fill={L.brandFill} stroke={L.gold} strokeWidth={5} strokeLinejoin="round" />
        </Svg>
        <Text style={card.brandText} allowFontScaling={false}>
          تطبيق {APP_NAME}
        </Text>
      </View>
    </View>
  );
});

/* ---------- نافذة المعاينة ---------- */
export function ShareSheetHost() {
  const [data, setData] = useState<ShareCardData | null>(null);
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<ViewRef>(null);

  useEffect(() => {
    openSheet = (d) => setData(d);
    return () => {
      openSheet = null;
    };
  }, []);

  const close = () => {
    if (!busy) setData(null);
  };

  const shareImage = async () => {
    if (!data || !cardRef.current) return;
    setBusy(true);
    try {
      const uri = await captureRef(cardRef, { format: "png", quality: 1, result: "tmpfile" });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "image/png", UTI: "public.png", dialogTitle: data.kind });
      } else {
        await Share.share({ message: data.message });
      }
      setData(null);
    } catch {
      // فشل الالتقاط: نرجع للنص حتى لا يضيع على المستخدم ما أراد مشاركته
      await Share.share({ message: data.message }).catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  const shareText = async () => {
    if (!data) return;
    try {
      await Share.share({ message: data.message });
      setData(null);
    } catch {}
  };

  return (
    <Modal visible={!!data} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <View style={sheet.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="إغلاق" style={StyleSheet.absoluteFill} onPress={close} />
        <View style={sheet.panel}>
          <View style={sheet.head}>
            <Pressable accessibilityRole="button" accessibilityLabel="إغلاق" hitSlop={10} onPress={close} style={sheet.close}>
              <Ionicons name="close" size={18} color={COLORS.textMid} />
            </Pressable>
            <Text style={sheet.title}>مشاركة</Text>
          </View>

          <ScrollView style={sheet.scroll} contentContainerStyle={sheet.scrollContent} showsVerticalScrollIndicator={false}>
            {data && <ShareCardView ref={cardRef} data={data} />}
          </ScrollView>

          <View style={sheet.actions}>
            {CAN_CAPTURE && (
              <PressableScale
                onPress={shareImage}
                disabled={busy}
                accessibilityLabel="مشاركة كصورة"
                containerStyle={{ flex: 1.4 }}
                style={[sheet.btn, sheet.btnPrimary]}
              >
                {busy ? (
                  <ActivityIndicator color={COLORS.onBrand} />
                ) : (
                  <>
                    <Ionicons name="image-outline" size={18} color={COLORS.onBrand} />
                    <Text style={[sheet.btnText, { color: COLORS.onBrand }]}>مشاركة كصورة</Text>
                  </>
                )}
              </PressableScale>
            )}
            <PressableScale
              onPress={shareText}
              disabled={busy}
              accessibilityLabel="مشاركة كنص"
              containerStyle={{ flex: 1 }}
              style={[sheet.btn, sheet.btnGhost]}
            >
              <Ionicons name="text-outline" size={17} color={COLORS.goldInk} />
              <Text style={[sheet.btnText, { color: COLORS.textPrimary }]}>مشاركة كنص</Text>
            </PressableScale>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* ---------- تنسيق البطاقة: ألوان ثابتة من الوضع الفاتح ---------- */
const card = StyleSheet.create({
  page: { width: 340, backgroundColor: L.background, padding: 14, paddingBottom: 12, borderRadius: 26 },
  frame: { borderWidth: 1.2, borderColor: L.gold, borderRadius: 20, padding: 4, backgroundColor: L.surface },
  frameInner: {
    borderWidth: 0.8,
    borderColor: L.successBorder,
    borderRadius: 16,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 22,
    alignItems: "center",
    overflow: "hidden",
    backgroundColor: L.goldTint,
  },
  watermark: { position: "absolute", bottom: -70, left: -70 },
  seal: { width: 58, height: 58, alignItems: "center", justifyContent: "center" },
  kind: { marginTop: 10, fontSize: 12.5, color: L.goldDeep, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "center" },
  title: { marginTop: 14, fontSize: 30, lineHeight: 50, color: L.textPrimary, fontFamily: FONTS.quranBold, fontWeight: "700", textAlign: "center" },
  lead: { marginTop: 14, fontSize: 14, color: L.textMid, fontFamily: FONTS.quranRegular, textAlign: "center" },
  text: { marginTop: 8, color: L.textPrimary, fontFamily: FONTS.quranRegular, textAlign: "center", writingDirection: "rtl" },
  foot: { marginTop: 16, alignItems: "center", gap: 8, alignSelf: "stretch" },
  source: { fontSize: 13, lineHeight: 21, color: L.goldDeep, fontFamily: FONTS.semiBold, fontWeight: "600", textAlign: "center" },
  note: { fontSize: 12, lineHeight: 20, color: L.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
  brand: { marginTop: 11, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 7 },
  brandText: { fontSize: 12.5, color: L.textMid, fontFamily: FONTS.bold, fontWeight: "700" },
});

/* ---------- تنسيق النافذة: يتبع وضع التطبيق ---------- */
const sheet = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(20,12,4,0.55)", justifyContent: "center", alignItems: "center", padding: 16 },
  panel: { width: "100%", maxWidth: 400, maxHeight: "92%", backgroundColor: COLORS.background, borderRadius: RADIUS.xl, padding: 14, gap: 12 },
  head: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4 },
  title: { fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800" },
  close: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  scroll: { flexGrow: 0 },
  scrollContent: { alignItems: "center", paddingVertical: 2 },
  actions: { flexDirection: "row-reverse", gap: 10 },
  btn: { height: 50, borderRadius: RADIUS.lg, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8 },
  btnPrimary: { backgroundColor: COLORS.brandFill },
  btnGhost: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  btnText: { fontSize: 14.5, fontFamily: FONTS.bold, fontWeight: "700" },
});
