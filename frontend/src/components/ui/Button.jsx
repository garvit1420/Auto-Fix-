import { forwardRef } from 'react'

const VARIANTS = {
  primary:
    'rounded-btn px-6 py-1.5 text-base bg-ink text-cream border border-ink hover:opacity-90 dark:bg-cream dark:text-ink dark:border-cream',
  secondary:
    'rounded-btn px-6 py-1.5 text-base bg-white text-ink border border-ink hover:bg-cream dark:bg-transparent dark:text-cream dark:border-cream',
  consent:
    'rounded-consent px-[30px] py-px text-[13px] tracking-[0.01em] bg-signal text-white border-0 hover:opacity-90',
  ghost: 'rounded-btn px-2 py-1 text-base bg-transparent text-ink border-0 hover:underline dark:text-cream',
}

const LARGE_SIZE = 'px-10! py-4! text-base'

/**
 * Shared pill-shaped CTA button per DESIGN-mastercard.md.
 * variant="consent" is reserved for cookie/legal confirmations only — never marketing CTAs.
 */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', className = '', as: Comp = 'button', ...props },
  ref,
) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium leading-none tracking-[-0.02em] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'
  const sizing = size === 'lg' && variant !== 'consent' ? LARGE_SIZE : ''
  return (
    <Comp ref={ref} className={`${base} ${VARIANTS[variant]} ${sizing} ${className}`} {...props} />
  )
})

export default Button
