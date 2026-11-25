import { Loader2 } from 'lucide-react'

const variantClasses = {
  primary: 'bg-black text-white hover:bg-neutral-800',
  secondary: 'border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100',
  ghost: 'text-neutral-700 hover:bg-neutral-100',
}

// md: normal buttons. lg: the big main button of a form (auth screens).
const sizeClasses = {
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3.5 text-base',
}

// The one button used everywhere. ...rest passes any other prop (onClick, id...) to the real <button>.
function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  isLoading = false,
  disabled = false,
  className = '',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading} // while sending, the button cannot be clicked again
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {isLoading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export default Button
