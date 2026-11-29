"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Share2, Link, Check } from "lucide-react";
import { FaFacebook, FaXTwitter } from "react-icons/fa6";
import { SiGmail } from "react-icons/si";
import { toast } from "sonner";

interface ShareButtonsProps {
  title: string;
  slug: string;
}

const noSubscribe = () => () => {};

const buttonClass =
  "flex h-11 w-11 items-center justify-center rounded-full bg-muted transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ShareButtons({ title, slug }: ShareButtonsProps) {
  // Browser-only values use the server snapshot during hydration, so server and client markup match.
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => "");
  const canShare = useSyncExternalStore(noSubscribe, () => "share" in navigator, () => false);
  // Copy confirmation: the link icon turns into a check for a moment.
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  const url = `${origin}/article/${slug}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Couldn't copy the link. Copy it from the address bar instead.");
    }
  };

  const handleWebShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // user cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground">Share</p>
      <div className="flex items-center gap-3">
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          className={buttonClass}
        >
          <FaFacebook className="h-4 w-4" aria-hidden />
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          className={buttonClass}
        >
          <FaXTwitter className="h-4 w-4" aria-hidden />
        </a>
        <a href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`} aria-label="Share by email" className={buttonClass}>
          <SiGmail className="h-4 w-4" aria-hidden />
        </a>
        <button type="button" onClick={handleCopyLink} aria-label={copied ? "Link copied" : "Copy link"} className={buttonClass}>
          {copied ? (
            <Check key="check" className="h-4 w-4 animate-in zoom-in-50 fade-in" aria-hidden />
          ) : (
            <Link key="link" className="h-4 w-4" aria-hidden />
          )}
        </button>
        {canShare && (
          <button type="button" onClick={handleWebShare} aria-label="Share" className={`${buttonClass} md:hidden`}>
            <Share2 className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
