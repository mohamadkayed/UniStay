import { CheckCircle2, AlertCircle, Info } from 'lucide-react'

const typeStyles = {
  success: { classes: 'border-green-200 bg-green-50 text-green-800', Icon: CheckCircle2 },
  error: { classes: 'border-red-200 bg-red-50 text-red-800', Icon: AlertCircle },
  info: { classes: 'border-neutral-200 bg-neutral-50 text-neutral-800', Icon: Info },
}

function Alert({ type = 'info', children, className = '' }) {
  const { classes, Icon } = typeStyles[type]

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${classes} ${className}`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      {/* A long word, like a URL in an error, wraps instead of pushing the page sideways */}
      <div className="min-w-0 break-words">{children}</div>
    </div>
  )
}

export default Alert
