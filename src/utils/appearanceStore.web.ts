/** نسخة الويب: localStorage متزامن أصلاً */
const KEY = "maalnabi.appearance";

export function readStored(): string | null {
  try {
    return globalThis.localStorage?.getItem(KEY) ?? null;
  } catch {
    return null;
  }
}

export function writeStored(value: string): void {
  try {
    globalThis.localStorage?.setItem(KEY, value);
  } catch {
    // تصفح خاص أو تخزين ممتلئ
  }
}
