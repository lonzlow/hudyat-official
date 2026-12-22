import Image from "next/image";
import { ViewTransition } from "react";
import { cn } from "@/lib/utils";

interface StoryPhotoProps {
  /** The article slug: the photo's identity across pages, so it can morph card → article. */
  slug: string;
  src: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}

/**
 * A story's cover photo, 3:2, used by every card and by the article hero. Sharing one
 * component (and one view-transition name per slug) is what lets the photo travel into the
 * article on navigation. Each slug may appear only once per page, or the morph is skipped.
 */
export const StoryPhoto = ({ slug, src, sizes, priority, className, imageClassName }: StoryPhotoProps) => (
  <ViewTransition name={`photo-${slug}`} share="morph">
    <div className={cn("relative aspect-[3/2] w-full overflow-hidden bg-muted", className)}>
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imageClassName)}
      />
    </div>
  </ViewTransition>
);
