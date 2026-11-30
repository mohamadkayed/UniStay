import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { t } from '../../utils/i18n'

// Shown instead of the form once the report is sent
function ReportSent({ targetName, backPath }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className={[
        'flex',                // Flexbox layout
        'flex-col',            // Stack the children from top to bottom
        'items-center',        // Center the children vertically
        'rounded-xl',          // Larger rounded corners
        'border',              // 1px border on all sides
        'border-neutral-200',  // Very light gray border
        'bg-white',            // White background
        'p-8',                 // Space inside, all sides: 2rem
        'text-center',         // Center the text
      ].join(' ')}>
        <CheckCircle2 size={40} aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight">{t('Thanks, our admin team will review it')}</h1>
        <p className="mt-2 text-neutral-600">{t('Your report about {0} was sent, and it stays private.', [targetName])}</p>
        <Link to={backPath} className={[
          'mt-5',                  // Space outside, top: 1.25rem
          'rounded-lg',            // Rounded corners
          'bg-black',              // Black background
          'px-4',                  // Space inside, left and right: 1rem
          'py-2.5',                // Space inside, top and bottom: 0.625rem
          'text-sm',               // Small text
          'font-semibold',         // Semi-bold text
          'text-white',            // White text
          'hover:bg-neutral-800',  // On hover: dark gray background
        ].join(' ')}>{t('Back')}</Link>
      </div>
    </div>
  )
}

export default ReportSent
