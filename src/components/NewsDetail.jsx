import { useEffect } from 'react'
import { categoryLabel } from '../lib/category'
import { formatDateTime } from '../lib/dates'

/**
 * Detail drawer showing the full explanation and original source link.
 * @param {{
 *   item: object | null,
 *   bookmarked: boolean,
 *   onClose: () => void,
 *   onToggleBookmark: (item: object) => void,
 * }} props
 */
export default function NewsDetail({ item, bookmarked, onClose, onToggleBookmark }) {
  useEffect(() => {
    if (!item) return undefined

    /**
     * Close the detail drawer when Escape is pressed.
     * @param {KeyboardEvent} event
     */
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [item, onClose])

  if (!item) return null

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/30 backdrop-blur-[2px]" onClick={onClose}>
      <article
        className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-card pt-[env(safe-area-inset-top)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {item.image ? (
          <img src={item.image} alt="" className="h-40 w-full object-cover sm:h-52" />
        ) : (
          <div className="h-20 bg-gradient-to-r from-accent/20 via-mint/15 to-bookmark/20 sm:h-28" />
        )}

        <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:gap-4 sm:px-6 sm:pt-5">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">{item.source}</p>
            <h2 className="mt-2 font-display text-2xl leading-tight sm:text-3xl">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm hover:bg-paper"
          >
            Tutup
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 px-4 text-xs sm:px-6">
          <span className="rounded-full bg-paper px-3 py-1">{formatDateTime(item.publishedAt)}</span>
          <span className="rounded-full bg-paper px-3 py-1">{categoryLabel(item.category)}</span>
        </div>

        <div className="mt-6 space-y-4 px-4 pb-8 text-[15px] leading-7 text-ink/90 sm:px-6">
          <p>{item.content || item.summary}</p>
          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full bg-ink px-4 py-2 text-sm font-medium text-card hover:bg-accent"
            >
              Buka sumber berita
            </a>
          ) : (
            <p className="text-sm text-muted">Tautan sumber tidak tersedia untuk berita ini.</p>
          )}
        </div>

        <div className="mt-auto border-t border-line px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
          <button
            type="button"
            onClick={() => onToggleBookmark(item)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              bookmarked ? 'bg-bookmark text-white' : 'border border-line hover:bg-paper'
            }`}
          >
            {bookmarked ? 'Hapus dari bookmark' : 'Simpan ke bookmark'}
          </button>
        </div>
      </article>
    </div>
  )
}
