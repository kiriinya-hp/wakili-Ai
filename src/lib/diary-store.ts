import type { CaseDiaryEntry } from "@/types/legal";

const STORAGE_KEY = "wakili_ai_case_diary_real_v1";
const DIARY_EVENT = "wakili-diary-updated";
const EMPTY_DIARY: CaseDiaryEntry[] = [];

let cachedRaw: string | null = null;
let cachedParsed: CaseDiaryEntry[] = EMPTY_DIARY;

export function subscribeDiary(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DIARY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DIARY_EVENT, callback);
  };
}

export function getDiarySnapshot(): CaseDiaryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DIARY;
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw) as CaseDiaryEntry[];
    if (Array.isArray(parsed)) {
      cachedRaw = raw;
      cachedParsed = parsed;
      return cachedParsed;
    }
  } catch {
    // ignore storage read errors
  }
  return EMPTY_DIARY;
}

export function getServerDiarySnapshot(): CaseDiaryEntry[] {
  return EMPTY_DIARY;
}

export function saveDiaryEntries(next: CaseDiaryEntry[]) {
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedParsed = next;
    localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(DIARY_EVENT));
  } catch {
    // ignore quota errors
  }
}

export function createDiaryId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `case-${crypto.randomUUID()}`
    : `case-${Math.random().toString(36).slice(2, 10)}`;
}
