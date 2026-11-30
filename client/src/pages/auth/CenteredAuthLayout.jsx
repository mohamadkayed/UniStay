import { Link } from 'react-router-dom'
import LanguageSwitch from '../../components/common/LanguageSwitch'
import logo from '../../assets/logo/unistay-logo-black.svg'
import { t } from '../../utils/i18n'

// Logo at the top, one white card in the middle, small footer.
// headerAction: optional content on the right of the header (e.g. a "Log in" link)
// isCentered: center the card content (verify email) or keep it left-aligned (forgot password)
function CenteredAuthLayout({ children, headerAction, isCentered = true }) {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className={[
        'mx-auto',          // Center it horizontally
        'flex',             // Flexbox layout
        'w-full',           // Full width
        'max-w-6xl',        // Never wider than 72rem
        'flex-wrap',        // Let children wrap to the next line
        'items-center',     // Center the children vertically
        'justify-between',  // Push the children to the edges
        'gap-4',            // Space between the children: 1rem
        'px-4',             // Space inside, left and right: 1rem
        'py-6',             // Space inside, top and bottom: 1.5rem
        'sm:px-6',          // From 640px wide: space inside, left and right: 1.5rem
      ].join(' ')}>
        <Link to="/" className="inline-block rounded-lg">
          <img src={logo} alt={t('UniStay home')} className="h-8 w-auto" />
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSwitch />
          {headerAction}
        </div>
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

      <footer className="pb-8 text-center text-sm text-neutral-500">{t('© {0} UniStay · Lebanon', [new Date().getFullYear()])}</footer>
    </div>
  )
}

export default CenteredAuthLayout
