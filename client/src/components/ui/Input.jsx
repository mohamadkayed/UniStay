import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// prefix is optional fixed text shown inside the input on the left, e.g. "+961"
function Input({ label, id, error, type = 'text', prefix, className = '', ...rest }) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const isPassword = type === 'password'
  const inputType = isPassword && isPasswordVisible ? 'text' : type

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-900">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center border-r border-neutral-300 px-3 text-sm font-medium text-neutral-600">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={inputType}
          aria-invalid={error ? 'true' : 'false'}
          className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm placeholder:text-neutral-400 read-only:bg-neutral-100 read-only:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-black disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500 ${
            error ? 'border-red-500' : 'border-neutral-300'
          } ${isPassword ? 'pr-10' : ''} ${prefix ? 'pl-16' : ''}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsPasswordVisible(!isPasswordVisible)}
            aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 hover:text-neutral-900 focus:outline-none focus-visible:text-black"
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
