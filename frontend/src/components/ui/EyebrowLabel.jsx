/** Section-category signal: tiny accent dot + uppercase tracked label. Never omit the dot. */
export default function EyebrowLabel({ className = '', children }) {
  return <span className={`eyebrow ${className}`}>{children}</span>
}
