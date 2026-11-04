import { Search, Calculator, MessageCircle } from 'lucide-react'

const steps = [
  {
    Icon: Search,
    title: 'Search near your campus',
    text: 'Filter dorms by university, budget and room type.',
  },
  {
    Icon: Calculator,
    title: 'Compare true costs',
    text: 'See rent plus generator, electricity, internet and transport before you decide.',
  },
  {
    Icon: MessageCircle,
    title: 'Contact the owner',
    text: 'Message verified owners and read reviews from other students.',
  },
]

function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">How it works</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">A calmer way to find your home</h2>
      </div>

      <ol className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-xl border border-neutral-200 bg-neutral-50 p-6">
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-neutral-700 ring-1 ring-neutral-200">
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
