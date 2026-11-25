import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// React Router keeps the scroll position when the page changes, so a new page could open half-way down.
// This scrolls to the top whenever the path changes (/search → /dorms/123).
// Only the path, not ?filters: changing a filter or a page number should not jump the page.
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null // it draws nothing
}

export default ScrollToTop
