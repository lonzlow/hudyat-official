# Hudyat card polish: spec and plan

## Context

After the Bryl-style card pass, a desktop review found three problems, and phone, dark mode and the article page haven't been re-checked since. The user asked for a spec that suggests edits, planned with superpowers (brainstorming → spec → plan) and ponytail (the smallest complete change), before any code changes.

Facts from the live database (read-only check, 2026-11-27, 30 stories):

| Section | Stories | No date | No photo |
|---|---|---|---|
| News | 3 | 0 | 0 |
| Feature | 6 | 6 | 5 |
| Editorial | 2 | 2 | 2 |
| Opinion | 6 | 6 | 6 |
| Literary | 9 | 0 | 9 |
| Sports | 4 | 0 | 1 |

**Intent:** a reader scanning the home page sees the newest stories first, can tell photo-less cards apart at a glance, and can always read the writer's name. The site should feel finished on phone and in dark mode too.

## Spec (suggested edits)

### 1. Undated stories sort to the top: bug fix
- **Why:** every "newest first" query uses `.order('date', { ascending: false })`. Postgres puts NULLs first on a descending sort, so the 14 undated Feature, Editorial and Opinion stories lead:
  - "Latest Stories";
  - the "Latest" ticker;
  - RSS;
  - "More in…";
  - author pages.
- **Edit:** in `src/data/contents.ts`, add one shared constant, `export const NEWEST_FIRST = { ascending: false, nullsFirst: false } as const`. Use it in the 9 `.order('date', …)` calls there and the 1 in `src/data/tags.ts` (`.order('date', NEWEST_FIRST)`). supabase-js supports `nullsFirst`.

### 2. Photo-less cards: muted campus photo with the section name (user's choice)
- **Why:** 23 of 30 stories have no photo, so the same full-colour campus picture repeats down the page.
- **Edit:** a new `src/components/article/CardPhoto.tsx` renders the photo for a card. When `hasRealImage(image)` is false it:
  - shows `PLACEHOLDER_IMAGE` with `grayscale opacity-50 dark:opacity-30`;
  - adds a light scrim (`bg-background/30`);
  - centres the section name in Playfair bold (`SECTION_NAMES[typeId]`) as an `aria-hidden` label, since the section is decoration here, not content.
  
  Real photos render exactly as now. The hover zoom (`motion-safe:group-hover:scale-[1.04]`) stays on both.
- **Used by:** `FeatureRowCard.tsx` and `StoryTile.tsx`, replacing their inline `<Image>`, plus the results list in `app/search/page.tsx`. `ViewTransition` naming stays where it is (real photos only).
- **Reuse:** `hasRealImage` and `PLACEHOLDER_IMAGE` (`src/lib/images.ts`), `SECTION_NAMES` (`src/lib/sections.ts`), `cn` (`src/lib/utils`).

### 3. Bylines cut off in narrow cards
- **Why:** the footer is one non-wrapping row: byline (`truncate flex-1`), then "Read · N min", then the bookmark. In the narrow Latest Stories column the byline loses ("Nikolai Gabriel Me…").
- **Edit:** in `FeatureRowCard.tsx` and `StoryTile.tsx`:
  - the footer becomes `flex flex-wrap items-center gap-x-3 gap-y-1`;
  - the byline drops `truncate flex-1` and gets `mr-auto break-words`, so the full name always shows;
  - "Read · N min" and the bookmark wrap to a second line, right-aligned, only when they don't fit.

### 4. Missing date line: no code change
The 14 undated stories are a data gap, not a display bug. With fix 1 they sort after dated stories, so mixed lists no longer lead with them. Inventing a fallback label ("Undated", or the section repeated a third time) adds noise. **Recommendation for editors:** backfill dates in the CMS for the 6 Feature, 2 Editorial and 6 Opinion stories.

### 5. Phone, dark mode and article page: review, then fix only what breaks
After 1–3, take screenshots at 390px and 1440px, in light and dark, of:
- home;
- `/opinion`, all placeholder cards;
- `/news`;
- an article with a photo;
- an article without a photo;
- `/saved` with one item.

Fix only defects, for example contrast, overflow, or a label that's hard to read over the muted photo. Anything bigger gets its own spec.

### Approaches considered (placeholder)
- **Muted photo + section name (picked):** no new assets; cards look different per section; still uses the user's image.
- **Keep as is:** simplest, but the page stays repetitive.
- **Rotate 3–5 campus photos by slug:** looks best, but needs photos from the user.
- **Text-only box cards on home and section pages:** least repetition, but drops the requested placeholder from most cards.

### Non-goals
- No change to the carousel. All its stories are News, and all have photos.
- No change to the article hero or to share cards, which already use the wordmark when there's no photo.
- No "Undated" label.
- No new dependencies.

## Execution steps (after approval)

1. Save this spec to `docs/superpowers/specs/2026-11-27-card-polish-design.md`. Per superpowers, invoke `superpowers:writing-plans` to produce the task plan next to it, then execute it.
2. Fix 1: `NEWEST_FIRST` in `src/data/contents.ts`, applied to the 10 calls (including `src/data/tags.ts`).
3. Fix 2: `CardPhoto.tsx`, wired into `FeatureRowCard.tsx`, `StoryTile.tsx` and `app/search/page.tsx`.
4. Fix 3: the footer wrap in `FeatureRowCard.tsx` and `StoryTile.tsx`.
5. Step 5 review, plus any small fixes it finds.
6. Update `DESIGN.md`'s Story card section with the placeholder treatment and the wrapping footer.
7. Stop and ask before committing or opening a PR. The branch `improve/site-phases` has about 100 uncommitted files; the proposed split is header and carousel / cards / article and reader features / docs.

## Verification

- `npx tsc --noEmit`, `npm run lint`, `npm run build`, all passing.
- **Sort fix:** a read-only node query using `getAllContents`'s ordering confirms the first 3 "latest" rows all have a date. The ticker's first headline should be a dated News story.
- **Placeholder:** screenshot `/opinion`. Every card shows the greyed campus photo labelled "Opinion"; real photos (for example `/news`) are unchanged.
- **Byline:** screenshot the home page at 1440px. Every byline in Latest Stories is complete.
- **Dark mode:** the label over the muted photo is readable, aiming for 4.5:1 on light and dark. Measure by eye from screenshots, and in the browser if borderline.
- Run `impeccable detect --json --changed` once at the end.
