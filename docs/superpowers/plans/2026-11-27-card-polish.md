# Card Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Newest dated stories come first, photo-less cards look distinct per section, and writers' names always show in full.

**Architecture:** One shared sort constant in the data layer, one new `CardPhoto` component used by every card, and a wrapping card footer. No database, route or dependency changes.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind 3, supabase-js 2.

**Spec:** `docs/superpowers/specs/2026-11-27-card-polish-design.md`

## Global Constraints

- No new dependencies.
- **No commits and no PR** until the user says so; the branch `improve/site-phases` already holds uncommitted work. Commit steps are deliberately absent.
- Real photos render exactly as before; only photo-less cards change.
- `ViewTransition` names go on real photos only (one name per slug per page).
- No "Undated" label or invented date.
- No change to the carousel, the article hero or share cards.
- No test framework exists: checks are `npx tsc --noEmit`, `npm run lint`, `npm run build`, one-off node scripts and screenshots.

## Review Focus

1. A story with no date in a mixed list: it still appears, after every dated one (Task 1, step 3).
2. A saved story whose section is unknown (`typeId` 0): greyed photo with no label, no crash (Task 2, step 4).
3. A saved entry still holding the old placeholder path `/images/hudyatplaceholder.webp`: treated as photo-less (Task 2, step 4).
4. A long Filipino author name at 320px: shown in full, no sideways scroll (Task 3, step 3).
5. Dark mode: the section label over the greyed photo is readable, at least 3:1 (large bold text) (Task 4, step 3).

---

### Task 1: Newest stories first

**Files:** Modify `src/data/contents.ts` (9 calls), `src/data/tags.ts` (1 call)

**Interfaces:** Produces `export const NEWEST_FIRST = { ascending: false, nullsFirst: false } as const` in `src/data/contents.ts`.

- [ ] **Step 1:** Add `NEWEST_FIRST` above `DEFAULT_SELECT` with the comment `// shortcut: undated stories tie and come back in no guaranteed order; add a content_id tiebreaker if paginated lists ever repeat or skip one.`
- [ ] **Step 2:** Replace every `.order('date', { ascending: false })` with `.order('date', NEWEST_FIRST)`; import it in `tags.ts`.
- [ ] **Step 3:** Run `grep -rn "order('date', {" src` → no output. Then, read-only against the live database with the same options, `select('title,date').order('date', NEWEST_FIRST)` → the first rows all have a date and every `null` date comes last.
- [ ] **Step 4:** `npx tsc --noEmit` → exit 0.

### Task 2: Muted placeholder with the section name

**Files:** Create `src/components/article/CardPhoto.tsx`; modify `src/components/home/FeatureRowCard.tsx`, `src/components/article/StoryTile.tsx`, `app/search/page.tsx`, `src/lib/images.ts`, `CLAUDE.md`

**Interfaces:** Produces `CardPhoto({ image: string, typeId: number, sizes: string })`, which fills a `relative overflow-hidden` parent. Consumes `hasRealImage`, `PLACEHOLDER_IMAGE`, `SECTION_NAMES`.

- [ ] **Step 1:** Write `CardPhoto`. The `<Image alt="" fill>` keeps `object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]`. When `!hasRealImage(image)`: source is `PLACEHOLDER_IMAGE`, add `grayscale opacity-50 dark:opacity-30`, and render an `aria-hidden` span `absolute inset-0 flex items-center justify-center bg-background/30 px-2 text-center font-display text-xl font-bold text-foreground` containing `SECTION_NAMES[typeId]`.
- [ ] **Step 2:** Use it in the three card renderers in place of their inline `<Image>`.
- [ ] **Step 3:** Delete the now-unused `cardImage` from `images.ts` and its mention in `CLAUDE.md`.
- [ ] **Step 4:** In the browser, put a saved entry with `section: null` and image `/images/hudyatplaceholder.webp` into `localStorage["hudyat:saved"]`; `/saved` shows a greyed campus photo, no label, no console error.
- [ ] **Step 5:** `npx tsc --noEmit` and `npm run lint` → no errors.

### Task 3: Full bylines

**Files:** Modify `src/components/home/FeatureRowCard.tsx`, `src/components/article/StoryTile.tsx`

- [ ] **Step 1:** Footer row gets `flex flex-wrap items-center gap-x-3 gap-y-1`. Byline classes: `min-w-0 break-words text-xs font-medium text-foreground` (drop `truncate flex-1`).
- [ ] **Step 2:** Wrap `ReadTime` and `BookmarkButton` in `<div className="ml-auto flex items-center gap-3">`, so they stay together and sit right-aligned when they wrap.
- [ ] **Step 3:** At 320px and 1440px on `/`, no byline's `scrollWidth` exceeds its `clientWidth`, and the page does not scroll sideways.

### Task 4: Review and document

**Files:** Modify `DESIGN.md` (Story card section); any file a defect points to

- [ ] **Step 1:** `npm run build` → "Compiled successfully", then serve it.
- [ ] **Step 2:** Screenshot at 390px and 1440px, light and dark: `/`, `/opinion`, `/news`, one article with a photo, one without, `/saved` with one item. Save under `.impeccable/review/cards/`.
- [ ] **Step 3:** Review them; fix only defects (contrast, overflow, unreadable label). Compute the label's contrast in dark mode if it looks borderline.
- [ ] **Step 4:** Update DESIGN.md: photo-less cards show the greyed campus photo with the section name; the footer wraps and never truncates the byline.
- [ ] **Step 5:** Run `impeccable detect --json --changed` once; triage findings.
