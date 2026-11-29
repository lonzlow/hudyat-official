import type { MetadataRoute } from "next"
import { getSitemapArticles } from "@/data/contents"
import { getAllTags } from "@/data/tags"
import { SITE_URL } from "@/lib/site"

export const revalidate = 3600

const staticRoutes = [
  "/",
  "/about",
  "/news",
  "/feature",
  "/editorial",
  "/opinion",
  "/literary",
  "/sports",
  "/newsroom",
  "/archive",
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, tags] = await Promise.all([getSitemapArticles(), getAllTags()])

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route}`,
      changeFrequency: route === "/" ? ("daily" as const) : ("weekly" as const),
      priority: route === "/" ? 1 : 0.8,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/article/${a.slug}`,
      ...(a.date ? { lastModified: new Date(a.date) } : {}),
    })),
    ...tags.map((t) => ({ url: `${SITE_URL}/tag/${t.slug}` })),
  ]
}
