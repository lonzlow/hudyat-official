---
name: Hudyat
description: The official New Era University student publication, read on phones between classes.
colors:
  primary: "hsl(0 72% 42%)"
  primary-dark-mode: "hsl(0 70% 55%)"
  primary-text-dark-mode: "hsl(0 85% 68%)"
  primary-foreground: "hsl(0 0% 100%)"
  banner: "hsl(0 72% 38%)"
  banner-muted: "hsl(0 60% 48%)"
  date-strip: "hsl(0 70% 96%)"
  date-strip-foreground: "hsl(0 72% 32%)"
  secondary: "hsl(158 43% 30%)"
  secondary-dark-mode: "hsl(158 22% 54%)"
  utility-bar: "hsl(158 40% 25%)"
  accent-lime: "hsl(68 75% 63%)"
  gold: "hsl(45 90% 55%)"
  neutral-foreground: "hsl(220 13% 13%)"
  neutral-muted-foreground: "hsl(220 9% 40%)"
  neutral-background: "hsl(0 0% 100%)"
  neutral-muted: "hsl(30 15% 95%)"
  neutral-border: "hsl(30 15% 88%)"
  neutral-background-dark: "hsl(240 5% 11%)"
  neutral-card-dark: "hsl(240 4% 16%)"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontWeight: 700
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontWeight: 400
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontWeight: 600
rounded:
  sm: "calc(0.5rem - 4px)"
  md: "calc(0.5rem - 2px)"
  lg: "0.5rem"
  full: "9999px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "hsl(0 72% 42% / 0.9)"
  button-outline:
    backgroundColor: "{colors.neutral-background}"
    textColor: "{colors.neutral-foreground}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "8px 16px"
  card:
    backgroundColor: "{colors.neutral-background}"
    textColor: "{colors.neutral-foreground}"
    rounded: "{rounded.lg}"
  input:
    backgroundColor: "{colors.neutral-background}"
    rounded: "{rounded.md}"
    height: "40px"
---

# Design System: Hudyat

<!-- Scan-mode extraction from the incumbent site. Values come from app/globals.css and tailwind.config.ts. -->

## Overview

**Creative North Star: "The Newsroom Broadsheet"**

Hudyat looks like a student newspaper that takes itself seriously. A deep red masthead and a Playfair Display serif carry the editorial authority, and the Inter sans-serif handles the reading and the navigation. The page is white or near-black, like paper, so the stories carry the weight and the chrome stays quiet.

The system is red-dominant. Red sets the brand and the masthead. Teal is the supporting color, used for the utility bar and secondary actions. Lime is an accent for the rare moment that needs a bright highlight. Gold appears only as a small sun-ray detail, tied to the logo.

Density is medium. Articles get generous line length and vertical rhythm, and listings stay compact. Everything is designed phone-first, because most readers arrive from a shared link on a phone.

**Key Characteristics:**
- Red masthead and red primary actions on a paper-white or near-black field
- Serif display headlines over a sans-serif reading and UI face
- Flat surfaces with hairline borders; shadows only on floating layers
- Light and dark themes with matching roles
- Bilingual (Filipino/English) text is a core input, not an afterthought

## Colors

A red-dominant palette with a teal supporting role. Colors are defined as HSL custom properties on `:root` and `.dark` in `app/globals.css`, and Tailwind maps them to utilities.

### Primary
- **Hudyat Red** (`hsl(0 72% 42%)`, dark mode `hsl(0 70% 55%)`): The dominant brand color. Primary buttons, focus rings, active states and hover text on links.
- **Masthead Red** (`hsl(0 72% 38%)`): The deep red banner behind the masthead. Dark mode uses `hsl(0 65% 28%)`.

### Secondary
- **Campus Teal** (`hsl(158 43% 30%)`, dark mode `hsl(158 22% 54%)`): The supporting color. Secondary buttons and the dark utility bar (`hsl(158 40% 25%)`).

### Accent
- **Sun Lime** (`hsl(68 75% 63%)`): A bright highlight used sparingly. Dark mode swaps to a muted olive (`hsl(78 35% 27%)`).
- **Sun-ray Gold** (`hsl(45 90% 55%)`): Only in the logo and the gold rule under section titles. Part of the brand commitments; keep it decorative.

### Neutral
- **Paper White** (`hsl(0 0% 100%)`): Page background and cards in light mode.
- **Ink Black** (`hsl(220 13% 13%)`): Body text in light mode.
- **Slate Muted** (`hsl(220 9% 40%)`): Secondary text, metadata and bylines.
- **Warm Mist** (`hsl(30 15% 95%)`, border `hsl(30 15% 88%)`): Muted fills and hairline borders. The warm tint keeps the paper feel.
- **Night Ink** (`hsl(240 5% 11%)`, card `hsl(240 4% 16%)`): Dark mode background and cards.

