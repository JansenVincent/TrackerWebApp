/**
 * Format a Date as a local YYYY-MM-DD key.
 * @param {Date} date
 * @returns {string}
 */
export function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parse a YYYY-MM-DD key into a local Date at midnight.
 * @param {string} dateKey
 * @returns {Date}
 */
export function fromDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/**
 * Return today's local date key.
 * @returns {string}
 */
export function todayKey() {
  return toDateKey(new Date())
}

/**
 * Shift a date key by a number of days.
 * @param {string} dateKey
 * @param {number} days
 * @returns {string}
 */
export function shiftDateKey(dateKey, days) {
  const date = fromDateKey(dateKey)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

/**
 * Earliest selectable date: 365 days before today.
 * @returns {string}
 */
export function minSelectableDateKey() {
  const date = new Date()
  date.setDate(date.getDate() - 365)
  return toDateKey(date)
}

/**
 * Check whether a date key is inside the last 365 days, including today.
 * @param {string} dateKey
 * @returns {boolean}
 */
export function isDateSelectable(dateKey) {
  return dateKey >= minSelectableDateKey() && dateKey <= todayKey()
}

/**
 * Convert a news timestamp into a local date key.
 * @param {string | number | Date} value
 * @returns {string}
 */
export function timestampToDateKey(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return toDateKey(date)
}

/**
 * Format a timestamp for table display.
 * @param {string} isoString
 * @returns {string}
 */
export function formatTime(isoString) {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/**
 * Format a timestamp as a full Indonesian datetime.
 * @param {string} isoString
 * @returns {string}
 */
export function formatDateTime(isoString) {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Waktu tidak diketahui'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/**
 * Format a date key as a long Indonesian date.
 * @param {string} dateKey
 * @returns {string}
 */
export function formatLongDate(dateKey) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(fromDateKey(dateKey))
}

/**
 * Indonesian month names, January first.
 * @type {string[]}
 */
export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

/**
 * Short Indonesian weekday labels, Monday first.
 * @type {string[]}
 */
export const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
