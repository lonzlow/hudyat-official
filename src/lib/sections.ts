/** Section membership is contents.type_id. Safe for client components (no server-only import). */
export const SECTION_NAMES: Record<number, string> = {
  1: "News",
  2: "Feature",
  3: "Editorial",
  4: "Opinion",
  5: "Literary",
  6: "Sports",
};

export const sectionHref = (typeId: number): string | null => {
  const name = SECTION_NAMES[typeId];
  return name ? `/${name.toLowerCase()}` : null;
};
