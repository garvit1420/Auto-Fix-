/**
 * Circular portrait per DESIGN-mastercard.md — square source cropped to a
 * perfect circle, with an optional white "satellite" micro-CTA docked at the
 * bottom-right edge (e.g. a call/message shortcut on a mechanic's avatar).
 */
export default function Avatar({ src, alt = '', size = 64, satelliteIcon = null, onSatelliteClick, className = '' }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="border-cream dark:border-charcoal h-full w-full rounded-full border-2 bg-cover object-cover"
        />
      ) : (
        <span className="bg-bone text-slate dark:bg-charcoal flex h-full w-full items-center justify-center rounded-full text-sm font-medium">
          {alt?.[0]?.toUpperCase() ?? '?'}
        </span>
      )}
      {satelliteIcon && (
        <button
          type="button"
          onClick={onSatelliteClick}
          aria-label="Quick action"
          className="text-ink absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-card"
          style={{ width: Math.max(20, size * 0.36), height: Math.max(20, size * 0.36) }}
        >
          {satelliteIcon}
        </button>
      )}
    </span>
  )
}
