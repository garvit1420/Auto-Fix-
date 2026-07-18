/** Small pill chip — category tags, filter toggles, footer language selector. */
export default function Pill({ className = '', children, ...props }) {
  return (
    <span
      className={`rounded-pill bg-white text-ink inline-flex items-center px-5 py-2 text-sm font-medium dark:bg-ink dark:text-cream dark:border dark:border-white/30 ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
