import Link from "next/link";
import { FeatureRowCard } from "./FeatureRowCard";
import type { NormalizedContent } from "@/data/contents";

/** A section page body: the heading, the stories, and an empty state when there are none. */
export const SectionList = ({ title, articles }: { title: string; articles: NormalizedContent[] }) => (
  <div className="container py-12">
    <h1 className="font-display text-4xl font-bold">{title}</h1>
    {articles.length === 0 ? (
      <p className="mt-8 text-muted-foreground">
        No {title.toLowerCase()} stories yet.{" "}
        <Link href="/" className="text-primary underline underline-offset-4">
          Back to the front page
        </Link>
      </p>
    ) : (
      <div className="mt-8 space-y-6">
        {articles.map((article) => (
          <FeatureRowCard key={article.id} s={article} headingAs="h2" />
        ))}
      </div>
    )}
  </div>
);
