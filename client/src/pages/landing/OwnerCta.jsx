import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

function OwnerCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
      <div className="flex flex-col gap-8 rounded-2xl bg-black p-8 text-white sm:p-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-400">For property owners</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Own a dorm? List it for free</h2>
          <p className="mt-3 max-w-lg text-neutral-400">
            Reach students from every university in Lebanon and manage your inquiries in one place.
          </p>
        </div>
        <Link
          to="/register?role=owner"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-neutral-200 md:self-auto"
        >
          List your dorm
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

export default OwnerCta
