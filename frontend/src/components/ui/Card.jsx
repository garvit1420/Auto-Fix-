/**
 * Base surface for elevated content. Defaults to level-2 shadow (48px spread,
 * 8% opacity) per DESIGN-mastercard.md's "atmospheric cushioning" philosophy —
 * never a tight, hard-edged shadow.
 */
export default function Card({ as: Comp = 'div', elevated = true, className = '', children, ...props }) {
  return (
    <Comp
      className={`bg-white dark:bg-charcoal rounded-stadium p-8 ${elevated ? 'shadow-card' : ''} ${className}`}
      {...props}
    >
      {children}
    </Comp>
  )
}
