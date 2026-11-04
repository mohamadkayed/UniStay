// One number with its label and icon, e.g. "3 Active requests"
function StatCard({ label, value, Icon }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
        <Icon size={20} aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-medium text-neutral-600">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
    </div>
  )
}

export default StatCard