### Named Rules
**The One Voice Rule.** Red is the voice of the page. Use the primary red on no more than a few elements per screen (the masthead, the main action, active links). If more than that is red, the page stops reading as a newspaper.

**The Paper Rule.** Backgrounds stay white or near-black. Never tint a whole page in teal, lime or gold.

## Typography

**Display Font:** Playfair Display (with Georgia, serif). Loaded with Next's Google font loader in `app/layout.tsx` as `--font-playfair`.
**Body Font:** Inter (with system-ui, sans-serif). Loaded as `--font-inter`. Also the default `html` font.
**Label Font:** Inter, uppercase for navigation.
**Data Font:** Geist Mono (`font-mono`, loaded as `--font-mono`). Only for card metadata: dates and "Read · N min".

**Character:** A high-contrast editorial serif for headlines paired with a neutral sans for reading and interface text. The serif signals journalism; the sans keeps the interface out of the way.

### Hierarchy
- **Display** (Playfair Display, 700, responsive large size): Page and article titles, the About heading, and the mobile menu title. Uses the `font-display` utility (about 32 instances across the site).
- **Headline** (Playfair Display, 700, large): Story headlines in listings and the homepage.
- **Title** (Inter, 600, medium): Card titles and section headings.
- **Body** (Inter, 400, base size, relaxed leading): Article text. Justified on the About page. Keep line length near 65 to 75 characters on article pages.
- **Label** (Inter, 600, small, tracked, uppercase): Navigation links (`text-sm font-semibold uppercase tracking-wide`) and metadata.

### Named Rules
**The Serif-for-Stories Rule.** Playfair Display is for page and article headlines, section headings and the carousel. Story-card titles are Inter semibold, chosen for scanability in dense lists. Body copy and controls are always Inter, and card metadata is Geist Mono.

**The Bilingual Width Rule.** Filipino text runs longer than English. Test any headline or label in both languages at phone width before it ships.

## Layout

A centered container with 0.5rem side padding on mobile, 0.75rem from the `sm` breakpoint, and a 1400px maximum width at `2xl`. Top to bottom, the chrome is:

1. **Header.** One sticky row of translucent paper (`bg-background/70` with `backdrop-blur`). It holds the logo with a small "New Era University / Student Publication" caption, the section nav (from `xl`), and the reader tools: search, saved stories and the theme toggle. There is no separate utility bar.
2. **Dateline row.** The date in Manila and the latest-headlines ticker, on the soft red wash. It is hidden on article pages.

Navigation is a horizontal uppercase row at `xl` and above, and a sheet menu below it. Spacing follows Tailwind's default scale (4px steps).

**The home page** opens on a full-width hero carousel of the three newest News stories. Below it, Latest Stories sits beside the Newsroom, then come the category blocks: two cards side by side, then one full-width card. Section pages are a heading over a stack of story cards. On phones every grid collapses to one `minmax(0,1fr)` column.

Mobile is the default. Design and check at phone width first, then scale up.

## Elevation & Depth

Flat by default. Surfaces separate with hairline borders (`border-border`) and tonal fills (`bg-muted`, `date-strip`), not shadows. Shadows appear only on floating layers such as dialogs, popovers and the sheet menu, which use `shadow-lg` or `shadow-md`.

### Shadow Vocabulary
- **Floating layer** (`shadow-lg`): Dialogs, sheets and popovers that sit above the page.
- Story cards never lift. On hover their border darkens slightly and the photo zooms inside its frame.

### Named Rules
**The Flat-By-Default Rule.** A card or section is flat at rest. A shadow appears only as a response to a floating layer or a deliberate hover.

## Shapes

A soft, near-square form language. The base radius is 0.5rem (`--radius`), with `rounded-md` (6px) for buttons and inputs, `rounded-lg` (8px) for cards and containers, and `rounded-sm` (4px) for small chips and focus outlines. Pills (`rounded-full`) appear on tags, avatars and badges.

Form language stays consistent: rectangular with gentle corners, not sharp and not bubbly.

## Components

### Buttons
- **Shape:** Rounded medium (6px, `rounded-md`), height 40px (`h-10`).
- **Primary (default):** Hudyat Red fill with white text. Hover drops to 90% opacity.
- **Secondary:** Campus Teal fill with white text. Hover drops to 80% opacity.
- **Outline:** Paper background, 1px warm border, accent fill on hover.
- **Ghost / Link:** No fill. Hover shows the accent fill, or an underline for links.
- **Focus:** A 2px Hudyat Red ring with a 2px offset in the page background color. Always visible on keyboard focus.

