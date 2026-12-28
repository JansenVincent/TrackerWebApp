/**
 * Decode common HTML entities in a string.
 * @param {string} value
 * @returns {string}
 */
export function decodeEntities(value) {
  if (!value) return ''
  const textarea = document.createElement('textarea')
  textarea.innerHTML = value
  return textarea.value
}

/**
 * Strip HTML tags and collapse whitespace.
 * @param {string} value
 * @returns {string}
 */
export function stripHtml(value) {
  if (!value) return ''
  const withoutTags = value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
  return decodeEntities(withoutTags).replace(/\s+/g, ' ').trim()
}

/**
 * Truncate text to a maximum length with an ellipsis.
 * @param {string} value
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(value, maxLength) {
  if (!value) return ''
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength).trim()}…`
}

/**
 * Build a stable identifier from source URL or title.
 * @param {string} url
 * @param {string} title
 * @param {string} source
 * @returns {string}
 */
export function createNewsId(url, title, source) {
  const raw = `${url || ''}::${title || ''}::${source || ''}`.toLowerCase()
  let hash = 0
  for (let index = 0; index < raw.length; index += 1) {
    hash = (hash << 5) - hash + raw.charCodeAt(index)
    hash |= 0
  }
  return `news_${Math.abs(hash)}`
}

/**
 * Normalize a title for duplicate detection.
 * @param {string} title
 * @returns {string}
 */
export function normalizeTitle(title) {
  return stripHtml(title)
    .toLowerCase()
    .replace(/\s+-\s+[^-]+$/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
