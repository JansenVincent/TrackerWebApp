import { inferCategory, isMobileAppleNews } from '../lib/category'
import { shiftDateKey, timestampToDateKey } from '../lib/dates'
import { createNewsId, normalizeTitle, stripHtml, truncate } from '../lib/text'

const CACHE_TTL_MS = 3 * 60 * 1000
const CACHE_VERSION = 'v2'
const FETCH_TIMEOUT_MS = 14000

/**
 * Direct RSS/Atom sources covering Apple and iOS technology.
 * @type {{ id: string, name: string, path: string, feedUrl: string }[]}
 */
export const NEWS_SOURCES = [
  { id: '9to5mac', name: '9to5Mac', path: '/feeds/9to5mac', feedUrl: 'https://9to5mac.com/feed/' },
  { id: 'macrumors', name: 'MacRumors', path: '/feeds/macrumors', feedUrl: 'https://feeds.macrumors.com/MacRumors-Front' },
  { id: 'appleinsider', name: 'AppleInsider', path: '/feeds/appleinsider', feedUrl: 'https://appleinsider.com/rss/news/' },
  { id: 'idb', name: 'iDownloadBlog', path: '/feeds/idb', feedUrl: 'https://www.idownloadblog.com/feed/' },
  { id: 'apple-newsroom', name: 'Apple Newsroom', path: '/feeds/apple-newsroom', feedUrl: 'https://www.apple.com/newsroom/rss-feed.rss' },
  { id: 'apple-developer', name: 'Apple Developer', path: '/feeds/apple-developer', feedUrl: 'https://developer.apple.com/news/rss/news.rss' },
]

/**
 * Fetch text from a URL with timeout protection.
 * @param {string} url
 * @returns {Promise<string>}
 */
async function fetchText(url) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`Gagal memuat ${url} (${response.status})`)
    }
    return await response.text()
  } finally {
    window.clearTimeout(timer)
  }
}

/**
 * Fetch JSON from a URL with timeout protection.
 * @param {string} url
 * @returns {Promise<any>}
 */
async function fetchJson(url) {
  const text = await fetchText(url)
  return JSON.parse(text)
}

/**
 * Read the first matching child text from an XML node, including namespaced tags.
 * @param {Element} node
 * @param {string[]} names
 * @returns {string}
 */
function readChildText(node, names) {
  for (const name of names) {
    const direct = node.getElementsByTagName(name)[0]
    if (direct?.textContent) return direct.textContent.trim()
  }
  return ''
}

/**
 * Read a link URL from RSS or Atom nodes.
 * @param {Element} node
 * @returns {string}
 */
function readLink(node) {
  const atomLinks = [...node.getElementsByTagName('link')]
  for (const link of atomLinks) {
    const href = link.getAttribute('href')
    if (href) return href
    if (link.textContent?.trim()) return link.textContent.trim()
  }
  return readChildText(node, ['guid'])
}

/**
 * Extract an image URL from common RSS media fields.
 * @param {Element} node
 * @returns {string}
 */
function readImage(node) {
  const media = node.getElementsByTagName('media:content')[0] || node.getElementsByTagName('media:thumbnail')[0]
  if (media?.getAttribute('url')) return media.getAttribute('url')

  const enclosure = node.getElementsByTagName('enclosure')[0]
  if (enclosure?.getAttribute('url') && /image/i.test(enclosure.getAttribute('type') || 'image')) {
    return enclosure.getAttribute('url')
  }

  const html = readChildText(node, ['content:encoded', 'content', 'description', 'summary'])
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return match?.[1] || ''
}

/**
 * Convert a parsed feed item into the app news model.
 * @param {object} raw
 * @returns {object | null}
 */
function toNewsItem(raw) {
  const source = raw.source || 'Sumber tidak diketahui'
  let title = stripHtml(raw.title)
  if (source && title.endsWith(` - ${source}`)) {
    title = title.slice(0, -(source.length + 3)).trim()
  }
  if (!title) return null

  const content = stripHtml(raw.content || raw.summary || '')
  const summary = truncate(content || title, 220)
  const publishedAt = raw.publishedAt ? new Date(raw.publishedAt).toISOString() : new Date().toISOString()
  const url = raw.url || ''

  return {
    id: createNewsId(url, title, source),
    title,
    summary,
    content: content || summary,
    url,
    source,
    image: raw.image || '',
    publishedAt,
    dateKey: timestampToDateKey(publishedAt),
    category: inferCategory(title, summary),
  }
}

