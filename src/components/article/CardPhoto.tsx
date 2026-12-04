"use client";

import Image from "next/image";
import { hasRealImage, PLACEHOLDER_IMAGE } from "@/lib/images";
import { SECTION_NAMES } from "@/lib/sections";

// Hide only a photo that is still loading when the card hydrates, then fade it in (.photo-fade in
// globals.css). Photos the server already painted stay visible, so nothing blinks out.
const fadeInWhenLoaded = (img: HTMLImageElement | null) => {
  if (!img || img.complete) return;
  img.setAttribute("data-loading", "");
  const done = () => img.removeAttribute("data-loading");
  img.addEventListener("load", done, { once: true });
  img.addEventListener("error", done, { once: true });
};

/**
 * A card's picture, filling its `relative overflow-hidden` frame. Stories without their own photo
 * show the campus placeholder tagged with the section name, so the cards don't all look alike.
 * `showTag` is off when the card's meta line already names the section (mixed-section lists).
 */
export const CardPhoto = ({
  image,
  typeId,
  sizes,
  showTag = true,
}: {
  image: string;
  typeId: number;
  sizes: string;
  showTag?: boolean;
}) => {
  const real = hasRealImage(image);
  const section = SECTION_NAMES[typeId];

  return (
    <>
      <Image
        src={real ? image : PLACEHOLDER_IMAGE}
        alt=""
        fill
        sizes={sizes}
        ref={fadeInWhenLoaded}
        className="photo-fade object-cover motion-safe:group-hover:scale-[1.04]"
      />
      {!real && section && showTag && (
        // Decorative: the section is already in the card's meta line or the page heading.
        <span
          aria-hidden
          className="absolute bottom-2 left-2 rounded-md bg-background/95 px-2.5 py-1 font-display text-sm font-bold text-foreground"
        >
          {section}
        </span>
      )}
    </>
  );
};
