import { Clock, Tag } from 'lucide-react'
import { formatMinutes } from '../../../utils/commute'
import { formatPrice } from '../../../utils/formatPrice'

function SummaryCard({ Icon, label, option }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
        <Icon size={22} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</p>
        <p className="font-bold">{option.dormTitle}</p>
        <p className="text-sm text-neutral-600">
          {option.mode.label} · {formatMinutes(option.minutes)} · {formatPrice(option.monthlyCost)} / mo
        </p>
      </div>
    </div>
  )
}

function CommuteSummary({ fastest, cheapest }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SummaryCard Icon={Clock} label="Fastest" option={fastest} />
      <SummaryCard Icon={Tag} label="Cheapest" option={cheapest} />
    </div>
  )
}

export default CommuteSummary
