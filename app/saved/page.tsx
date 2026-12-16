import type { Metadata } from "next"
import { SavedList } from "@/components/article/SavedList"

export const metadata: Metadata = {
  title: "Saved",
  // A per-reader list kept in their browser: nothing here for search engines.
  robots: { index: false },
}

export default function SavedPage() {
  return (
    <div className="container py-12">
      <h1 className="mb-8 font-display text-4xl font-bold">Saved</h1>
      <SavedList />
    </div>
  )
}
