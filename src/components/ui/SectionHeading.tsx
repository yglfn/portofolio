interface SectionHeadingProps {
  index: string
  eyebrow: string
  title: string
  italicWord?: string
  description?: string
  rightMeta?: string
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  italicWord,
  description,
  rightMeta,
}: SectionHeadingProps) {
  return (
    <div className="mb-16 grid gap-8 border-b border-white/[0.08] pb-10 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <p className="mb-4 font-sans text-[11px] tracking-[0.2em] text-[#D4D4D4] uppercase">
          {index} — {eyebrow}
        </p>
        <h2 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#EDEDED]">
          {title}
          {italicWord && (
            <>
              {' '}
              <span className="italic text-[#8E8E8E]">{italicWord}</span>
            </>
          )}
        </h2>
      </div>

      {(description || rightMeta) && (
        <div className="flex items-end justify-between gap-6 lg:col-span-5">
          {description && (
            <p className="max-w-sm text-sm leading-relaxed text-[#8E8E8E]">
              {description}
            </p>
          )}
          {rightMeta && (
            <span className="shrink-0 font-serif text-3xl text-[#525252]">
              {rightMeta}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
