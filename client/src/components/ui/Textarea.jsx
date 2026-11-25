// A multi-line input with its label, an error under it and a live character count (like Input, for long text)
function Textarea({ label, id, error, value, maxLength, hint, rows = 5, ...rest }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-900">{label}</label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-help`}
        className={[
          'w-full',              // Full width
          'rounded-lg',          // Rounded corners
          'border',              // 1px border on all sides
          error ? 'border-red-500' : 'border-neutral-300', // Red border when there is an error
          'bg-white',            // White background
          'px-3',                // Space inside, left and right: 0.75rem
          'py-2.5',              // Space inside, top and bottom: 0.625rem
          'text-sm',             // Small text
          'focus:outline-none',  // Remove the default outline
          'focus:ring-2',        // When focused: 2px ring around it
          'focus:ring-black',    // When focused: black ring
        ].join(' ')}
        {...rest}
      />
      <div id={`${id}-help`} className="mt-1.5 flex justify-between gap-3 text-sm">
        <span className={error ? 'text-red-600' : 'text-neutral-500'}>{error || hint}</span>
        {maxLength && <span className="shrink-0 text-neutral-500">{value.length} / {maxLength}</span>}
      </div>
    </div>
  )
}

export default Textarea
