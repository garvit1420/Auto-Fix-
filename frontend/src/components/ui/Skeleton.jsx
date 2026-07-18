/** Loading placeholder — cream-tinted pulse, matches the design system's warm palette during load. */
export default function Skeleton({ className = '' }) {
  return <div className={`bg-taupe/40 dark:bg-charcoal animate-pulse rounded-btn ${className}`} />
}
