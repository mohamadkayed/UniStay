import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { t } from '../../utils/i18n'

// prefix is optional fixed text shown inside the input on the left, e.g. "+961"
function Input({ label, id, error, type = 'text', prefix, className = '', ...rest }) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  // The eye button switches a password field between hidden and visible text
  const isPassword = type === 'password'
  const inputType = isPassword && isPasswordVisible ? 'text' : type

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-900">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className={[
            'pointer-events-none',  // Ignore clicks and taps
            'absolute',             // Place it freely inside its parent
            'inset-y-0',            // Stretch from the top to the bottom
            'start-0',               // Distance from the left: 0rem
            'flex',                 // Flexbox layout
            'items-center',         // Center the children vertically
            'border-e',             // 1px border on the right
            'border-neutral-300',   // Light gray border
            'px-3',                 // Space inside, left and right: 0.75rem
            'text-sm',              // Small text
            'font-medium',          // Medium-weight text
            'text-neutral-600',     // Medium-dark gray text
          ].join(' ')}>
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={inputType}
          aria-invalid={error ? 'true' : 'false'}
          className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm placeholder:text-neutral-400 read-only:bg-neutral-100 read-only:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-black disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500 ${
            error ? 'border-red-500' : 'border-neutral-300'
          } ${isPassword ? 'pe-10' : ''} ${prefix ? 'ps-16' : ''}`}
          {...rest} // value, onChange, placeholder... come from the parent
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsPasswordVisible(!isPasswordVisible)}
            aria-label={isPasswordVisible ? t('Hide password') : t('Show password')}
            className={[
              'absolute',                  // Place it freely inside its parent
              'inset-y-0',                 // Stretch from the top to the bottom
              'end-0',                   // Distance from the right: 0rem
              'flex',                      // Flexbox layout
              'items-center',              // Center the children vertically
              'px-3',                      // Space inside, left and right: 0.75rem
              'text-neutral-500',          // Medium gray text
              'hover:text-neutral-900',    // On hover: almost black text
              'focus:outline-none',        // Remove the default outline
              'focus-visible:text-black',  // When focused by keyboard: black text
            ].join(' ')}
          >
            {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  )
}

export default Input
