import { Search, Calculator, MessageCircle } from 'lucide-react'
import { t } from '../../utils/i18n'

// The 3 steps shown on the page. Adding a step here adds a card automatically.
const steps = [
  {
    Icon: Search,
    title: t('Search near your campus'),
    text: t('Filter dorms by university, budget and room type.'),
  },
  {
    Icon: Calculator,
    title: t('Compare true costs'),
    text: t('See rent plus generator, electricity, internet and transport before you decide.'),
  },
  {
    Icon: MessageCircle,
    title: t('Contact the owner'),
    text: t('Message verified owners and read reviews from other students.'),
  },
]

function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('How it works')}</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('A calmer way to find your home')}</h2>
      </div>

      <ol className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-xl border border-neutral-200 bg-neutral-50 p-6">
            <div className="flex items-center justify-between">
              <span className={[
                'flex',              // Flexbox layout
                'h-12',              // Height: 3rem
                'w-12',              // Width: 3rem
                'items-center',      // Center the children vertically
                'justify-center',    // Center the children horizontally
                'rounded-lg',        // Rounded corners
                'bg-white',          // White background
                'text-neutral-700',  // Dark gray text
                'ring-1',            // 1px ring around it
                'ring-neutral-200',  // Very light gray ring
              ].join(' ')}>
                <step.Icon size={22} aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-neutral-400">0{index + 1}</span>
            </div>
            <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default HowItWorks
