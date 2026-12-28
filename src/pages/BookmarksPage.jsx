import { useState } from 'react'
import NewsDetail from '../components/NewsDetail'
import NewsTable from '../components/NewsTable'

/**
 * Bookmark menu listing news saved by the user.
 * @param {{
 *   bookmarks: object[],
 *   isBookmarked: (id: string) => boolean,
 *   onToggleBookmark: (item: object) => void,
 * }} props
 */
export default function BookmarksPage({ bookmarks, isBookmarked, onToggleBookmark }) {
  const [selectedNews, setSelectedNews] = useState(null)

  return (
    <main className="mx-auto max-w-7xl space-y-4 px-3 py-4 sm:px-4 sm:py-6">
      <section className="rounded-3xl border border-line bg-card p-4 sm:p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Koleksi pribadi</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl">Bookmark</h1>
        <p className="mt-2 text-sm text-muted">
          {bookmarks.length} berita penting tersimpan di perangkat ini. Klik berita untuk membaca detail.
        </p>
      </section>

      <NewsTable
        items={bookmarks}
        loading={false}
        selectedId={selectedNews?.id || null}
        isBookmarked={isBookmarked}
        onSelect={setSelectedNews}
        onToggleBookmark={onToggleBookmark}
      />

      <NewsDetail
        item={selectedNews}
        bookmarked={selectedNews ? isBookmarked(selectedNews.id) : false}
        onClose={() => setSelectedNews(null)}
        onToggleBookmark={onToggleBookmark}
      />
    </main>
  )
}
