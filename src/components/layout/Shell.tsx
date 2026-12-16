import { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { DateStrip } from "./DateStrip";
import { SiteFooter } from "./SiteFooter";
import { getAllContents } from "@/data/contents";
import type { TickerHeadline } from "./HeadlinesTicker";
import { RouteTrail } from "./RouteTrail";

interface ShellProps {
  children: ReactNode;
}

/** Ticker headlines. Never throws: an error in the root layout isn't caught by app/error.tsx and would take down every page. */
async function getTickerHeadlines(): Promise<TickerHeadline[]> {
  try {
    const stories = await getAllContents(8);
    return stories.map(({ slug, title }) => ({ slug, title }));
  } catch (error) {
    console.error("Ticker headlines failed:", error);
    return [];
  }
}

export const Shell = async ({ children }: ShellProps) => {
  const headlines = await getTickerHeadlines();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader />
      <RouteTrail />
      <DateStrip headlines={headlines} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
};
