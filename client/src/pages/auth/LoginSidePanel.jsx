import { Heart, MessageSquare } from 'lucide-react'
import heroImage from '../../assets/images/room-single-window.jpg'
import markWhite from '../../assets/logo/unistay-mark-white.svg'
import { t } from '../../utils/i18n'

const highlights = [
  { Icon: Heart, title: t('Your saved homes'), text: t('Your wishlist stays on your account') },
  { Icon: MessageSquare, title: t('Owner replies'), text: t('All your inquiries in one inbox') },
]

// Dark panel next to the login form on large screens
function LoginSidePanel() {
  return (
    <aside className={[
      'relative',         // Position relative to itself, so children can be placed inside
      'hidden',           // Hide it
      'flex-col',         // Stack the children from top to bottom
      'justify-center',   // Center the children horizontally
      'gap-9',            // Space between the children: 2.25rem
      'overflow-hidden',  // Hide whatever sticks out
      'rounded-2xl',      // Very rounded corners
      'bg-black',         // Black background
      'p-12',             // Space inside, all sides: 3rem
      'text-white',       // White text
      'lg:flex',          // Flexbox layout
    ].join(' ')}>
      <img src={markWhite} alt="" className="absolute -end-24 -top-24 w-96 opacity-[0.07]" />

      <div className="relative">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-400">{t('Pick up where you left off')}</p>
        <h2 className="mt-3 max-w-md text-4xl font-extrabold tracking-tight">{t('Your saved homes are waiting.')}</h2>
      </div>

      <div className="relative max-w-lg rounded-xl bg-white p-3">
        <img src={heroImage} alt={t('Furnished single student room')} className="h-64 w-full rounded-lg object-cover" />
      </div>

      <ul className="relative max-w-lg space-y-3">
        {highlights.map((item) => (
          <li key={item.title} className="flex items-center gap-4 rounded-lg bg-white px-4 py-3 text-black">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
              <item.Icon size={20} aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-sm font-semibold">{item.title}</strong>
              <span className="block text-sm text-neutral-500">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default LoginSidePanel
