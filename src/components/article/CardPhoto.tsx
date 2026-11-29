import Image from "next/image";
import { hasRealImage, PLACEHOLDER_IMAGE } from "@/lib/images";
import { SECTION_NAMES } from "@/lib/sections";

/**
 * A card's picture, filling its `relative overflow-hidden` frame. Stories without their own photo
 * show the campus placeholder tagged with the section name, so the cards don't all look alike.
 */
export const CardPhoto = ({ image, typeId, sizes }: { image: string; typeId: number; sizes: string }) => {
  const real = hasRealImage(image);
  const section = SECTION_NAMES[typeId];

  return (
    <>
      <Image
        src={real ? image : PLACEHOLDER_IMAGE}
        alt=""
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
      />
      {!real && section && (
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
