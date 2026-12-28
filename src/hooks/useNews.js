import { useCallback, useEffect, useState } from 'react'
import { todayKey } from '../lib/dates'
import { fetchNewsForDate } from '../services/newsService'

const REFRESH_MS = 3 * 60 * 1000

/**
 * Load Apple/iOS news for a selected date and refresh today's feed automatically.
 * @param {string} dateKey
 * @returns {{
 *   items: object[],
 *   loading: boolean,
 *   error: string,
 *   fetchedAt: number | null,
 *   sources: { ok: string[], failed: string[] },
 *   reload: () => Promise<void>,
 * }}
 */
export function useNews(dateKey) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fetchedAt, setFetchedAt] = useState(null)
  const [sources, setSources] = useState({ ok: [], failed: [] })
  const [reloadToken, setReloadToken] = useState(0)
  const [activeDate, setActiveDate] = useState(dateKey)

  if (activeDate !== dateKey) {
    setActiveDate(dateKey)
    setLoading(true)
    setReloadToken(0)
  }

  useEffect(() => {
    let cancelled = false

    /**
     * Apply a successful news payload to local state.
     * @param {{ items: object[], fetchedAt: number, sources: { ok: string[], failed: string[] } }} payload
     */
    const applyPayload = (payload) => {
      if (cancelled) return
      setItems(payload.items)
      setFetchedAt(payload.fetchedAt)
      setSources(payload.sources)
      setError(
        payload.items.length === 0 && payload.sources.ok.length === 0
          ? 'Semua sumber berita gagal dimuat. Periksa koneksi lalu coba lagi.'
          : '',
      )
      setLoading(false)
    }

    /**
     * Apply a fetch failure to local state.
     * @param {unknown} err
     */
    const applyError = (err) => {
      if (cancelled) return
      setItems([])
      setError(err instanceof Error ? err.message : 'Gagal memuat berita.')
      setLoading(false)
    }

    fetchNewsForDate(dateKey, { force: reloadToken > 0 }).then(applyPayload).catch(applyError)

    return () => {
      cancelled = true
    }
  }, [dateKey, reloadToken])

  useEffect(() => {
    if (dateKey !== todayKey()) return undefined
    const timer = window.setInterval(() => {
      setReloadToken((value) => value + 1)
    }, REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [dateKey])

  /**
   * Force a fresh news fetch for the current date.
   * @returns {Promise<void>}
   */
  const reload = useCallback(async () => {
    setLoading(true)
    setReloadToken((value) => value + 1)
  }, [])

  return {
    items,
    loading,
    error,
    fetchedAt,
    sources,
    reload,
  }
}
