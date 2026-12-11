import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, FileText } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { HIGHLIGHTS, PORTFOLIO_IDENTITY } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

gsap.registerPlugin(ScrollTrigger)

interface HighlightsSectionProps {
  onOpenResume: () => void
}

export function HighlightsSection({ onOpenResume }: HighlightsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeHighlight, setActiveHighlight] = useState(0)
  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.highlight-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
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

  const scrollToContact = () => {
    const el = document.getElementById('contact')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="highlights"
      ref={sectionRef}
      className="relative scroll-mt-24 border-t border-white/[0.08] bg-[#0B0B0B] py-28 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial About & Career Highlights Header */}
        <div className="highlight-reveal mb-16 grid items-end gap-10 border-b border-white/[0.08] pb-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="mb-5 flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-[#8E8E8E] uppercase">
              <span className="inline-block h-px w-5 bg-[#525252]" />
              04 / ABOUT &amp; CAREER HIGHLIGHTS
            </p>

            <h2 className="font-serif text-[clamp(2.6rem,5.4vw,4.5rem)] leading-[0.98] font-normal tracking-[-0.025em] text-[#EDEDED]">
              Crafting systems
              <span className="block">
                with <span className="italic text-[#FFFFFF]">clarity &amp; precision</span>
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="mb-6 text-sm leading-relaxed text-[#8E8E8E] sm:text-[15px]">
              I&apos;m {PORTFOLIO_IDENTITY.name} (@yogi-elfino), an Information Systems student based in {PORTFOLIO_IDENTITY.locationFull}. Across solo builds and student research initiatives, I design and engineer full-stack web platforms, computer vision pipelines, and embedded IoT &amp; robotics systems.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 rounded-full bg-[#EDEDED] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#050505] transition-colors hover:bg-white"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Printable Resume / CV</span>
              </button>

              <button
                type="button"
                onClick={scrollToContact}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#060606] px-4 py-2.5 text-xs font-medium text-[#EDEDED] transition-colors hover:border-white/30 hover:bg-[#141414]"
              >
                <span>Inquire</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Highlights Strip & Editorial Grid */}
        <div className="highlight-reveal">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#8E8E8E] uppercase">
              RECOGNITION, OUTREACH &amp; RESEARCH HIGHLIGHTS
            </p>

            <div className="flex items-center gap-2">
              {HIGHLIGHTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveHighlight(idx)}
                  className={`rounded-full px-3 py-1 font-mono text-[10.5px] transition-colors ${
                    activeHighlight === idx
                      ? 'bg-[#EDEDED] font-semibold text-[#050505]'
                      : 'text-[#8E8E8E] hover:text-[#EDEDED]'
                  }`}
                >
                  {item.index}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3 lg:gap-12">
            {HIGHLIGHTS.map((item, idx) => {
              const isSelected = activeHighlight === idx
              return (
                <article
                  key={item.id}
                  onMouseEnter={() => setActiveHighlight(idx)}
                  className="relative border-t border-white/[0.08] pt-6 transition-transform duration-300 hover:-translate-y-1"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="highlightActiveLine"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute -top-px right-0 left-0 h-[1.5px] bg-[#EDEDED]"
                    />
                  )}
                  <p className="mb-3 font-mono text-[10.5px] tracking-[0.18em] text-[#8A8A8A] uppercase">
                    {item.index} · {item.category}
                  </p>
                  <h3 className="mb-2 font-serif text-2xl leading-[1.12] font-normal text-[#EDEDED]">
                    {item.title}
                  </h3>
                  <p className="mb-3 font-mono text-[11px] text-[#D4D4D4]">
                    {item.context}
                  </p>
                  <p className="text-sm leading-relaxed text-[#8E8E8E]">
                    {item.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
