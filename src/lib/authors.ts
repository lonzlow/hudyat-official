/** "Juan Dela Cruz-Peña" → "juan-dela-cruz-pena". Accents are stripped (ñ → n) so URLs stay plain ASCII. */
export const slugifyName = (name: string): string =>
  name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Author page URL: the id is the identity, the name part is for humans and gets corrected by redirect. */
export const authorHref = (id: number, name: string): string => {
  const slug = slugifyName(name);
  return slug ? `/author/${id}-${slug}` : `/author/${id}`;
};

/** The leading id of an /author/[slug] segment ("12-juan-dela-cruz" → 12), or null. */
export const parseAuthorId = (segment: string): number | null => {
  const match = /^(\d+)(?:-|$)/.exec(segment);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};
