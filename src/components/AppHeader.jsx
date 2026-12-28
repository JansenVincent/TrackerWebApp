import { NavLink } from 'react-router-dom'

/**
 * Top navigation for the news desk and bookmarks.
 * @param {{ bookmarkCount: number }} props
 */
export default function AppHeader({ bookmarkCount }) {
  /**
   * Build class names for a navigation link.
   * @param {{ isActive: boolean }} state
   * @returns {string}
   */
  const linkClass = ({ isActive }) =>
    [
      'rounded-full px-3 py-2 text-sm font-medium transition sm:px-4',
      isActive ? 'bg-ink text-card' : 'text-ink/80 hover:bg-white/70',
    ].join(' ')

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img
            src="/logo.png"
            alt=""
            className="h-10 w-10 shrink-0 rounded-2xl border border-line bg-white object-contain shadow-sm sm:h-12 sm:w-12"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-none tracking-tight sm:text-xl">TechNews</p>
            <p className="mt-1 hidden text-xs uppercase tracking-[0.18em] text-muted sm:block">
              Informasi teknologi Apple
            </p>
          </div>
        </div>

        <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
          <NavLink to="/" end className={linkClass}>
            Berita
          </NavLink>
          <NavLink to="/bookmarks" className={linkClass}>
            Bookmark
            <span className="ml-1.5 rounded-full bg-bookmark/15 px-1.5 py-0.5 text-xs text-bookmark sm:ml-2 sm:px-2">
              {bookmarkCount}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
