/**
 * Helper to convert standard numbers to Eastern Arabic numerals (٠ - ٩)
 */
export function toArabicNumerals(input: number | string): string {
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(input).replace(/[0-9]/g, (digit) => arabicDigits[Number(digit)]);
}
