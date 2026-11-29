import { SectionList } from "@/components/home/SectionList"
import { getContentsByType } from "@/data/contents"

// Cached and refreshed at most once a minute (ISR); new CMS posts appear within 60 s.
export const revalidate = 60

export const metadata = { title: "Editorial", alternates: { canonical: "/editorial" } }

// shortcut: shows the newest 50 with no paging, because paging via ?page= would make this page dynamic; add /editorial/page/[n] routes when a section passes 50 stories.
export default async function EditorialPage() {
  const { data: articles } = await getContentsByType(3, { limit: 50, withCount: false, defaultAuthor: 'Hudyat Editorial Board' })
  return <SectionList title="Editorial" articles={articles} />
}