import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Layers, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PROJECTS, TECH_STACK, type TechCategory } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { TechGlyph } from '../visuals/TechGlyph'

gsap.registerPlugin(ScrollTrigger)

interface FlattenedTechItem {
  name: string
  note: string
  categoryId: string
  categoryTitle: string
  categorySubtitle: string
}

export function TechStackSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [inspectedTech, setInspectedTech] = useState<FlattenedTechItem | null>(null)
  const { prefersReducedMotion } = usePortfolioPreferences()

  const allTools = useMemo<FlattenedTechItem[]>(
    () =>
      TECH_STACK.flatMap((category: TechCategory) =>
        category.items.map((item) => ({
          name: item.name,
          note: item.note,
          categoryId: category.id,
          categoryTitle: category.title,
          categorySubtitle: category.subtitle,
        }))
      ),
    []
  )

  const filteredTools = useMemo(() => {
    if (activeFilter === 'all') return allTools
    return allTools.filter((item) => item.categoryId === activeFilter)
  }, [activeFilter, allTools])

  const relatedProjects = useMemo(() => {
    if (!inspectedTech) return []
    const needle = inspectedTech.name.toLowerCase()
    return PROJECTS.filter((project) =>
      project.stack.some((s) => s.toLowerCase() === needle)
    )
  }, [inspectedTech])

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.stack-header-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  const marqueeItems = useMemo(() => [...allTools, ...allTools], [allTools])

  return (
    <section
      id="tech-stack"
      ref={sectionRef}
      className="relative scroll-mt-24 border-t border-white/[0.08] bg-[#0B0B0B] pt-10 pb-24 sm:pt-12 sm:pb-32"
    >
      {/* Top Monochrome Tech Logo Marquee Strip */}
      <div className="group/marquee relative mb-12 overflow-hidden border-b border-white/[0.06] pt-2 pb-6 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div
          className={
            prefersReducedMotion
              ? 'mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-8 px-5'
              : 'animate-tech-marquee flex w-max items-center gap-10 px-6 sm:gap-12'
          }
        >
          {(prefersReducedMotion ? allTools : marqueeItems).map((tool, idx) => (
            <button
              key={`${tool.name}-${idx}`}
              type="button"
              onClick={() => setInspectedTech(tool)}
              title={`Inspect ${tool.name}`}
              className="group/item relative flex shrink-0 flex-col items-center py-2 text-[#7A7A7A] transition-all duration-200 hover:scale-110 hover:text-[#FFFFFF] focus:outline-none"
            >
              <TechGlyph name={tool.name} className="h-7 w-7 sm:h-8 sm:w-8" />
              <span className="pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.12em] text-[#D4D4D4] uppercase opacity-0 transition-opacity duration-200 group-hover/item:opacity-100">
                {tool.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Heading matching Screenshot */}
        <div className="stack-header-reveal mb-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-4 flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-[#8E8E8E] uppercase">
              <span className="inline-block h-px w-5 bg-[#525252]" />
              02 / TECH STACK &amp; ECOSYSTEM
            </p>
            <h2 className="font-serif text-[clamp(2.6rem,5.4vw,4.5rem)] leading-[0.98] font-normal tracking-[-0.025em] text-[#EDEDED]">
              Tools &amp; <span className="italic text-[#FFFFFF]">technologies</span> I{' '}
              <span className="block">build with</span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-2">
            <p className="max-w-md text-sm leading-relaxed text-[#8E8E8E]">
              Browse each discipline below and click any technology card to inspect architectural context and related projects right in place.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs with Item Counts */}
        <div className="stack-header-reveal mb-10 flex flex-wrap items-center gap-2.5 border-b border-white/[0.08] pb-8">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors duration-200 ${
              activeFilter === 'all'
                ? 'border-[#EDEDED] bg-[#EDEDED] text-[#050505]'
                : 'border-white/[0.1] bg-[#050505]/70 text-[#8E8E8E] hover:border-white/25 hover:text-[#EDEDED]'
            }`}
          >
            <span>All Tools</span>
            <span
              className={`font-mono text-[10px] ${
                activeFilter === 'all' ? 'text-[#525252]' : 'text-[#636363]'
              }`}
            >
              {String(allTools.length).padStart(2, '0')}
            </span>
          </button>

          {TECH_STACK.map((category) => {
            const active = activeFilter === category.id
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveFilter(category.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors duration-200 ${
                  active
                    ? 'border-[#EDEDED] bg-[#EDEDED] text-[#050505]'
                    : 'border-white/[0.1] bg-[#050505]/70 text-[#8E8E8E] hover:border-white/25 hover:text-[#EDEDED]'
                }`}
              >
                <span>{category.title}</span>
                <span
                  className={`font-mono text-[10px] ${
                    active ? 'text-[#525252]' : 'text-[#636363]'
                  }`}
                >
                  {String(category.items.length).padStart(2, '0')}
                </span>
              </button>
            )
          })}
        </div>

        {/* 3-Column Interactive Technology Cards Grid */}
        <motion.div
          layout={!prefersReducedMotion}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredTools.map((tool) => (
              <motion.button
                key={tool.name}
                type="button"
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setInspectedTech(tool)}
                className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#060606] p-5 text-left transition-colors duration-300 hover:border-white/25 hover:bg-[#0D0D0D] focus:outline-none focus-visible:border-white/40"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-[#D4D4D4] transition-colors group-hover:border-white/25 group-hover:text-white">
                      <TechGlyph name={tool.name} className="h-4 w-4" />
                    </span>

                    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#787878] transition-colors group-hover:text-[#EDEDED]">
                      <span>Inspect</span>
                      <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <p className="mb-1 font-mono text-[10.5px] text-[#8E8E8E]">
                    {tool.categoryTitle}
                  </p>

                  <h3 className="font-serif text-2xl leading-tight font-normal italic text-[#EDEDED] transition-colors group-hover:text-white">
                    {tool.name}
                  </h3>
                </div>

                <p className="mt-3.5 border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-[#8E8E8E]">
                  {tool.note}
                </p>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Technology Inspector Modal */}
      <AnimatePresence>
        {inspectedTech && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectedTech(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="tech-inspect-title"
              className="w-full max-w-xl rounded-xl border border-white/14 bg-[#080808] p-6 sm:p-8"
            >
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[#EDEDED]">
                    <TechGlyph name={inspectedTech.name} className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] tracking-[0.16em] text-[#8E8E8E] uppercase">
                      {inspectedTech.categoryTitle}
                    </p>
                    <h3
                      id="tech-inspect-title"
                      className="mt-0.5 font-serif text-3xl italic text-[#EDEDED]"
                    >
                      {inspectedTech.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectedTech(null)}
                  aria-label="Close technology inspector"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-[#EDEDED]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="mb-1.5 font-mono text-[10.5px] tracking-[0.16em] text-[#787878] uppercase">
                    Discipline &amp; Scope
                  </p>
                  <p className="text-sm text-[#EDEDED]/90">{inspectedTech.note}</p>
                  <p className="mt-1 text-xs text-[#8E8E8E]">
                    {inspectedTech.categorySubtitle}
                  </p>
                </div>

                <div>
                  <p className="mb-3 flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] text-[#787878] uppercase">
                    <Layers className="h-3.5 w-3.5 text-[#D4D4D4]" />
                    Applied in Selected Work
                  </p>

                  {relatedProjects.length > 0 ? (
                    <div className="divide-y divide-white/[0.06] border-y border-white/[0.08]">
                      {relatedProjects.map((project) => (
                        <a
                          key={project.id}
                          href="#work"
                          onClick={() => setInspectedTech(null)}
                          className="group flex items-center justify-between py-3 text-sm text-[#EDEDED] transition-colors hover:text-white"
                        >
                          <div>
                            <p className="font-serif text-xl">{project.title}</p>
                            <p className="text-xs text-[#8E8E8E]">{project.category}</p>
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-[#8E8E8E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="border-t border-white/[0.08] pt-3 text-xs leading-relaxed text-[#8E8E8E]">
                      Used across core web engineering, coursework, and technical prototyping workflows.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
