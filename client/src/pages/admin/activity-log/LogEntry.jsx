import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { describeLog, logDetails } from './describeLog'
import { LOCALE, t } from '../../../utils/i18n'

// "Nov 26, 2026 · 1:08 AM"
function formatDateTime(dateString) {
  const date = new Date(dateString)
  return `${date.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric', year: 'numeric' })} · ${date.toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit' })}`
}

// One line of the timeline: when, who, what (as a sentence), the admin's words, and a link to the target
function LogEntry({ entry, isLast }) {
  const { verb, targetName, link } = describeLog(entry)
  const details = logDetails(entry)

  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {/* The dot and the line that joins it to the next entry */}
      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-black" aria-hidden="true" />
      {!isLast && <span className="absolute start-[4.5px] top-5 h-[calc(100%-1rem)] w-px bg-neutral-200" aria-hidden="true" />}
      <div className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <p className="min-w-0">
            <span className="font-semibold">{entry.admin.fullName}</span> {verb}{' '}
            {targetName && <span className="font-semibold">‘{targetName}’</span>}
          </p>
          <time dateTime={entry.createdAt} className="shrink-0 text-sm text-neutral-500">{formatDateTime(entry.createdAt)}</time>
        </div>
        {details && <p className="mt-1 break-words text-sm text-neutral-600">{details}</p>}
        {link && (
          <Link to={link} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline-offset-2 hover:underline">
           {t('Open')}<span className="sr-only"> {targetName || t('the target')}</span><ArrowUpRight size={15} aria-hidden="true" className="rtl:-scale-x-100" />
          </Link>
        )}
      </div>
    </li>
  )
}

export default LogEntry
