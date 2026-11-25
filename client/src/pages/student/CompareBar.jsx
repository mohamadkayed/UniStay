import { Link } from 'react-router-dom'

const MIN_TO_COMPARE = 2
const LINK_CLASSES = 'rounded-lg px-4 py-2.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-white'

// Stays at the bottom of the screen while the student scrolls. Hidden until a dorm is selected.
function CompareBar({ selectedIds }) {
  if (selectedIds.length === 0) return null

  const ids = selectedIds.join(',')

  return (
    <div className={[
      'sticky',           // Stick to the edge while scrolling
      'bottom-4',         // Distance from the bottom: 1rem
      'z-20',             // Stacking order 20, higher goes on top
      'flex',             // Flexbox layout
      'flex-wrap',        // Let children wrap to the next line
      'items-center',     // Center the children vertically
      'justify-between',  // Push the children to the edges
      'gap-3',            // Space between the children: 0.75rem
      'rounded-xl',       // Larger rounded corners
      'bg-black',         // Black background
      'p-3',              // Space inside, all sides: 0.75rem
      'pl-5',             // Space inside, left: 1.25rem
      'text-white',       // White text
    ].join(' ')}>
      <p className="text-sm font-medium">
        {selectedIds.length} selected
        {selectedIds.length < MIN_TO_COMPARE && <span className="text-neutral-300"> · select one more to compare</span>}
      </p>
      <div className="flex gap-2">
        <Link to={`/commute?ids=${ids}`} className={`${LINK_CLASSES} border border-neutral-600 hover:bg-neutral-800`}>Commute</Link>
        {selectedIds.length >= MIN_TO_COMPARE && (
          <Link to={`/compare?ids=${ids}`} className={`${LINK_CLASSES} bg-white text-black hover:bg-neutral-200`}>Compare ({selectedIds.length})</Link>
        )}
      </div>
    </div>
  )
}

export default CompareBar
