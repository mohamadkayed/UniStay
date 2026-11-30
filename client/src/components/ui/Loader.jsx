import { Loader2 } from 'lucide-react'
import { t } from '../../utils/i18n'

// A spinning icon. The label is hidden on screen but read by screen readers.
function Loader({ size = 24, label = t('Loading...') }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 text-neutral-500">
      <Loader2 size={size} className="animate-spin" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export default Loader
