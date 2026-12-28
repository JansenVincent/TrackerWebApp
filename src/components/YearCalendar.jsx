import { useMemo, useState } from 'react'
import {
  MONTH_NAMES,
  WEEKDAY_LABELS,
  formatLongDate,
  fromDateKey,
  isDateSelectable,
  minSelectableDateKey,
  toDateKey,
  todayKey,
} from '../lib/dates'

/**
 * Build the day cells for a month, including leading empty slots.
 * @param {number} year
 * @param {number} monthIndex
 * @returns {(string | null)[]}
 */
function buildMonthCells(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1)
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const mondayBasedOffset = (firstDay.getDay() + 6) % 7
  const cells = Array.from({ length: mondayBasedOffset }, () => null)

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toDateKey(new Date(year, monthIndex, day)))
  }

  return cells
}

/**
 * List month options covering the last 365 days.
 * @returns {{ year: number, monthIndex: number, label: string }[]}
 */
function buildMonthOptions() {
  const options = []
  const cursor = fromDateKey(minSelectableDateKey())
  cursor.setDate(1)
  const end = fromDateKey(todayKey())

  while (cursor <= end) {
    options.push({
      year: cursor.getFullYear(),
      monthIndex: cursor.getMonth(),
      label: `${MONTH_NAMES[cursor.getMonth()].slice(0, 3)} ${cursor.getFullYear()}`,
    })
    cursor.setMonth(cursor.getMonth() + 1)
  }

  return options
}

/**
 * One-year calendar for choosing which day's news to display.
 * @param {{ selectedDate: string, onSelectDate: (dateKey: string) => void }} props
 */
export default function YearCalendar({ selectedDate, onSelectDate }) {
  const selected = fromDateKey(selectedDate)
  const [view, setView] = useState({
    anchor: selectedDate,
    year: selected.getFullYear(),
    monthIndex: selected.getMonth(),
  })
  const visibleYear = view.anchor === selectedDate ? view.year : selected.getFullYear()
  const visibleMonth = view.anchor === selectedDate ? view.monthIndex : selected.getMonth()
  const monthOptions = useMemo(() => buildMonthOptions(), [])
  const cells = useMemo(() => buildMonthCells(visibleYear, visibleMonth), [visibleYear, visibleMonth])
  const today = todayKey()

  /**
   * Move the visible month backward or forward within the allowed year range.
   * @param {number} step
   */
  const shiftMonth = (step) => {
    const next = new Date(visibleYear, visibleMonth + step, 1)
    const nextKey = toDateKey(next)
    const minMonth = minSelectableDateKey().slice(0, 7)
    const maxMonth = today.slice(0, 7)
    const nextMonth = nextKey.slice(0, 7)
    if (nextMonth < minMonth || nextMonth > maxMonth) return
    setView({
      anchor: selectedDate,
      year: next.getFullYear(),
      monthIndex: next.getMonth(),
    })
  }

  /**
   * Jump the calendar to a month chip from the last 12 months.
   * @param {number} year
   * @param {number} monthIndex
   */
  const jumpToMonth = (year, monthIndex) => {
    setView({
      anchor: selectedDate,
      year,
      monthIndex,
    })
  }

  return (
    <section className="min-w-0 rounded-3xl border border-line bg-card p-4 shadow-[0_20px_50px_-32px_rgba(18,20,23,0.45)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Kalender 1 tahun</p>
          <h2 className="mt-1 font-display text-2xl">Pilih tanggal</h2>
        </div>
        <button
          type="button"
          onClick={() => onSelectDate(today)}
          className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:bg-paper"
        >
          Hari ini
        </button>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
        {monthOptions.map((option) => {
          const active = option.year === visibleYear && option.monthIndex === visibleMonth
          return (
            <button
              key={`${option.year}-${option.monthIndex}`}
              type="button"
              onClick={() => jumpToMonth(option.year, option.monthIndex)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                active ? 'bg-ink text-card' : 'bg-paper text-muted hover:text-ink'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          className="rounded-full border border-line px-3 py-1 text-sm hover:bg-paper"
        >
          ‹
        </button>
        <p className="font-medium">
          {MONTH_NAMES[visibleMonth]} {visibleYear}
        </p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          className="rounded-full border border-line px-3 py-1 text-sm hover:bg-paper"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-wide text-muted">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="py-1">
            {label}
          </span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((dateKey, index) => {
          if (!dateKey) return <span key={`empty-${index}`} />
          const selectable = isDateSelectable(dateKey)
          const isSelected = dateKey === selectedDate
          const isToday = dateKey === today

          return (
            <button
              key={dateKey}
              type="button"
              disabled={!selectable}
              onClick={() => onSelectDate(dateKey)}
              className={`h-10 rounded-xl text-sm transition sm:h-9 ${
                isSelected
                  ? 'bg-accent text-white'
                  : isToday
                    ? 'bg-mint/15 text-mint'
                    : selectable
                      ? 'hover:bg-paper'
                      : 'cursor-not-allowed text-line'
              }`}
            >
              {Number(dateKey.slice(-2))}
            </button>
          )
        })}
      </div>

      <p className="mt-4 text-sm text-muted">{formatLongDate(selectedDate)}</p>
    </section>
  )
}
