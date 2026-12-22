"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HeadlinesTicker, type TickerHeadline } from "./HeadlinesTicker";

const formatDateTime = (d: Date) => {
  const date = d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Manila",
  });
  return { date, time };
};

/** The dateline row under the masthead: today's date in Manila, and the latest-headlines wire. */
export const DateStrip = ({ headlines = [] }: { headlines?: TickerHeadline[] }) => {
  const pathname = usePathname();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Sync clock with the real time — legitimate setState in effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Articles keep the reader's attention on the story: no wire, no clock.
  if (pathname?.startsWith("/article/")) return null;

  const stamp = now ? formatDateTime(now) : null;

  return (
    <div className="border-b border-foreground/10 bg-date-strip text-date-strip-foreground">
      <div className="container flex min-h-11 items-center gap-6 py-1">
        <p className="hidden shrink-0 text-sm lg:block">
          {stamp ? (
            <>
              <span className="font-medium">{stamp.date}</span> <span>{stamp.time}</span>{" "}
              <abbr title="Philippine Standard Time" className="font-semibold no-underline">
                PhST
              </abbr>
            </>
          ) : (
            " "
          )}
        </p>
        <HeadlinesTicker items={headlines} />
      </div>
    </div>
  );
};