### Cards / Containers
- **Corner Style:** 8px (`rounded-lg`).
- **Background:** Paper White in light mode, Night Ink card in dark mode.
- **Shadow Strategy:** Flat at rest, with hairline borders.
- **Internal Padding:** 16 to 24px.

### Inputs / Fields
- **Style:** Paper background, 1px warm border, 6px radius, 40px height.
- **Focus:** The same 2px Hudyat Red ring as buttons.

### Navigation
- **Style:** Uppercase Inter, semibold, tracked, in Ink Black. Hover shifts to Hudyat Red.
- **Header:** Translucent white (see Layout). It stays quiet so the stories carry the page. The current page's nav link is Hudyat Red.
- **Mobile:** A hamburger opens a sheet with a Playfair title and stacked links that fade in with a 30ms stagger.

### Signature: Masthead Band
The deep-red band (Masthead Red) is the footer, with the logo and the publication's links. The header stays paper, so the red closes the page rather than competing with the stories.

### Section rule
Section headings sit on a full-width hairline with a short gold bar (`bg-hudyat-gold`, 3px × 56px) at its start. This is the gold sun-ray rule. "View all" links are ink, not red.

### Story card
Two layouts share one quiet blog-card rhythm, modelled on bryllim.com/blog at the user's request:
- **Box** (`FeatureRowCard`): a hairline-bordered `rounded-lg` card with the photo on the left (40%) from `md` up. Used on the home page and section pages.
- **Tile** (`StoryTile`): the photo on top in a 10px-rounded, hairline-framed thumbnail. Used by the News, Archive, tag and "More in…" grids.

Inside both:
- **Meta line:** the section (in mixed lists) and the date, in Geist Mono 11.5px, muted.
- **Title:** Inter semibold, 18px, `leading-snug`. On hover it turns Hudyat Red (150ms).
- **Dek:** two lines, 14px, relaxed leading, muted.
- **Footer:** the byline, linked to the author page; "Read · N min" in Geist Mono 11px, where "Read" darkens on hover; then the bookmark. The name is never truncated: when it needs the room, "Read" and the bookmark drop together to a right-aligned second line.

The photo zooms to 1.04 over 500ms on hover (motion-safe only). Stories without a photo show the campus placeholder, `/images/home.webp`, in full colour with the section name in a small Playfair tag at the bottom left (`CardPhoto`), so neighbouring cards don't look alike. No overlay or greyscale: it reads as locked. Real photos carry no tag. The tag is also left off where the meta line already names the section (Latest, Saved, Archive), so the same name never appears twice on one card. There's no shadow: on hover the border darkens slightly. The whole card is one link through a stretched title link. The byline and the bookmark sit above it at `z-10`.

## Motion

Motion explains continuity, state and feedback; it never decorates. Every animated element is visible in its default state.

- **Focal moment: the photo morph.** A story's photo travels from its card into the article header through React `<ViewTransition name="photo-{slug}">`, in 380ms with expo ease-out. The photo can start from a card, a carousel slide or a related story. The header stays fixed while it runs. Each slug may appear only once per page.
- **Headline set-in.** On article pages the headline is revealed from a mask over 560ms. It doesn't use opacity, so it won't delay LCP.
- **Reading progress.** A 3px red line driven by scroll: CSS `animation-timeline: scroll()`, with a JS fallback.
- **Feedback.**
  - The theme icon turns in.
  - The copy-link icon becomes a check.
  - A saved bookmark pops.
  - The menu links stagger in.
- **Ticker.** A CSS marquee that pauses on hover and focus and has a visible Pause button (WCAG 2.2.2).
- **Reduced motion.** Movement, scale and rotation go and opacity stays. The ticker becomes a still row the reader can scroll, the headline fades, and page transitions swap instantly. No global animation kill.

## Do's and Don'ts

### Do:
- **Do** use Hudyat Red for the primary action and the masthead, and keep it to a few elements per screen.
- **Do** keep body copy in Inter and headlines in Playfair Display.
- **Do** keep the gold sun-ray only in the logo and the decorative section rule.
- **Do** check every headline and label in both Filipino and English at phone width.
- **Do** keep cards flat and use hairline borders for separation.

### Don't:
- **Don't** tint whole page backgrounds red, teal or gold.
- **Don't** use Playfair Display for body text, metadata or buttons.
- **Don't** add shadows to cards at rest.
- **Don't** use a color other than the palette above for a state (error, success) without adding it here first.
- **Don't** make the site look like an official university announcement. Keep the editorial, student-run voice.
