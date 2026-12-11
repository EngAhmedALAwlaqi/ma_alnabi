/**
 * خريطة الغزوات — مرسومة من إحداثيات حقيقية (خط العرض/الطول) بإسقاط بسيط،
 * بألوان المخطوطات الدافئة. التكبير يتمركز على الغزوة المختارة، ويُرسم مسار
 * الجيش من المدينة المنورة إلى موقع الغزوة.
 *
 * الأداء: الخريطة SVG تُرسم مرة واحدة ولا تتغير إلا عند اختيار غزوة.
 * نبضة الموقع المختار ليست داخل الـ SVG (كانت تعيد رسم الخريطة كاملة كل إطار)،
 * بل View فوقها تتحرك على خيط الواجهة بـ transform وopacity فقط.
 */
import React, { memo, useEffect, useMemo } from "react";
import { StyleSheet } from "react-native";
import Reanimated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from "react-native-svg";
import { BattleItem } from "../data/battlesData";
import { COLORS } from "../constants/theme";
import { useReducedMotion } from "./ui";
import { FONTS } from "../constants/fonts";


/* ---------- الإسقاط ---------- */
const LNG0 = 34.6;
const LAT0 = 32.2;
const K = 34; // وحدة لكل درجة
export const MAP_W = 240;
export const MAP_H = 400;
const project = (lat: number, lng: number) => ({ x: (lng - LNG0) * K, y: (LAT0 - lat) * K });

const MADINAH = project(24.467, 39.611);

/** المواقع الحقيقية للغزوات */
const GEO: Record<string, { lat: number; lng: number; labelSide?: "left" | "right" | "top" | "bottom" }> = {
  badr: { lat: 23.78, lng: 38.79, labelSide: "left" },
  uhud: { lat: 24.505, lng: 39.612, labelSide: "top" },
  khandaq: { lat: 24.478, lng: 39.6, labelSide: "left" },
  khaybar: { lat: 25.7, lng: 39.29, labelSide: "right" },
  mutah: { lat: 31.08, lng: 35.7, labelSide: "right" },
  fath_makkah: { lat: 21.42, lng: 39.83, labelSide: "left" },
  hunayn: { lat: 21.55, lng: 40.12, labelSide: "right" },
  tabuk: { lat: 28.38, lng: 36.57, labelSide: "right" },
};

/** المواقع التي في المدينة نفسها تُفرد قليلاً حول رمز المدينة حتى لا تتراكب */
const CLUSTER_OFFSET: Record<string, { dx: number; dy: number }> = {
  uhud: { dx: 0, dy: -9 },
  khandaq: { dx: -9, dy: 3 },
};

export function battlePoint(id: string) {
  const g = GEO[id];
  if (!g) return { x: MAP_W / 2, y: MAP_H / 2 };
  const p = project(g.lat, g.lng);
  const o = CLUSTER_OFFSET[id];
  return o ? { x: MADINAH.x + o.dx, y: MADINAH.y + o.dy } : p;
}

/* خط ساحل البحر الأحمر (مدن ساحلية حقيقية) */
const COAST: [number, number][] = [
  [29.53, 35.0], // العقبة
  [28.4, 34.8],
  [27.35, 35.69], // ضباء
  [26.23, 36.45], // الوجه
  [25.05, 37.26], // أملج
  [24.09, 38.06], // ينبع
  [22.8, 39.03], // رابغ
  [21.5, 39.17], // جدة
  [20.6, 39.6],
  [20.1, 40.3],
];
const coastPts = COAST.map(([lat, lng]) => project(lat, lng));
const smooth = (pts: { x: number; y: number }[]) => {
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;
    d += ` Q${p0.x.toFixed(1)},${p0.y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${last.x.toFixed(1)},${last.y.toFixed(1)}`;
};
const COAST_D = smooth(coastPts);
const SEA_D = `M0,${coastPts[0].y + 8} L${coastPts[0].x - 2},${coastPts[0].y} ${COAST_D.replace(/^M[^ ]+/, "")} L${MAP_W},${MAP_H} L0,${MAP_H} Z`;

