import EyebrowLabel from './EyebrowLabel'

/** Temporary scaffold content for pages not yet built out in the current milestone. */
export default function PagePlaceholder({ eyebrow, title, description }) {
  return (
    <div className="flex flex-col gap-3 py-16">
      {eyebrow && <EyebrowLabel>{eyebrow}</EyebrowLabel>}
      <h2>{title}</h2>
      {description && <p className="text-slate max-w-xl">{description}</p>}
    </div>
  )
}