/**
 * Parse RSS or Atom XML into news items.
 * @param {string} xmlText
 * @param {string} fallbackSource
 * @returns {object[]}
 */
export function parseFeed(xmlText, fallbackSource) {
  const documentXml = new DOMParser().parseFromString(xmlText, 'text/xml')
  if (documentXml.querySelector('parsererror')) {
    throw new Error(`Feed ${fallbackSource} tidak valid`)
  }

  const rssItems = [...documentXml.querySelectorAll('item')]
  if (rssItems.length > 0) {
    return rssItems
      .map((item) => {
        const sourceNode = item.getElementsByTagName('source')[0]
        return toNewsItem({
          title: readChildText(item, ['title']),
          summary: readChildText(item, ['description', 'summary']),
          content: readChildText(item, ['content:encoded', 'content', 'description']),
          url: readLink(item),
          source: sourceNode?.textContent?.trim() || fallbackSource,
          publishedAt: readChildText(item, ['pubDate', 'dc:date', 'updated', 'published']),
          image: readImage(item),
        })
      })
      .filter(Boolean)
  }

  return [...documentXml.querySelectorAll('entry')]
    .map((entry) =>
      toNewsItem({
        title: readChildText(entry, ['title']),
        summary: readChildText(entry, ['summary', 'content']),
        content: readChildText(entry, ['content', 'summary']),
        url: readLink(entry),
        source: fallbackSource,
        publishedAt: readChildText(entry, ['updated', 'published']),
        image: readImage(entry),
      }),
    )
    .filter(Boolean)
}

/**
 * Build a Google News RSS path for a local calendar date.
 * @param {string} dateKey
 * @returns {string}
 */
function googleNewsPath(dateKey) {
  const start = shiftDateKey(dateKey, -1)
  const end = shiftDateKey(dateKey, 2)
  const query = `(iOS OR iPadOS OR iPhone OR iPad OR SwiftUI OR Xcode OR TestFlight OR "App Store" OR "Apple Developer" OR watchOS) after:${start} before:${end}`
  const params = new URLSearchParams({
    q: query,
    hl: 'en-US',
    gl: 'US',
    ceid: 'US:en',
  })
  return `/feeds/gnews?${params.toString()}`
}

/**
 * Keep Hacker News stories that are relevant to Apple mobile development.
 * @param {object} hit
 * @returns {boolean}
 */
function isAppleMobileHit(hit) {
  const text = `${hit.title || ''} ${hit.url || ''} ${hit.story_text || ''}`.toLowerCase()
  return /(ios|ipados|swiftui|swift |xcode|iphone|ipad|apple|testflight|app store|watchos|visionos)/.test(text)
}

/**
 * Convert rss2json payload items into the app news model.
 * @param {object} payload
 * @param {string} fallbackSource
 * @returns {object[]}
 */
function parseRss2Json(payload, fallbackSource) {
  if (payload?.status !== 'ok' || !Array.isArray(payload.items)) {
    throw new Error(`rss2json gagal untuk ${fallbackSource}`)
  }

  return payload.items
    .map((item) =>
      toNewsItem({
        title: item.title,
        summary: item.description,
        content: item.content || item.description,
        url: item.link,
        source: item.author || fallbackSource,
        publishedAt: item.pubDate,
        image: item.thumbnail || item.enclosure?.link || '',
      }),
    )
    .filter(Boolean)
}

/**
 * Load a feed through the Vite proxy, then fall back to rss2json if needed.
 * @param {{ name: string, path: string, feedUrl: string }} source
 * @returns {Promise<object[]>}
 */
