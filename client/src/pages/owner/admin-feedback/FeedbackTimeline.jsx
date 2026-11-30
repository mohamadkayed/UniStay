import { CircleCheck, CircleX, RotateCcw } from 'lucide-react'
import { formatShortDate } from '../../../utils/formatDate'
import { t } from '../../../utils/i18n'

// How each kind of entry looks. "resubmitted" is the owner's own step, the other two are the admin's decisions.
const ENTRY_STYLES = {
  approved: { label: t('Approved'), Icon: CircleCheck, iconClasses: 'bg-green-100 text-green-800' },
  rejected: { label: t('Changes requested'), Icon: CircleX, iconClasses: 'bg-red-100 text-red-800' },
  resubmitted: { label: t('You resubmitted'), Icon: RotateCcw, iconClasses: 'bg-neutral-100 text-neutral-700' },
}

// The whole history, newest first (the server already sorts it). A line joins the dots, like a timeline.
// The admin's review page passes resubmittedLabel="Owner resubmitted" (the owner sees "You resubmitted").
function FeedbackTimeline({ entries, resubmittedLabel }) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      <h2 className="font-bold">{t('History')}</h2>
      <ol className="mt-5">
        {entries.map((entry, index) => {
          const style = ENTRY_STYLES[entry.status] || ENTRY_STYLES.resubmitted
          const label = entry.status === 'resubmitted' && resubmittedLabel ? resubmittedLabel : style.label
          const isLast = index === entries.length - 1
          return (
            <li key={`${entry.status}-${entry.createdAt}`} className="relative flex gap-4 pb-6 last:pb-0">
              {/* The vertical line to the next entry */}
              {!isLast && <span className="absolute start-4 top-9 h-[calc(100%-2.25rem)] w-px bg-neutral-200" aria-hidden="true" />}
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${style.iconClasses}`}>
                <style.Icon size={16} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 pt-1">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className="font-semibold">{label}</span>
                  <time dateTime={entry.createdAt} className="text-neutral-500">{formatShortDate(entry.createdAt)}</time>
                </p>
                <p className="mt-1 whitespace-pre-line text-sm text-neutral-700">{entry.message}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default FeedbackTimeline
