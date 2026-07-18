import { forwardRef } from 'react'

/** Label + input + inline error, wired for react-hook-form's register() spread. */
const TextField = forwardRef(function TextField({ label, error, className = '', ...props }, ref) {
  return (
    <label className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium">{label}</span>}
      <input
        ref={ref}
        className={`rounded-btn border-ink/20 focus:border-ink dark:border-cream/30 dark:bg-charcoal dark:focus:border-cream border bg-white px-4 py-2.5 text-base outline-none transition ${className}`}
        {...props}
      />
      {error && <span className="text-status-cancelled text-xs">{error}</span>}
    </label>
  )
})

export default TextField
