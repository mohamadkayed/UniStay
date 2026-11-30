import { t } from '../../../utils/i18n'
// An on/off switch. role="switch" + aria-checked tell screen readers it is a switch and whether it is on.
// label names what it switches, e.g. "LIU – Beirut Campus is active".
function ActiveToggle({ isActive, onToggle, isLoading, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isActive}
      aria-label={label}
      onClick={onToggle}
      disabled={isLoading}
      className="inline-flex items-center gap-2 rounded-full text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-50"
    >
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${isActive ? 'bg-black' : 'bg-neutral-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${isActive ? 'start-[22px]' : 'start-0.5'}`} />
      </span>
      <span className={isActive ? '' : 'text-neutral-500'}>{isActive ? t('Active') : t('Inactive')}</span>
    </button>
  )
}

export default ActiveToggle
