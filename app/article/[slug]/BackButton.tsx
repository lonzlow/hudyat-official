"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export function BackButton() {
  const router = useRouter();
  // Shared-link arrivals have no in-site history, so back() would leave the site.
  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/news");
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
