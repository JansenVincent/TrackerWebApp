import { useCallback, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'trackeronline.bookmarks'

/**
 * Read bookmarked news items from localStorage.
 * @returns {object[]}
 */
function readBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Persist bookmarked news items to localStorage.
 * @param {object[]} items
 */
function writeBookmarks(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

/**
 * Manage saved news bookmarks in localStorage.
 * @returns {{
 *   bookmarks: object[],
 *   bookmarkIds: Set<string>,
 *   isBookmarked: (id: string) => boolean,
 *   toggleBookmark: (item: object) => void,
 *   removeBookmark: (id: string) => void,
 * }}
 */
export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(() => readBookmarks())

  useEffect(() => {
    writeBookmarks(bookmarks)
  }, [bookmarks])

  const bookmarkIds = useMemo(() => new Set(bookmarks.map((item) => item.id)), [bookmarks])

  /**
   * Check whether a news item is already bookmarked.
   * @param {string} id
   * @returns {boolean}
   */
  const isBookmarked = useCallback((id) => bookmarkIds.has(id), [bookmarkIds])

  /**
   * Add or remove a news item from bookmarks.
   * @param {object} item
   */
  const toggleBookmark = useCallback((item) => {
    setBookmarks((current) => {
      const exists = current.some((entry) => entry.id === item.id)
      if (exists) return current.filter((entry) => entry.id !== item.id)
      return [{ ...item, bookmarkedAt: new Date().toISOString() }, ...current]
    })
  }, [])

  /**
   * Remove a bookmark by news id.
   * @param {string} id
   */
  const removeBookmark = useCallback((id) => {
    setBookmarks((current) => current.filter((entry) => entry.id !== id))
  }, [])

  return { bookmarks, bookmarkIds, isBookmarked, toggleBookmark, removeBookmark }
}
