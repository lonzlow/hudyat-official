// Reader scenarios, run with `npm run test:e2e`. The plain-language version is docs/e2e-scenarios.md; ids match.
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const SECTIONS = ["News", "Feature", "Editorial", "Opinion", "Literary", "Sports"];

/** Opens the newest story of a section that always has some, and returns its title. */
async function openStory(page: Page, section = "/feature") {
  await page.goto(section);
  const link = page.locator("article h2 a").first();
  const title = (await link.innerText()).trim();
  await link.click();
  await expect(page).toHaveURL(/\/article\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  return title;
}

/** Paths listed in the sitemap. */
async function sitemapPaths(request: APIRequestContext) {
  const xml = await (await request.get("/sitemap.xml")).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

test("S01 a new visitor opens the top story from the homepage", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-intro", /.*/); // the intro lifts by itself
  const slide = page.getByRole("region", { name: "Top stories" }).locator("article:not([inert]) h2 a");
  const title = (await slide.innerText()).trim();
  await slide.click();
  await expect(page).toHaveURL(/\/article\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
});

test("S02 the reader steps through and pauses the homepage slideshow", async ({ page }) => {
  await page.goto("/");
  const top = page.getByRole("region", { name: "Top stories" });
  await top.getByRole("button", { name: "Pause slideshow" }).click();
  await expect(top.getByRole("button", { name: "Play slideshow" })).toBeVisible();
  await top.getByRole("button", { name: "Next story" }).click();
  await expect(top.getByRole("button", { name: /^Show story 2 of/ })).toHaveAttribute("aria-current", "true");
});

for (const name of SECTIONS) {
  test(`S03 the ${name} section opens from the menu and lists stories`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/about");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(page.locator("article h2 a").first()).toBeVisible();
  });
}

test("S04 a reader who opens a shared link goes back to the section, not off the site", async ({ page, context }) => {
  await openStory(page);
  const shared = await context.newPage();
  await shared.goto(page.url());
  await expect(shared.locator(".article-body").first()).not.toBeEmpty();
  await shared.getByRole("button", { name: "Go Back" }).click();
  await expect(shared).toHaveURL(/\/feature$/);
});

test("S05 a shared story has a working preview image", async ({ page, request }) => {
  await openStory(page);
  // Meta URLs are absolute to the live domain; fetch the same path from the site under test.
  const url = new URL((await page.locator('meta[property="og:image"]').first().getAttribute("content"))!);
  const res = await request.get(url.pathname + url.search);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});

test("S06 the reader finds a story with the search shortcut", async ({ page }) => {
  const title = await openStory(page);
  await page.goto("/about");
  await expect(async () => {
    await page.keyboard.press("/"); // ignored until the page is interactive
    await expect(page.getByRole("dialog", { name: "Search Hudyat" })).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.getByPlaceholder("Search stories…").fill(title.slice(0, 20));
  await page.getByRole("option", { name: title }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
});

test("S07 a search with no matches says so and offers the sections", async ({ page }) => {
  await page.goto("/search?q=zzqqxxnothing");
  await expect(page.getByText("0 results")).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Archive" })).toBeVisible();
});

test("S08 search copes with symbols and script text", async ({ page }) => {
  for (const q of ["%", "_", "a,b)", "'\"\\", "<script>alert(1)</script>"]) {
    await page.goto(`/search?q=${encodeURIComponent(q)}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(q);
  }
});

test("S09 the archive filters by year and by undated", async ({ page }) => {
  await page.goto("/archive");
  const chips = page.locator("[data-chip]");
  for (const i of [1, (await chips.count()) - 1]) {
    const chip = chips.nth(i);
    const count = Number((await chip.innerText()).match(/\((\d+)\)/)![1]);
    await chip.click();
    await expect(chip).toHaveAttribute("aria-current", "page");
    await expect(page.locator("main article")).toHaveCount(count);
  }
});

test("S10 a saved story survives a reload and can be removed", async ({ page }) => {
  const title = await openStory(page);
  const save = page.locator("article header").getByRole("button", { name: /^Save for later/ });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.goto("/saved");
  await page.reload();
  await expect(page.getByRole("link", { name: title })).toBeVisible();
  await page.getByRole("button", { name: /^Save for later/ }).click();
  await expect(page.getByText("Nothing saved yet")).toBeVisible();
});

test("S11 text size and dark theme are remembered", async ({ page }) => {
  await openStory(page);
  await page.getByRole("button", { name: "Larger text size" }).click();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "larger");
});

test("S12 the reader copies a story link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openStory(page);
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied to clipboard")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
});

test("S13 a newsroom video loads its player only after a click", async ({ page }) => {
  await page.goto("/newsroom");
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("button", { name: /^Play video/ }).first().click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\//);
});

test("S14 a byline opens the writer's page, and a wrong name in its address is corrected", async ({ page }) => {
  await openStory(page);
  await page.locator("article header a[href^='/author/']").click();
  await expect(page).toHaveURL(/\/author\/\d+/);
  const address = page.url();
  await expect(page.locator("main article").first()).toBeVisible();
  await page.goto(address.replace(/(\/author\/\d+).*/, "$1-wrong-name"));
  await expect(page).toHaveURL(address);
});

test("S15 phone: the menu works and no page scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openStory(page);
  for (const path of [new URL(page.url()).pathname, "/news", "/archive", "/about", "/newsroom", "/"]) {
    await page.goto(path);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
  }
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Sports" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sports" })).toBeVisible();
});

test("S16 keyboard: the first Tab offers Skip to content", async ({ page }) => {
  await page.goto("/news");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("S17 every address in the sitemap opens, and the feed has stories", async ({ request }) => {
  const paths = await sitemapPaths(request);
  expect(paths.length).toBeGreaterThan(10);
  for (const path of paths) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    // A streamed page answers 200 before it knows the story is missing, so check the content too.
    expect((await res.text()).includes("NEXT_HTTP_ERROR_FALLBACK"), `${path} shows "Page not found"`).toBe(false);
  }
  expect(await (await request.get("/rss.xml")).text()).toContain("<item>");
});

test("S18 a mistyped address shows the not-found page", async ({ page }) => {
  expect((await page.goto("/no-such-page"))!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("S19 the view counter rejects bad requests", async ({ request }) => {
  const post = (data: unknown, headers = {}) => request.post("/api/track-view", { data, headers });
  expect((await post({ contentId: "abc" })).status()).toBe(400);
  expect((await post({ contentId: -1 })).status()).toBe(400);
  expect((await post({ contentId: 1 }, { "sec-fetch-site": "cross-site" })).status()).toBe(403);
});

for (const path of ["/search", "/news"]) {
  test(`S20 ${path} survives a repeated q in the address`, async ({ page }) => {
    await page.goto(`${path}?q=neu&q=test`);
    await expect(page.locator("main").getByRole("searchbox")).toHaveValue("neu");
  });
}

test("S21 missing stories, writers and tags answer 404", async ({ request }) => {
  for (const path of ["/article/no-such-story", "/author/999999-nobody", "/tag/no-such-tag"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("S22 a page number past the end says so and leads back", async ({ page }) => {
  await page.goto("/news?page=99");
  await expect(page.getByText("There is no page 99.")).toBeVisible();
  await expect(page.getByText("No news stories yet.")).toHaveCount(0);
  await page.getByRole("link", { name: "Go to the first page" }).click();
  await expect(page.locator("main article").first()).toBeVisible();
});

test("S23 a failed quick search says it failed, not that nothing matches", async ({ page }) => {
  await page.route("**/api/search*", (route) => route.fulfill({ status: 500, json: { error: "Search failed" } }));
  await page.goto("/about");
  await page.getByRole("button", { name: "Search stories" }).click();
  await page.getByPlaceholder("Search stories…").fill("neu");
  await expect(page.getByText("Search isn't working right now.")).toBeVisible();
  await expect(page.getByText(/No stories match/)).toHaveCount(0);
});

test("S24 the About page has its own title and one main heading", async ({ page }) => {
  await page.goto("/about");
  await expect(page).toHaveTitle(/About/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("S25 a story whose address has a special character (’, ñ) opens", async ({ page, request }) => {
  const paths = (await sitemapPaths(request)).filter((p) => p.includes("%"));
  test.skip(paths.length === 0, "no published story has such an address");
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator(".article-body").first()).not.toBeEmpty();
  }
});
