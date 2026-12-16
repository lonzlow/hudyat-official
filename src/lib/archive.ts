/** Archive grouping and filtering. No framework or database imports, so it can be checked on its own. */

export type ArchiveStory = { date: string | null };

/** The year a story's date starts with, or null for no date and for junk such as "invalid". */
export const yearOf = (date: string | null): number | null => {
  const m = /^(\d{4})-/.exec(date ?? "");
  return m ? Number(m[1]) : null;
};

/** Year chips (newest first, with counts) and the number of undated stories. */
export function archiveFacets<T extends ArchiveStory>(stories: T[]) {
  const counts = new Map<number, number>();
  let undated = 0;
  for (const s of stories) {
    const y = yearOf(s.date);
    if (y === null) undated++;
    else counts.set(y, (counts.get(y) ?? 0) + 1);
  }
  const years = [...counts].map(([year, count]) => ({ year, count })).sort((a, b) => b.year - a.year);
  return { years, undated, total: stories.length };
}

/** The stories for a `?year=` value: "undated", a year, or anything else (all stories). */
export function selectArchive<T extends ArchiveStory>(stories: T[], filter: string | undefined): T[] {
  if (filter === "undated") return stories.filter((s) => yearOf(s.date) === null);
  if (filter && /^\d{4}$/.test(filter)) {
    return stories.filter((s) => String(yearOf(s.date)) === filter);
  }
  return stories;
}
