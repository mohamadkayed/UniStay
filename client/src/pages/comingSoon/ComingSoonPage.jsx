import { Link } from 'react-router-dom'

// Temporary page for screens that are not built yet
function ComingSoonPage({ title }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold text-neutral-500">Coming soon</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-2 text-neutral-500">This page is not ready yet.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
      >
        Back to home
      </Link>
    </section>
  )
}

export default ComingSoonPage
