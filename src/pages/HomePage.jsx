import { useMemo, useState } from 'react'
import NewsDetail from '../components/NewsDetail'
import NewsTable from '../components/NewsTable'
import YearCalendar from '../components/YearCalendar'
import { CATEGORIES } from '../lib/category'
import { formatLongDate, todayKey } from '../lib/dates'
import { useNews } from '../hooks/useNews'

/**
 * Homepage with today's news table, calendar, filters, and detail drawer.
 * @param {{
 *   isBookmarked: (id: string) => boolean,
 *   onToggleBookmark: (item: object) => void,
 * }} props
 */
export default function HomePage({ isBookmarked, onToggleBookmark }) {
  const [selectedDate, setSelectedDate] = useState(todayKey())
  const [selectedNews, setSelectedNews] = useState(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const { items, loading, error, fetchedAt, sources, reload } = useNews(selectedDate)

  const filteredItems = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesCategory = category === 'all' || item.category === category
      const matchesQuery =
        !keyword ||
        `${item.title} ${item.summary} ${item.source}`.toLowerCase().includes(keyword)
      return matchesCategory && matchesQuery
    })
  }, [items, query, category])

  /**
   * Change the active calendar date and close any open detail drawer.
   * @param {string} dateKey
   */
  const handleSelectDate = (dateKey) => {
    setSelectedDate(dateKey)
    setSelectedNews(null)
  }

  const updatedLabel = fetchedAt
    ? new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(
        new Date(fetchedAt),
      )
    : '—'

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-4">
        <YearCalendar selectedDate={selectedDate} onSelectDate={handleSelectDate} />
        <section className="rounded-3xl border border-line bg-card p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Sumber aktif</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            9to5Mac, MacRumors, AppleInsider, iDownloadBlog, Apple Newsroom, Apple Developer, Google News, dan
            Hacker News.
          </p>
          {sources.failed.length > 0 && (
            <p className="mt-3 text-xs text-bookmark">Sebagian sumber gagal: {sources.failed.join(', ')}</p>
          )}
        </section>
      </aside>

      <section className="space-y-4">
        <div className="rounded-3xl border border-line bg-card p-5 shadow-[0_20px_50px_-32px_rgba(18,20,23,0.45)]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted">
                {selectedDate === todayKey() ? 'Berita hari ini' : 'Arsip berita'}
              </p>
              <h1 className="mt-1 font-display text-3xl md:text-4xl">{formatLongDate(selectedDate)}</h1>
              <p className="mt-2 text-sm text-muted">
                {filteredItems.length} berita ditampilkan · pembaruan terakhir {updatedLabel}
                {selectedDate === todayKey() ? ' · refresh otomatis tiap 3 menit' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={reload}
              className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-card hover:bg-accent"
            >
              Muat ulang
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-3 md:flex-row">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari judul, sumber, atau topik…"
              className="w-full rounded-2xl border border-line bg-paper px-4 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`rounded-full px-3 py-1 text-xs ${
                  category === item.id ? 'bg-accent text-white' : 'bg-paper text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-bookmark/30 bg-bookmark/10 px-4 py-3 text-sm text-ink">
            {error}
          </div>
        )}

        <NewsTable
          items={filteredItems}
          loading={loading}
          selectedId={selectedNews?.id || null}
          isBookmarked={isBookmarked}
          onSelect={setSelectedNews}
          onToggleBookmark={onToggleBookmark}
        />
      </section>

      <NewsDetail
        item={selectedNews}
        bookmarked={selectedNews ? isBookmarked(selectedNews.id) : false}
        onClose={() => setSelectedNews(null)}
        onToggleBookmark={onToggleBookmark}
      />
    </main>
  )
}
