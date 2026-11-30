import heroImage from '../../assets/images/hero-living-room.jpg'
import markWhite from '../../assets/logo/unistay-mark-white.svg'
import { t } from '../../utils/i18n'

const benefits = [
  t('See the full monthly cost before you call'),
  t('Compare commute time to your campus'),
  t('Message verified owners in one inbox'),
]

// Dark "Why UniStay" panel shown next to the auth forms on large screens
function AuthSidePanel() {
  return (
    <aside className={[
      'relative',         // Position relative to itself, so children can be placed inside
      'hidden',           // Hide it
      'flex-col',         // Stack the children from top to bottom
      'justify-center',   // Center the children horizontally
      'gap-10',           // Space between the children: 2.5rem
      'overflow-hidden',  // Hide whatever sticks out
      'rounded-2xl',      // Very rounded corners
      'bg-black',         // Black background
      'p-12',             // Space inside, all sides: 3rem
      'text-white',       // White text
      'lg:flex',          // Flexbox layout
    ].join(' ')}>
      <img src={markWhite} alt="" className="absolute -end-24 -top-24 w-96 opacity-[0.07]" />

      <div className="relative">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-400">{t('Why UniStay')}</p>
        <h2 className="mt-3 max-w-md text-4xl font-extrabold tracking-tight">{t('Your next chapter starts here.')}</h2>
      </div>

      <div className="relative max-w-lg rounded-xl bg-white p-3">
        <img src={heroImage} alt={t('Bright furnished student room')} className="h-80 w-full rounded-lg object-cover" />
      </div>

      <ul className="relative space-y-4">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex items-center gap-3 font-semibold">
            <span className="h-2.5 w-2.5 shrink-0 rotate-45 bg-neutral-200" aria-hidden="true" />
            {benefit}
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default AuthSidePanel
