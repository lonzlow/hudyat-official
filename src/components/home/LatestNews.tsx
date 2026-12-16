import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SectionHeading, sectionActionClass } from "./SectionHeading";
import { FeatureRowCard } from "./FeatureRowCard";
import type { NormalizedContent } from "@/data/contents";
import { hasRealImage } from "@/lib/images";

export const LatestNews = ({ items = [] }: { items?: NormalizedContent[] }) => {
  const sortedItems = [...items]
    .slice(0, 3)
    .sort((a, b) => Number(hasRealImage(b.image)) - Number(hasRealImage(a.image)));

  if (sortedItems.length === 0) return null;

  return (
    <section aria-labelledby="latest-news">
      <SectionHeading
        id="latest-news"
        eyebrow="The Hudyat Brief"
        title="Latest Stories"
        action={
          <Link href="/archive" className={sectionActionClass}>
            View all <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        }
      />

      <div className="space-y-6">
        {sortedItems.map((item) => (
          <FeatureRowCard key={item.id} s={item} showSection />
        ))}
      </div>

      {items.length > 3 && (
        <div className="mt-6">
          <Link
            href="/archive"
            className="w-full block text-center px-4 py-3 border border-foreground/20 rounded-md font-semibold text-foreground hover:bg-muted transition-colors"
          >
            Browse the archive
          </Link>
        </div>
      )}
    </section>
  );
};
