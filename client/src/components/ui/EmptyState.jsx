import { Inbox } from 'lucide-react'

function EmptyState({ title, message, children }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-neutral-300 px-6 py-12 text-center">
      <Inbox size={32} className="text-neutral-400" aria-hidden="true" />
      <h3 className="mt-3 text-base font-semibold text-neutral-900">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-neutral-500">{message}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

export default EmptyState
