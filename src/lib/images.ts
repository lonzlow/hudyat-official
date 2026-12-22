/** The default cover for stories without their own photo: the NEU campus with the Hudyat mark. */
export const PLACEHOLDER_IMAGE = "/images/home.webp";

// The fallback used before 2026-11-27. Saved-for-later entries on readers' devices may still carry it.
const LEGACY_PLACEHOLDER = "/images/hudyatplaceholder.webp";

/** True when an article has its own cover photo, not a fallback. */
export const hasRealImage = (image: string | null | undefined): image is string =>
  !!image?.trim() && image !== PLACEHOLDER_IMAGE && image !== LEGACY_PLACEHOLDER;
