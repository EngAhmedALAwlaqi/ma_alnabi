import { Platform } from "react-native";

/**
 * Cross-platform native Arabic fonts:
 * - iOS: 'Geeza Pro' (classical Naskh for Quran/Hadith) & System
 * - Android: 'serif' (Noto Naskh Arabic) & 'sans-serif' (Noto Sans Arabic)
 * Reliable, fast, and requires zero external font bundle assets.
 */
export const FONTS = {
  regular: Platform.select({
    ios: "System",
    android: "sans-serif",
    default: "sans-serif",
  }),
  semiBold: Platform.select({
    ios: "System",
    android: "sans-serif-medium",
    default: "sans-serif",
  }),
  bold: Platform.select({
    ios: "System",
    android: "sans-serif-medium",
    default: "sans-serif",
  }),
  extraBold: Platform.select({
    ios: "System",
    android: "sans-serif",
    default: "sans-serif",
  }),
  quranRegular: Platform.select({
    ios: "Geeza Pro",
    android: "serif",
    default: "serif",
  }),
  quranBold: Platform.select({
    ios: "Geeza Pro",
    android: "serif",
    default: "serif",
  }),
  arabicRegular: Platform.select({
    ios: "System",
    android: "sans-serif",
    default: "sans-serif",
  }),
  arabicMedium: Platform.select({
    ios: "System",
    android: "sans-serif-medium",
    default: "sans-serif",
  }),
  arabicBold: Platform.select({
    ios: "System",
    android: "sans-serif-medium",
    default: "sans-serif",
  }),
};
