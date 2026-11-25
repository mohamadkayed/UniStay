import { Inbox } from 'lucide-react'

function EmptyState({ title, message, children }) {
  return (
    <div
      // A list of classes, so each one can have its own comment. join(' ') turns them into one text.
      className={[
        'flex',                 // Use flexbox to arrange the children
        'flex-col',             // Stack the children from top to bottom
        'items-center',         // Center the children horizontally
        'rounded-xl',           // Large rounded corners
        'border',               // 1px border on all sides
        'border-dashed',        // Dashed border line
        'border-neutral-300',   // Light gray border color
        'px-6',                 // Space inside, left and right
        'py-12',                // Space inside, top and bottom
        'text-center',          // Center the text
      ].join(' ')}
    >
      <Inbox
        size={32}
        className="text-neutral-400" // Light gray icon
        aria-hidden="true"
      />

      <h3
        className={[
          'mt-3',               // Space above the title
          'text-base',          // Normal text size
          'font-semibold',      // Semi-bold text
          'text-neutral-900',   // Almost black text
        ].join(' ')}
      >
        {title}
      </h3>

      {message && (
        <p
          className={[
            'mt-1',             // Small space above the message
            'max-w-sm',         // Limit the width, so lines stay short
            'text-sm',          // Small text
            'text-neutral-500', // Medium gray text
          ].join(' ')}
        >
          {message}
        </p>
      )}

      {children && (
        <div
          className="mt-4" // Space above the button
        >
          {children}
        </div>
      )}
    </div>
  )
}

export default EmptyState
