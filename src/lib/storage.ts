export interface SavedSutta {
  id: string;
  title: string;
  paliTitle?: string;
}

export interface CachedSutta {
  id: string;
  titlePali: string;
  titleEnglish: string;
  segments: Array<{ id: string; pali: string; english: string }>;
  cachedAt: number;
}

const RECENTS_KEY = "aloka-recents";
const PINNED_KEY = "aloka-pinned";
const CACHE_KEY = "aloka-sutta-cache";
const MAX_RECENTS = 8;
const MAX_CACHED = 30;

function notify() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("aloka-storage-updated"));
  }
}

export function getRecents(): SavedSutta[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(RECENTS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addRecent(sutta: SavedSutta) {
  if (typeof window === "undefined") return;
  const list = getRecents().filter((s) => s.id !== sutta.id);
  list.unshift(sutta);
  localStorage.setItem(RECENTS_KEY, JSON.stringify(list.slice(0, MAX_RECENTS)));
  notify();
}

export function getPinned(): SavedSutta[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(PINNED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function isPinned(id: string): boolean {
  return getPinned().some((s) => s.id === id);
}

export function togglePin(sutta: SavedSutta): boolean {
  if (typeof window === "undefined") return false;
  const current = getPinned();
  const exists = current.some((s) => s.id === sutta.id);
  const next = exists
    ? current.filter((s) => s.id !== sutta.id)
    : [sutta, ...current];
  localStorage.setItem(PINNED_KEY, JSON.stringify(next));
  notify();
  return !exists;
}

export function getCachedSuttas(): CachedSutta[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveSuttaToCache(sutta: Omit<CachedSutta, "cachedAt">) {
  if (typeof window === "undefined") return;
  try {
    const list = getCachedSuttas().filter((s) => s.id !== sutta.id);
    list.unshift({ ...sutta, cachedAt: Date.now() });
    localStorage.setItem(CACHE_KEY, JSON.stringify(list.slice(0, MAX_CACHED)));
  } catch {
    // Ignore storage quota errors
  }
}
