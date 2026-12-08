export default function SectionHeader({ eyebrow, title, action, className = '' }) {
  return (
    <div className={`mb-8 flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <div>
        {eyebrow && <p className="eyebrow mb-2.5">{eyebrow}</p>}
        <h2 className="heading-section">{title}</h2>
      </div>
      {action}
    </div>
  )
}
