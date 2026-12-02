import type { RegisteredAdvocate } from "@/types/legal";

const STORAGE_KEY = "wakili_ai_registered_advocates_v1";
const ADV_EVENT = "wakili-advocates-updated";
const EMPTY_ADVOCATES: RegisteredAdvocate[] = [];

let cachedRaw: string | null = null;
let cachedParsed: RegisteredAdvocate[] = EMPTY_ADVOCATES;

export function subscribeAdvocates(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(ADV_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ADV_EVENT, callback);
  };
}

export function getAdvocatesSnapshot(): RegisteredAdvocate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_ADVOCATES;
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw) as RegisteredAdvocate[];
    if (Array.isArray(parsed)) {
      cachedRaw = raw;
      cachedParsed = parsed;
      return cachedParsed;
    }
  } catch {
    // ignore storage errors
  }
  return EMPTY_ADVOCATES;
}

export function getServerAdvocatesSnapshot(): RegisteredAdvocate[] {
  return EMPTY_ADVOCATES;
}

export function saveRegisteredAdvocates(next: RegisteredAdvocate[]) {
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedParsed = next;
    localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(ADV_EVENT));
  } catch {
    // ignore quota errors
  }
}

export function createAdvocateId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `adv-${crypto.randomUUID()}`
    : `adv-${Math.random().toString(36).slice(2, 10)}`;
}
