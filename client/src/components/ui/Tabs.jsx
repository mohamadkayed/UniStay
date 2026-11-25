// tabs: [{ value, label, count }] (count is optional). label describes the group for screen readers.
function Tabs({ tabs, activeTab, onChange, label }) {
  return (
    <div role="group" aria-label={label} className={[
      'inline-flex',         // Flexbox, but sized to its content
      'max-w-full',          // Never wider than its parent
      'gap-1',               // Space between the children: 0.25rem
      'overflow-x-auto',     // Scroll sideways if it is too wide
      'rounded-lg',          // Rounded corners
      'border',              // 1px border on all sides
      'border-neutral-200',  // Very light gray border
      'bg-white',            // White background
      'p-1',                 // Space inside, all sides: 0.25rem
    ].join(' ')}>
      {/* The parent owns activeTab; clicking a tab only calls onChange with its value */}
      {tabs.map((tab) => {
        const isActive = tab.value === activeTab
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            aria-pressed={isActive}
            className={`flex shrink-0 items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold ${
              isActive ? 'bg-black text-white' : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className={`rounded-full px-2 text-xs ${isActive ? 'bg-white/20' : 'bg-neutral-100'}`}>{tab.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
