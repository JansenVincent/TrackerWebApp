/**
 * Category catalog used by filters and table badges.
 * @type {{ id: string, label: string }[]}
 */
export const CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'ios', label: 'iOS' },
  { id: 'swift', label: 'Swift' },
  { id: 'developer', label: 'Developer' },
  { id: 'appstore', label: 'App Store' },
  { id: 'device', label: 'Perangkat' },
  { id: 'security', label: 'Keamanan' },
]

/**
 * Infer a news category from title and summary text.
 * @param {string} title
 * @param {string} summary
 * @returns {string}
 */
export function inferCategory(title, summary) {
  const text = `${title} ${summary}`.toLowerCase()

  if (/(cve|vulnerab|security|patch|exploit|malware|privacy|keamanan|celah|zero-day|zero day)/.test(text)) {
    return 'security'
  }
  if (/(swiftui|\bswift\b|xcode|testflight|developer|wwdc|sdk|\bapi\b)/.test(text)) {
    return text.includes('swift') ? 'swift' : 'developer'
  }
  if (/(app store|appstore|testflight|subscription)/.test(text)) {
    return 'appstore'
  }
  if (/(ios|ipados|watchos|visionos)/.test(text)) {
    return 'ios'
  }
  if (/(iphone|ipad|watch|vision pro|airpods|macbook|chip|oled|hardware)/.test(text)) {
    return 'device'
  }
  return 'ios'
}

/**
 * Check whether a story is about Apple mobile platforms or iOS development.
 * @param {string} title
 * @param {string} summary
 * @returns {boolean}
 */
export function isMobileAppleNews(title, summary) {
  const text = `${title} ${summary}`.toLowerCase()
  return /(ios|ipados|iphone|ipad|swiftui|\bswift\b|xcode|testflight|app store|apple developer|watchos|visionos|wwdc|uikit|tvos)/.test(
    text,
  )
}

/**
 * Return the Indonesian label for a category id.
 * @param {string} categoryId
 * @returns {string}
 */
export function categoryLabel(categoryId) {
  return CATEGORIES.find((item) => item.id === categoryId)?.label || 'iOS'
}
