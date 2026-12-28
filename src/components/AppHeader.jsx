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
      'rounded-full px-4 py-2 text-sm font-medium transition',
      isActive ? 'bg-ink text-card' : 'text-ink/80 hover:bg-white/70',
    ].join(' ')

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt=""
            className="h-12 w-12 rounded-2xl border border-line bg-white object-contain shadow-sm"
          />
          <div>
            <p className="font-display text-xl leading-none tracking-tight">TechNews</p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">Informasi teknologi Apple</p>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <NavLink to="/" end className={linkClass}>
            Berita
          </NavLink>
          <NavLink to="/bookmarks" className={linkClass}>
            Bookmark
            <span className="ml-2 rounded-full bg-bookmark/15 px-2 py-0.5 text-xs text-bookmark">
              {bookmarkCount}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
