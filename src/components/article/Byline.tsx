import Link from "next/link";
import { authorHref } from "@/lib/authors";
import { cn } from "@/lib/utils";

interface BylineProps {
  author: string;
  authorId: number | null;
  className?: string;
}

/** The writer's name, linked to their author page. "Hudyat Staff" fallbacks have no page and stay plain. */
export const Byline = ({ author, authorId, className }: BylineProps) =>
  authorId ? (
    <Link
      href={authorHref(authorId, author)}
      // z-10 keeps the byline clickable above a card's stretched title link.
      className={cn("relative z-10 underline-offset-4 hover:underline focus-ring", className)}
    >
      {author}
    </Link>
  ) : (
    <span className={className}>{author}</span>
  );