async function fetchSourceItems(source) {
  try {
    const xml = await fetchText(source.path)
    return parseFeed(xml, source.name)
  } catch {
    const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.feedUrl)}`
    const payload = await fetchJson(endpoint)
    return parseRss2Json(payload, source.name)
  }
}

/**
 * Fetch Hacker News stories for a local calendar date.
 * @param {string} dateKey
 * @returns {Promise<object[]>}
 */
async function fetchHackerNews(dateKey) {
  const start = Math.floor(new Date(`${dateKey}T00:00:00`).getTime() / 1000)
  const end = start + 24 * 60 * 60
  const params = new URLSearchParams({
    query: 'iOS OR SwiftUI OR Xcode OR iPhone OR Apple',
    tags: 'story',
    numericFilters: `created_at_i>=${start},created_at_i<${end}`,
    hitsPerPage: '40',
  })

  const payload = await fetchJson(`https://hn.algolia.com/api/v1/search_by_date?${params.toString()}`)
  return (payload.hits || [])
    .filter(isAppleMobileHit)
    .map((hit) =>
      toNewsItem({
        title: hit.title,
        summary: hit.story_text || hit.title,
        content: hit.story_text || hit.title,
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        source: 'Hacker News',
        publishedAt: hit.created_at,
      }),
    )
    .filter(Boolean)
}

/**
 * Remove duplicate stories using URL and normalized title.
 * @param {object[]} items
 * @returns {object[]}
 */
function dedupeNews(items) {
  const seen = new Set()
  const unique = []

  for (const item of items) {
    const keys = [item.url, normalizeTitle(item.title)].filter(Boolean)
    if (keys.some((key) => seen.has(key))) continue
    keys.forEach((key) => seen.add(key))
    unique.push(item)
  }

  return unique
}

/**
 * Read cached news for a date if it is still fresh.
 * @param {string} dateKey
 * @returns {{ items: object[], fetchedAt: number, sources: object } | null}
 */
function readCache(dateKey) {
  try {
    const raw = sessionStorage.getItem(`trackeronline.news.${CACHE_VERSION}.${dateKey}`)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Persist news results for a date in session storage.
 * @param {string} dateKey
 * @param {object} payload
 */
function writeCache(dateKey, payload) {
  try {
    sessionStorage.setItem(`trackeronline.news.${CACHE_VERSION}.${dateKey}`, JSON.stringify(payload))
  } catch {
    // Ignore quota errors; live fetching still works.
  }
}

/**
 * Fetch, merge, and filter Apple/iOS news for one calendar date.
 * @param {string} dateKey
 * @param {{ force?: boolean }} [options]
 * @returns {Promise<{ items: object[], fetchedAt: number, sources: { ok: string[], failed: string[] } }>}
 */
export async function fetchNewsForDate(dateKey, options = {}) {
  if (!options.force) {
    const cached = readCache(dateKey)
    if (cached) return cached
  }

  const googleFeedUrl = `https://news.google.com/rss/search?${googleNewsPath(dateKey).split('?')[1]}`

  const sourceResults = await Promise.allSettled([
    ...NEWS_SOURCES.map(async (source) => {
      const items = await fetchSourceItems(source)
      return { source: source.name, items }
    }),
    (async () => {
      const items = await fetchSourceItems({
        name: 'Google News',
        path: googleNewsPath(dateKey),
        feedUrl: googleFeedUrl,
      })
      return { source: 'Google News', items }
    })(),
    (async () => {
      const items = await fetchHackerNews(dateKey)
      return { source: 'Hacker News', items }
    })(),
  ])

  const ok = []
  const failed = []
  const collected = []

  sourceResults.forEach((result, index) => {
    const label =
      index < NEWS_SOURCES.length
        ? NEWS_SOURCES[index].name
        : index === NEWS_SOURCES.length
          ? 'Google News'
          : 'Hacker News'

    if (result.status === 'fulfilled') {
      ok.push(label)
      collected.push(...result.value.items)
    } else {
      failed.push(label)
    }
  })

  const dedicatedSources = new Set(NEWS_SOURCES.map((source) => source.name))
  const items = dedupeNews(collected)
    .filter((item) => item.dateKey === dateKey)
    .filter((item) => dedicatedSources.has(item.source) || isMobileAppleNews(item.title, item.summary))
    .sort((left, right) => new Date(right.publishedAt) - new Date(left.publishedAt))

  const payload = {
    items,
    fetchedAt: Date.now(),
    sources: { ok, failed },
  }

  writeCache(dateKey, payload)
  return payload
}
