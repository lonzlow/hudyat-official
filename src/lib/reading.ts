const WORDS_PER_MINUTE = 200;

/** Stored body (CMS HTML, a JSON list of paragraphs, or plain text) → its words. */
function bodyWords(raw: string): string[] {
  let text = raw.trim();
  if (text.startsWith("<")) {
    text = text.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
  } else if (text.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(text);
      text = (Array.isArray(parsed) ? parsed : [parsed]).map(String).join(" ");
    } catch {
      text = text.replace(/["[\],]/g, " ");
    }
  }
  return text.split(/\s+/).filter(Boolean);
}

/**
 * Minutes to read a story at ~200 words a minute, at least 1. null when there is no body,
 * so cards and the article page show nothing rather than a made-up "1 min".
 */
export function readingMinutes(raw: string | null | undefined): number | null {
  if (!raw?.trim()) return null;
  const words = bodyWords(raw).length;
  return words === 0 ? null : Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
