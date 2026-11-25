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
        className={[
          'mt-6',                  // Space outside, top: 1.5rem
          'inline-block',          // Show as an inline block
          'rounded-lg',            // Rounded corners
          'bg-black',              // Black background
          'px-4',                  // Space inside, left and right: 1rem
          'py-2.5',                // Space inside, top and bottom: 0.625rem
          'text-sm',               // Small text
          'font-semibold',         // Semi-bold text
          'text-white',            // White text
          'hover:bg-neutral-800',  // On hover: dark gray background
        ].join(' ')}
      >
        Back to home
      </Link>
    </section>
  )
}

export default ComingSoonPage