/* سلسلة جبال السروات بموازاة الساحل */
const RIDGE = [
  [28.6, 36.2],
  [27.2, 36.9],
  [26.0, 37.7],
  [25.0, 38.5],
  [23.9, 39.2],
  [22.6, 40.0],
  [21.2, 40.6],
].map(([lat, lng]) => project(lat, lng));

interface BattlesMapProps {
  battles: BattleItem[];
  selectedId: string;
  onSelect: (battle: BattleItem, index: number) => void;
  showRoute: boolean;
  showGrid?: boolean;
  /** أسماء كل المواقع، أو اسم المختارة فقط (أنظف) */
  showAllLabels?: boolean;
  width: number;
  height: number;
}

export const BattlesMap = memo(function BattlesMap({
  battles,
  selectedId,
  onSelect,
  showRoute,
  showGrid = false,
  showAllLabels = true,
  width,
  height,
}: BattlesMapProps) {
  const pulse = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      pulse.set(0);
      return;
    }
    pulse.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false));
    return () => cancelAnimation(pulse);
  }, [pulse, reduceMotion]);

  const selected = battlePoint(selectedId);

  // نافذة العرض: تتمركز على الغزوة المختارة حسب مستوى التكبير
  // نافذة ثابتة تُظهر كل مواقع الغزوات معاً، فيقدر المستخدم يضغط أي نقطة مباشرة
  const viewBox = useMemo(() => {
    const pts = [...battles.map((b) => battlePoint(b.id)), MADINAH];
    const PAD = 24;
    const minX = Math.min(...pts.map((p) => p.x)) - PAD;
    const maxX = Math.max(...pts.map((p) => p.x)) + PAD;
    const minY = Math.min(...pts.map((p) => p.y)) - PAD;
    const maxY = Math.max(...pts.map((p) => p.y)) + PAD;
    const aspect = height / width;
    const vw = Math.max(maxX - minX, (maxY - minY) / aspect);
    const vh = vw * aspect;
    const x = Math.min(Math.max((minX + maxX) / 2 - vw / 2, 0), Math.max(0, MAP_W - vw));
    const y = Math.min(Math.max((minY + maxY) / 2 - vh / 2, 0), Math.max(0, MAP_H - vh));
    return { x, y, w: vw, h: vh, str: `${x.toFixed(1)} ${y.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}` };
  }, [battles, width, height]);

  // حجم العناصر ثابت بصرياً مهما كبّرنا
  const u = viewBox.w / MAP_W;

  const routeLen = Math.hypot(selected.x - MADINAH.x, selected.y - MADINAH.y);
  const showRouteLine = showRoute && routeLen > 15;
  const routeD = useMemo(() => {
    const mx = (MADINAH.x + selected.x) / 2;
    const my = (MADINAH.y + selected.y) / 2;
    // انحناء خفيف للمسار
    const nx = -(selected.y - MADINAH.y) * 0.18;
    const ny = (selected.x - MADINAH.x) * 0.18;
    return `M${MADINAH.x},${MADINAH.y} Q${mx + nx},${my + ny} ${selected.x},${selected.y}`;
  }, [selected.x, selected.y]);

  // موقع النبضة على الشاشة (نفس نسبة الـ viewBox في الاتجاهين)
  const pxPerUnit = width / viewBox.w;
  const pulseR = 16 * u * pxPerUnit;
  const pulseLeft = (selected.x - viewBox.x) * pxPerUnit - pulseR;
  const pulseTop = (selected.y - viewBox.y) * pxPerUnit - pulseR;
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - pulse.get()),
    transform: [{ scale: 0.375 + 0.625 * pulse.get() }],
  }));

  return (
    <>
    <Svg width={width} height={height} viewBox={viewBox.str} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="land" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={COLORS.mapLandLight} />
          <Stop offset="1" stopColor={COLORS.mapLand} />
        </LinearGradient>
        <LinearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={COLORS.mapSea} />
          <Stop offset="1" stopColor={COLORS.mapSeaDeep} />
        </LinearGradient>
      </Defs>

      {/* اليابسة */}
      {/* اليابسة أوسع من حدود الإسقاط حتى ما يظهر فراغ أبيض لما تتسع نافذة العرض */}
      <Rect x={-MAP_W} y={-MAP_H} width={MAP_W * 3} height={MAP_H * 3} fill="url(#land)" />

      {/* البحر الأحمر */}
      <Path d={SEA_D} fill="url(#sea)" />
      <Path d={COAST_D} fill="none" stroke={COLORS.mapCoast} strokeWidth={3 * u} strokeOpacity={0.6} />
      <Path d={COAST_D} fill="none" stroke={COLORS.mapCoastLine} strokeWidth={0.9 * u} />

      {/* شبكة خطوط الطول والعرض */}
      {showGrid && (
        <G>
          {[22, 24, 26, 28, 30].map((lat) => {
            const y = project(lat, 0).y;
            return (
              <G key={`lat${lat}`}>
                <Line x1={0} y1={y} x2={MAP_W} y2={y} stroke={COLORS.goldDeep} strokeOpacity={0.15} strokeWidth={0.6 * u} strokeDasharray={`${3 * u} ${3 * u}`} />
                <SvgText x={MAP_W - 3} y={y - 2 * u} fontSize={6 * u} fill={COLORS.textMuted} textAnchor="end">{`${lat}°`}</SvgText>
              </G>
            );
          })}
          {[36, 38, 40].map((lng) => {
            const x = project(0, lng).x;
            return <Line key={`lng${lng}`} x1={x} y1={0} x2={x} y2={MAP_H} stroke={COLORS.goldDeep} strokeOpacity={0.15} strokeWidth={0.6 * u} strokeDasharray={`${3 * u} ${3 * u}`} />;
          })}
        </G>
      )}

      {/* جبال السروات */}
      <G opacity={0.55}>
        {RIDGE.map((p, i) => (
          <Path
            key={i}
            d={`M${p.x - 6 * u},${p.y + 3 * u} L${p.x},${p.y - 4 * u} L${p.x + 6 * u},${p.y + 3 * u}`}
            fill="none"
            stroke={COLORS.mapRidge}
            strokeWidth={1 * u}
            strokeLinejoin="round"
          />
        ))}
      </G>

      {/* أسماء المناطق */}
      <SvgText x={project(26.5, 35.3).x} y={project(26.5, 35.3).y} fontSize={9 * u} fill={COLORS.mapSeaLabel} fontFamily={FONTS.quranBold} fontWeight="bold" textAnchor="middle" transform={`rotate(58 ${project(26.5, 35.3).x} ${project(26.5, 35.3).y})`} letterSpacing={1}>
        البحر الأحمر
      </SvgText>
      <SvgText x={project(31.6, 37.3).x} y={project(31.6, 37.3).y} fontSize={9 * u} fill={COLORS.textMuted} fontFamily={FONTS.quranBold} textAnchor="middle" letterSpacing={2}>
        بلاد الشام
      </SvgText>
      <SvgText x={project(25.4, 40.6).x} y={project(25.4, 40.6).y} fontSize={10 * u} fill={COLORS.textMuted} fontFamily={FONTS.quranBold} textAnchor="middle" letterSpacing={3} opacity={0.8}>
        الحجاز
      </SvgText>
      <SvgText x={project(28.0, 39.6).x} y={project(28.0, 39.6).y} fontSize={8 * u} fill={COLORS.textMuted} fontFamily={FONTS.quranBold} textAnchor="middle" opacity={0.6}>
        شبه الجزيرة العربية
      </SvgText>

      {/* مسار الجيش من المدينة */}
      {showRouteLine && (
        <G>
          <Path d={routeD} fill="none" stroke={COLORS.goldLight} strokeOpacity={0.35} strokeWidth={4 * u} strokeLinecap="round" />
          <Path d={routeD} fill="none" stroke={COLORS.gold} strokeWidth={1.6 * u} strokeLinecap="round" />
        </G>
      )}

      {/* المدينة المنورة */}
      <G>
        <Circle cx={MADINAH.x} cy={MADINAH.y} r={6.5 * u} fill={COLORS.success} fillOpacity={0.12} />
        <Path
          d={`M${MADINAH.x},${MADINAH.y - 4 * u} L${MADINAH.x + 1.2 * u},${MADINAH.y - 1.2 * u} L${MADINAH.x + 4 * u},${MADINAH.y} L${MADINAH.x + 1.2 * u},${MADINAH.y + 1.2 * u} L${MADINAH.x},${MADINAH.y + 4 * u} L${MADINAH.x - 1.2 * u},${MADINAH.y + 1.2 * u} L${MADINAH.x - 4 * u},${MADINAH.y} L${MADINAH.x - 1.2 * u},${MADINAH.y - 1.2 * u} Z`}
          fill={COLORS.success}
        />
        <SvgText x={MADINAH.x + 9 * u} y={MADINAH.y + 3 * u} fontSize={7.5 * u} fill={COLORS.success} fontFamily={FONTS.bold} fontWeight="bold" textAnchor="start">
          المدينة المنورة
        </SvgText>
      </G>

      {/* مواقع الغزوات */}
      {battles.map((battle, idx) => {
        const p = battlePoint(battle.id);
        const isSel = battle.id === selectedId;
        const side = GEO[battle.id]?.labelSide ?? "right";
        const off = 9 * u;
        const lx = side === "left" ? p.x - off : side === "right" ? p.x + off : p.x;
        const ly = side === "top" ? p.y - off : side === "bottom" ? p.y + off + 4 * u : p.y + 3 * u;
        const anchor = side === "left" ? "end" : side === "right" ? "start" : "middle";
        return (
          <G key={battle.id} onPress={() => onSelect(battle, idx)}>
            {/* مساحة لمس أكبر */}
            <Circle cx={p.x} cy={p.y} r={14 * u} fill="transparent" />
            <Circle
              cx={p.x}
              cy={p.y}
              r={(isSel ? 5.5 : 3.8) * u}
              fill={isSel ? COLORS.gold : COLORS.surface}
              stroke={isSel ? COLORS.surface : COLORS.goldDeep}
              strokeWidth={(isSel ? 1.8 : 1.2) * u}
            />
            {isSel && <Circle cx={p.x} cy={p.y} r={1.8 * u} fill={COLORS.surface} />}
            {/* الاسم: المختارة داخل كبسولة، والباقي نص صغير */}
            {isSel ? (
              <G>
                <Rect
                  x={anchor === "end" ? lx - battle.name.length * 4.6 * u - 6 * u : anchor === "start" ? lx - 3 * u : lx - (battle.name.length * 4.6 * u) / 2 - 4 * u}
                  y={ly - 9 * u}
                  width={battle.name.length * 4.6 * u + 9 * u}
                  height={13 * u}
                  rx={6.5 * u}
                  fill={COLORS.surface}
                  stroke={COLORS.gold}
                  strokeWidth={0.8 * u}
                />
                <SvgText
                  x={anchor === "end" ? lx - 1.5 * u : anchor === "start" ? lx + 1.5 * u : lx}
                  y={ly}
                  fontSize={8.2 * u}
                  fill={COLORS.goldDeep}
                  fontFamily={FONTS.bold}
                  fontWeight="bold"
                  textAnchor={anchor}
                >
                  {battle.name}
                </SvgText>
              </G>
            ) : showAllLabels ? (
              <SvgText x={lx} y={ly} fontSize={7.6 * u} fill={COLORS.brandSoft} fontFamily={FONTS.semiBold} textAnchor={anchor}>
                {battle.name}
              </SvgText>
            ) : null}
          </G>
        );
      })}

    </Svg>
    {/* نبضة الموقع المختار: خارج الـ SVG حتى لا تعيد رسم الخريطة */}
    <Reanimated.View
      pointerEvents="none"
      style={[
        styles.pulse,
        { left: pulseLeft, top: pulseTop, width: pulseR * 2, height: pulseR * 2, borderRadius: pulseR },
        pulseStyle,
      ]}
    />
    </>
  );
});

const styles = StyleSheet.create({
  pulse: { position: "absolute", backgroundColor: COLORS.gold },
});
