import { Route, Routes } from 'react-router-dom'
import AppHeader from './components/AppHeader'
import { useBookmarks } from './hooks/useBookmarks'
import BookmarksPage from './pages/BookmarksPage'
import HomePage from './pages/HomePage'

/**
 * Root application shell with news and bookmark routes.
 */
export default function App() {
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks()

  return (
    <div className="min-h-screen">
      <AppHeader bookmarkCount={bookmarks.length} />
      <Routes>
        <Route
          path="/"
          element={<HomePage isBookmarked={isBookmarked} onToggleBookmark={toggleBookmark} />}
        />
        <Route
          path="/bookmarks"
          element={
            <BookmarksPage
              bookmarks={bookmarks}
              isBookmarked={isBookmarked}
              onToggleBookmark={toggleBookmark}
            />
          }
        />
      </Routes>
    </div>
  )
}
