"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { YouTubeFacade } from "@/components/media/YouTubeFacade";
import { useState } from "react";
import type { NormalizedVideo } from "@/data/videos";

type PlayableVideo = NormalizedVideo & { youtubeId: string };

export const Newsroom = ({ videos = [] }: { videos?: NormalizedVideo[] }) => {
  const validVideos = videos.filter((v): v is PlayableVideo => !!v.youtubeId);
  // The reader's pick; null shows the newest video, waiting for a click.
  const [chosenId, setChosenId] = useState<string | null>(null);

  if (validVideos.length === 0) return null;

  const featured = validVideos.find((v) => v.youtubeId === chosenId) ?? validVideos[0];
  const playlist = validVideos.filter((v) => v !== featured).slice(0, 2);

  return (
    <section aria-labelledby="newsroom">
      <SectionHeading id="newsroom" eyebrow="Watch" title="Hudyat Newsroom" />

      <div className="relative mb-6 aspect-video overflow-hidden rounded-md">
        <YouTubeFacade
          // A new key remounts the player; a picked video starts playing straight away.
          key={featured.youtubeId}
          videoId={featured.youtubeId}
          title={featured.title}
          playButtonSize="lg"
          regionLabel={`Featured video: ${featured.title}`}
          initiallyActivated={chosenId === featured.youtubeId}
        />
      </div>

      {playlist.length > 0 && (
        <ul className="mt-5 space-y-3">
          {playlist.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => setChosenId(v.youtubeId)}
                className="group grid w-full grid-cols-[120px_1fr] sm:grid-cols-[140px_1fr] items-center gap-3 rounded text-left focus-ring"
              >
                <span className="relative block h-[70px] overflow-hidden rounded bg-muted">
                  <Image
                    src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Play className="h-4 w-4 fill-current" aria-hidden />
                    </span>
                  </span>
                </span>
                <span className="min-w-0 font-display text-sm md:text-base font-bold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                  <span className="sr-only">Play: </span>
                  {v.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/newsroom"
        className="mt-5 block rounded-md border border-foreground/20 py-3 text-center text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:border-foreground hover:bg-muted focus-ring"
      >
        Visit the Newsroom
      </Link>
    </section>
  );
};
