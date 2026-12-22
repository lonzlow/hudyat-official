/**
 * A route's [slug] as stored in the database. Next hands pages the address still encoded
 * ("shari%E2%80%99ah") but hands generateMetadata the decoded text, so both must be accepted.
 */
export const decodeSlug = (slug: string): string => {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug; // already decoded, with a literal "%"
  }
};
