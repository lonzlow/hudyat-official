"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { readTrail } from "@/components/layout/RouteTrail";

/** Goes back only when an earlier in-site page is on the trail; otherwise opens the fallback (the section). */
export function BackButton({ fallback = "/news" }: { fallback?: string }) {
  const router = useRouter();
  const goBack = () => {
    if (readTrail().length > 1) router.back();
    else router.push(fallback);
  };
  return (
    <button
      onClick={goBack}
      type="button"
      className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden /> Go Back
    </button>
  );
}
