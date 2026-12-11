import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import { EXPERIENCES } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { PortraitRevealCard } from '../ui/PortraitRevealCard'
import { SectionHeading } from '../ui/SectionHeading'

gsap.registerPlugin(ScrollTrigger)

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.exp-row', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative scroll-mt-24 border-t border-white/[0.08] bg-[#050505] py-28 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          index="03"
          eyebrow="Leadership & Practice"
          title="Experience"
          italicWord="& Roles"
          description="Hands-on software engineering practice alongside academic research coordination and student robotics leadership."
          rightMeta={`0${EXPERIENCES.length}`}
        />

        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Refined Editorial Timeline Ledger */}
          <div className="divide-y divide-white/[0.08] border-b border-white/[0.08] lg:col-span-7">
            {EXPERIENCES.map((item) => (
              <article
                key={item.id}
                className="exp-row group relative py-9 pl-3 transition-all duration-300 hover:bg-[#0B0B0B]/70 sm:px-4"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-9 bottom-9 left-0 w-[2px] origin-top scale-y-0 bg-[#D4D4D4] transition-transform duration-300 ease-out group-hover:scale-y-100"
                />
                <div className="transition-transform duration-300 ease-out group-hover:translate-x-1.5">
                  <div className="mb-3 flex items-center gap-3 text-[11px] tracking-[0.18em] text-[#D4D4D4] uppercase">
                    <span>{item.index}</span>
                    <span className="text-[#525252]">·</span>
                    <span className="text-[#8E8E8E]">{item.period ?? item.scope}</span>
                  </div>

                  <h3 className="font-serif text-3xl leading-[1.08] font-normal text-[#EDEDED] transition-colors group-hover:text-[#FFFFFF] sm:text-4xl">
                    {item.role}
                  </h3>

                  <p className="mt-2 mb-4 text-sm font-medium text-[#D4D4D4]">
                    {item.organization}
                  </p>

                  <p className="mb-5 text-sm leading-relaxed text-[#8E8E8E] sm:text-[15px]">
                    {item.description}
                  </p>

                  <p className="text-xs tracking-[0.08em] text-[#8A8A8A] uppercase">
                    {item.focusAreas.join('  ·  ')}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Right: Sticky Interactive Sketch-to-Color Portrait Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <PortraitRevealCard />
          </div>
        </div>
      </div>
    </section>
  )
}
