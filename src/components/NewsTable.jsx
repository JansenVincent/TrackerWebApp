import { categoryLabel } from '../lib/category'
import { formatTime } from '../lib/dates'

/**
 * Render a bookmark toggle that does not trigger the row click.
 * @param {{ active: boolean, onToggle: () => void }} props
 */
function BookmarkToggle({ active, onToggle }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
        active ? 'bg-bookmark text-white' : 'border border-line text-muted hover:border-bookmark hover:text-bookmark'
      }`}
      aria-label={active ? 'Hapus bookmark' : 'Simpan bookmark'}
    >
      {active ? 'Tersimpan' : 'Bookmark'}
    </button>
  )
}

/**
 * Compact news card used on small screens.
 * @param {{
 *   item: object,
 *   selected: boolean,
 *   bookmarked: boolean,
 *   onSelect: (item: object) => void,
 *   onToggleBookmark: (item: object) => void,
 * }} props
 */
function NewsCard({ item, selected, bookmarked, onSelect, onToggleBookmark }) {
  return (
    <article
      onClick={() => onSelect(item)}
      className={`cursor-pointer rounded-3xl border border-line p-4 shadow-[0_20px_50px_-32px_rgba(18,20,23,0.45)] transition ${
        selected ? 'bg-accent/10' : 'bg-card'
      }`}
    >
      <div className="flex items-center justify-between gap-3 text-xs text-muted">
        <span>{formatTime(item.publishedAt)}</span>
        <span className="max-w-[60%] truncate rounded-full bg-paper px-2.5 py-1">{item.source}</span>
      </div>
      <p className="mt-2 font-medium leading-snug">{item.title}</p>
      <p className="mt-1 line-clamp-3 text-xs leading-5 text-muted">{item.summary}</p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-muted">{categoryLabel(item.category)}</span>
        <BookmarkToggle active={bookmarked} onToggle={() => onToggleBookmark(item)} />
      </div>
    </article>
  )
}

/**
 * Table view of Apple/iOS news for the selected date.
 * @param {{
 *   items: object[],
 *   loading: boolean,
 *   selectedId: string | null,
 *   isBookmarked: (id: string) => boolean,
 *   onSelect: (item: object) => void,
 *   onToggleBookmark: (item: object) => void,
 * }} props
 */
export default function NewsTable({
  items,
  loading,
  selectedId,
  isBookmarked,
  onSelect,
  onToggleBookmark,
}) {
  if (loading) {
    return (
      <div className="rounded-3xl border border-line bg-card p-6 text-muted sm:p-8">
        Mengambil berita terbaru dari berbagai sumber…
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-card p-6 text-muted sm:p-8">
        Tidak ada berita yang cocok untuk tanggal atau filter ini.
      </div>
    )
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {items.map((item) => (
          <NewsCard
            key={item.id}
            item={item}
            selected={item.id === selectedId}
            bookmarked={isBookmarked(item.id)}
            onSelect={onSelect}
            onToggleBookmark={onToggleBookmark}
          />
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-3xl border border-line bg-card shadow-[0_20px_50px_-32px_rgba(18,20,23,0.45)] md:block">
        <div className="table-scroll overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-paper/80 text-xs uppercase tracking-[0.14em] text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Waktu</th>
                <th className="px-4 py-3 font-medium">Judul</th>
                <th className="px-4 py-3 font-medium">Sumber</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const selected = item.id === selectedId
                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelect(item)}
                    className={`cursor-pointer border-t border-line/80 transition ${
                      selected ? 'bg-accent/10' : 'hover:bg-paper/70'
                    }`}
                  >
                    <td className="whitespace-nowrap px-3 py-3 text-muted md:px-4">{formatTime(item.publishedAt)}</td>
                    <td className="min-w-[220px] px-3 py-3 md:px-4">
                      <p className="font-medium leading-snug">{item.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted">{item.summary}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 md:px-4">
                      <span className="rounded-full bg-paper px-2.5 py-1 text-xs">{item.source}</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted md:px-4">{categoryLabel(item.category)}</td>
                    <td className="px-3 py-3 md:px-4">
                      <BookmarkToggle
                        active={isBookmarked(item.id)}
                        onToggle={() => onToggleBookmark(item)}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
