import { Link } from 'react-router-dom'
import logo from '../../assets/logo/unistay-logo-black.svg'

// Logo at the top, one white card in the middle, small footer.
// headerAction: optional content on the right of the header (e.g. a "Log in" link)
// isCentered: center the card content (verify email) or keep it left-aligned (forgot password)
function CenteredAuthLayout({ children, headerAction, isCentered = true }) {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
        <Link to="/" className="inline-block rounded-lg">
          <img src={logo} alt="UniStay home" className="h-8 w-auto" />
        </Link>
        {headerAction}
      </header>

      <main className="flex flex-1 justify-center px-4 pb-16 pt-4">
        <div
          className={`flex w-full max-w-lg flex-col gap-6 self-start rounded-xl border border-neutral-200 bg-white px-6 py-10 sm:px-10 ${
            isCentered ? 'items-center text-center' : ''
          }`}
        >
          {children}
        </div>
      </main>

      <footer className="pb-8 text-center text-sm text-neutral-500">© {new Date().getFullYear()} UniStay · Lebanon</footer>
    </div>
  )
}

export default CenteredAuthLayout
