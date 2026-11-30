import { Languages } from 'lucide-react'
import { IS_ARABIC, setLanguage } from '../../utils/i18n'

// "العربية" in English mode, "English" in Arabic mode: each language is written in its own script,
// so a reader of the other language still recognises it. Switching reloads the page in that language.
function LanguageSwitch({ className = '' }) {
  return (
    <button
      type="button"
      onClick={() => setLanguage(IS_ARABIC ? 'en' : 'ar')}
      lang={IS_ARABIC ? 'en' : 'ar'}
      aria-label={IS_ARABIC ? 'Switch to English' : 'التبديل إلى العربية'}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 hover:text-black ${className}`}
    >
      <Languages size={16} aria-hidden="true" />
      {IS_ARABIC ? 'English' : 'العربية'}
    </button>
  )
}

export default LanguageSwitch
