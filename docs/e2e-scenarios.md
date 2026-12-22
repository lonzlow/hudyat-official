# Hudyat test scenarios

Try these on https://hudyat.online, on a phone where you can. S scenarios are also automated in
`e2e/site.spec.ts` under the same ids. M scenarios need a person.

```bash
npm run build && npm run test:e2e                            # against the local build
BASE_URL=https://hudyat.online npm run test:e2e              # against the live site (Git Bash)
$env:BASE_URL="https://hudyat.online"; npm run test:e2e      # the same in PowerShell
```

## Reader scenarios

| ID | You are | Do this | You should see |
|---|---|---|---|
| S01 | A first-time visitor | Open the homepage and tap the big headline | The intro lifts by itself; the story opens with the same headline |
| S02 | Browsing the homepage | Press Pause, then Next, on the slideshow | It stops moving; the second story shows |
| S03 | Looking for a section | Open News, Feature, Editorial, Opinion, Literary and Sports from the menu | Each opens under its own heading, with stories |
| S04 | Someone who got a story link in chat | Open the link in a new tab, read, press Go Back | The section page opens; you stay on Hudyat |
| S05 | Sharing a story | Open the story's preview image | A Hudyat card with the headline and writer |
| S06 | Looking for one story | Press `/`, type part of a headline, pick the result | That story opens |
| S07 | Searching for something we never covered | Search `zzqqxxnothing` | "0 results" and links to the sections |
| S08 | Typing odd things in search | Search `%`, `a,b)` and `<script>alert(1)</script>` | A normal results page; no pop-up, no error |
| S09 | Looking for old stories | On Archive, tap a year, then Undated | The number of stories matches the number on the button |
| S10 | Saving for later | Bookmark a story, reload Saved, then remove it | It stays after the reload and goes when removed |
| S11 | Reading at night | Choose the largest text and the dark theme, then reload | Both choices stay |
| S12 | Sharing a story | Press Copy link and paste it somewhere | The story's address |
| S13 | Watching a video | Press play on Newsroom | The YouTube player loads only after the press |
| S14 | Following a writer | Tap the byline on a story | The writer's page with their stories |
| S15 | On a small phone | Open several pages, then use the menu | Nothing scrolls sideways; the menu opens Sports |
| S16 | Using only a keyboard | On News, press Tab, then Enter | "Skip to content" appears and jumps to the stories |
| S17 | A search engine | Open every address in `/sitemap.xml`, and `/rss.xml` | Every page opens; the feed lists stories |
| S18 | Someone who mistyped | Open `/no-such-page` | "Page not found" with a search box |
| S19 | A script abusing the view counter | Send bad data to `/api/track-view` | It is refused |
| S20 | Following an odd link | Open `/search?q=neu&q=test` or `/news?q=neu&q=test` | Results for "neu" |
| S21 | A search engine | Open `/article/no-such-story`, `/author/999999-nobody`, `/tag/no-such-tag` | "Page not found", with status 404 |
| S22 | Following an old page link | Open `/news?page=99` | "There is no page 99." and a link to the first page |
| S23 | Searching while the search service is down | Use quick search | "Search isn't working right now." |
| S24 | Reading about Hudyat | Open About and look at the browser tab | A title with "About" |
| S25 | Reading a story with `’` or `ñ` in its address | Open the Shari’ah bar exam story from News | The story |

## Check by hand

| ID | You are | Do this | You should see |
|---|---|---|---|
| M01 | An editor | Publish a story in the CMS, wait a minute, reload the homepage twice | The story, with the right photo, writer and date |
| M02 | An editor | Fix a typo in a published story, wait a minute, reload it twice | The corrected text |
| M03 | An editor | Unpublish a test story, wait a minute, open its link twice | "Page not found"; it is gone from its section and from search |
| M04 | An editor | Publish a test story with `ñ` and `’` in the headline, then open it | The story |
| M05 | A reader | Paste a story link in Messenger and in a Facebook post | The Hudyat card with the headline |
| M06 | A reader on mobile data | Open a story on a real Android phone and a real iPhone | It is readable within a few seconds and the photos load |
