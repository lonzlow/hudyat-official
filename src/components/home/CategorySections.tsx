import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FeatureRowCard } from "@/components/home/FeatureRowCard";
import { SectionHeading, sectionActionClass } from "@/components/home/SectionHeading";
import { getHomepageCategoryGrids } from "@/data/contents";
import type { NormalizedContent } from "@/data/contents";
import { hasRealImage } from "@/lib/images";

const categoryConfig = [
  { key: "features", title: "Feature", eyebrow: "In Depth", href: "/feature" },
  { key: "editorials", title: "Editorial", eyebrow: "The Board", href: "/editorial" },
  { key: "opinions", title: "Opinion", eyebrow: "Voices", href: "/opinion" },
  { key: "literary", title: "Literary", eyebrow: "Panitikan", href: "/literary" },
  { key: "sports", title: "Sports", eyebrow: "On the Court", href: "/sports" },
] as const;

const CategorySection = ({
  id,
  title,
  eyebrow,
  href,
  items,
}: {
  id: string;
  title: string;
  eyebrow: string;
  href: string;
  items: NormalizedContent[];
}) => {
  const sorted = [...items].sort((a, b) => Number(hasRealImage(b.image)) - Number(hasRealImage(a.image)));
  if (sorted.length === 0) return null;

  const firstTwo = sorted.slice(0, 2);
  const lastOne = sorted.slice(2, 3);

  return (
    <section aria-labelledby={id} className="space-y-6">
      <SectionHeading
        id={id}
        eyebrow={eyebrow}
        title={title}
        action={
          sorted.length > 2 && (
            <Link href={href} className={sectionActionClass}>
              View All <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          )
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {firstTwo.map((item) => (
          <FeatureRowCard key={item.id} s={item} />
        ))}
      </div>
      {lastOne.length > 0 && (
        <div className="space-y-6">
          {lastOne.map((item) => (
            <FeatureRowCard key={item.id} s={item} />
          ))}
        </div>
      )}
    </section>
  );
};

/**
 * One block per section. `excludeIds` are stories already shown higher on the page, so each
 * story appears once (which the photo morph also needs: one view-transition name per slug).
 */
export async function CategorySections({ excludeIds = [] }: { excludeIds?: string[] }) {
  const grids = await getHomepageCategoryGrids(6);
  const shown = new Set(excludeIds);

  return (
    <div className="space-y-16">
      <div className="pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Browse</p>
        <h2 className="font-display text-4xl md:text-5xl font-black text-foreground">Categories</h2>
      </div>
      {categoryConfig.map(({ key, title, eyebrow, href }) => (
        <CategorySection
          key={key}
          id={`section-${key}`}
          title={title}
          eyebrow={eyebrow}
          href={href}
          items={grids[key].filter((s) => !shown.has(s.id)).slice(0, 3)}
        />
      ))}
    </div>
  );
}
