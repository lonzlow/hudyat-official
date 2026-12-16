/** A story saved for later, stored on the reader's device (no account). */
export interface SavedItem {
  slug: string;
  title: string;
  image: string;
  section: string | null;
  author: string;
  savedAt: number;
}

export const SAVED_KEY = "hudyat:saved";

/** Window event fired when the reader saves a story, so the header's Saved icon can nudge. */
export const SAVED_ADDED_EVENT = "hudyat:saved-added";

// shortcut: on-device list capped at 100 entries; move to an account-backed list if readers ask for sync across devices.
export const SAVED_MAX = 100;

const isSavedItem = (v: unknown): v is SavedItem => {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.slug === "string" &&
    o.slug.length > 0 &&
    typeof o.title === "string" &&
    typeof o.image === "string" &&
    typeof o.author === "string" &&
    typeof o.savedAt === "number" &&
    (o.section === null || typeof o.section === "string")
  );
};

/** Stored JSON → valid items only. Anything malformed (old format, hand-edited, corrupt) is dropped. */
export function parseSaved(raw: string | null): SavedItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedItem) : [];
  } catch {
    return [];
  }
}

/** Add (newest first, capped) or remove a story. Returns the next list and whether it is now saved. */
export function toggleSaved(
  items: SavedItem[],
  item: Omit<SavedItem, "savedAt">,
  now = Date.now(),
): { next: SavedItem[]; saved: boolean } {
  if (items.some((i) => i.slug === item.slug)) {
    return { next: items.filter((i) => i.slug !== item.slug), saved: false };
  }
  return { next: [{ ...item, savedAt: now }, ...items].slice(0, SAVED_MAX), saved: true };
}
