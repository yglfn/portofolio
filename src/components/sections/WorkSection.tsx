import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Layers, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { PROJECTS, type ProjectItem } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { SectionHeading } from '../ui/SectionHeading'
import { TiltCard } from '../ui/TiltCard'
import { ProjectArtwork } from '../visuals/ProjectArtwork'

gsap.registerPlugin(ScrollTrigger)

export function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.project-reveal', {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.16,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      })

      gsap.fromTo(
        '.project-curtain',
        { clipPath: 'inset(14% 0% 0% 0%)', scale: 1.04 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.05,
          stagger: 0.16,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        }
      )

      gsap.utils.toArray<HTMLElement>('.project-parallax-frame').forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: idx % 2 === 0 ? 16 : -16 },
          {
            y: idx % 2 === 0 ? -16 : 16,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
            },
          }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative scroll-mt-24 border-t border-white/[0.08] bg-[#050505] py-28 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          index="01"
          eyebrow="Selected Work"
          title="Featured"
          italicWord="Projects"
          description="Software architecture, computer vision research, and physical computing prototypes engineered for real-world reliability."
          rightMeta={`0${PROJECTS.length}`}
        />

        {/* Asymmetrical Editorial Gallery — Generous Whitespace, No Boxed Text Cards */}
        <div className="space-y-24 lg:space-y-32">
          {PROJECTS.map((project, index) => {
            const isEven = index % 2 === 1
            const visualCols = index === 1 ? 'lg:col-span-6' : 'lg:col-span-7'
            const copyCols = index === 1 ? 'lg:col-span-6' : 'lg:col-span-5'

            return (
              <article
                key={project.id}
                className="project-reveal group grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
              >
                {/* Large Project Imagery */}
                <div className={`project-parallax-frame ${visualCols} ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                  <TiltCard className="rounded-lg" maxTilt={3.5}>
                    <div
                      onClick={() => setSelectedProject(project)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedProject(project)
                        }
                      }}
                      aria-label={`Inspect ${project.title} project details`}
                      className="project-curtain h-[300px] cursor-pointer overflow-hidden rounded-lg border border-white/[0.09] bg-[#0B0B0B] transition-colors duration-500 group-hover:border-[#D4D4D4]/45 sm:h-[380px] lg:h-[430px]"
                    >
                      <ProjectArtwork project={project} />
                    </div>
                  </TiltCard>
                </div>

                {/* Open Editorial Typography Column */}
                <div
                  className={`flex flex-col justify-between ${copyCols} ${
                    isEven ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-3 text-[11px] tracking-[0.16em] text-[#8E8E8E] uppercase">
                      <span className="text-[#D4D4D4]">
                        {project.number} · {project.category}
                      </span>
                      <span>{project.year ?? project.status}</span>
                    </div>

                    <h3 className="mb-5 font-serif text-3xl leading-[1.06] font-normal tracking-tight text-[#EDEDED] sm:text-[2.75rem]">
                      {project.title}
                    </h3>

                    <p className="mb-4 text-[15px] leading-relaxed text-[#EDEDED]/85">
                      {project.summary}
                    </p>

                    <p className="mb-8 text-sm leading-relaxed text-[#8E8E8E]">
                      {project.challenge}
                    </p>
                  </div>

                  <div className="border-t border-white/[0.08] pt-5">
                    <p className="mb-6 font-sans text-xs tracking-[0.06em] text-[#8E8E8E]">
                      {project.stack.join('  ·  ')}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-2 border-b border-[#8A8A8A]/60 pb-1 text-xs font-medium tracking-[0.12em] text-[#EDEDED] uppercase transition-colors hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                    >
                      <span>View Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Editorial Case Study Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-white/12 bg-[#0A0A0A] p-6 sm:p-10"
            >
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div>
                  <p className="mb-2 text-[11px] tracking-[0.18em] text-[#D4D4D4] uppercase">
                    {selectedProject.number} · {selectedProject.category}
                  </p>
                  <h3 id="project-modal-title" className="font-serif text-3xl text-[#EDEDED] sm:text-4xl">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/12 text-[#8E8E8E] transition-colors hover:border-[#D4D4D4] hover:text-[#EDEDED]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-7 h-64 overflow-hidden rounded-md border border-white/[0.08] sm:h-72">
                <ProjectArtwork project={selectedProject} />
              </div>

              <div className="space-y-7">
                <div>
                  <h4 className="mb-2 text-[11px] tracking-[0.18em] text-[#8A8A8A] uppercase">
                    Overview &amp; Problem Space
                  </h4>
                  <p className="text-sm leading-relaxed text-[#EDEDED]/90">
                    {selectedProject.summary}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#8E8E8E]">
                    {selectedProject.challenge}
                  </p>
                </div>

                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.18em] text-[#8A8A8A] uppercase">
                    <Layers className="h-3.5 w-3.5 text-[#D4D4D4]" />
                    Contribution &amp; Architecture
                  </h4>
                  <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                    {selectedProject.architecture.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-3 py-3 text-sm text-[#EDEDED]/85"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D4D4D4]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-xs tracking-[0.06em] text-[#8E8E8E]">
                    {selectedProject.stack.join(' · ')}
                  </p>

                  {(selectedProject.liveUrl || selectedProject.repoUrl) ? (
                    <div className="flex items-center gap-4">
                      {selectedProject.repoUrl && (
                        <a
                          href={selectedProject.repoUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1.5 border-b border-white/25 pb-0.5 text-xs text-[#EDEDED] hover:border-[#D4D4D4]"
                        >
                          Repository <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {selectedProject.liveUrl && (
                        <a
                          href={selectedProject.liveUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1.5 border-b border-[#D4D4D4] pb-0.5 text-xs text-[#FFFFFF]"
                        >
                          Live Project <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] tracking-[0.14em] text-[#8A8A8A] uppercase">
                      {selectedProject.year ?? selectedProject.status}
                    </span>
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
