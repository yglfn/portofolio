import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowUpRight, Layers, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  PROJECTS,
  WORK_FILTERS,
  WORK_SHOWCASE_CARDS,
  type ProjectItem,
  type ShowcaseCardItem,
} from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { SectionHeading } from '../ui/SectionHeading'
import { TiltCard } from '../ui/TiltCard'
import { ProjectArtwork } from '../visuals/ProjectArtwork'

gsap.registerPlugin(ScrollTrigger)

export function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])

  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel')
  const [activeFilter, setActiveFilter] = useState<string>('ALL')
  const [centeredIdx, setCenteredIdx] = useState(0)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [isDraggingStage, setIsDraggingStage] = useState(false)

  const { prefersReducedMotion, isMobileViewport } = usePortfolioPreferences()

  const filteredCards = useMemo<ShowcaseCardItem[]>(() => {
    if (activeFilter === 'ALL') return WORK_SHOWCASE_CARDS
    const matches = WORK_SHOWCASE_CARDS.filter((c) => c.filterTag === activeFilter)
    return matches.length > 0 ? matches : WORK_SHOWCASE_CARDS
  }, [activeFilter])

  const targetOrbitRef = useRef(0)
  const currentOrbitRef = useRef(0)
  const isDraggingRef = useRef(false)
  const dragMovedRef = useRef(false)
  const stageHoveredRef = useRef(false)

  const handleFilterSelect = (tag: string) => {
    targetOrbitRef.current = 0
    currentOrbitRef.current = 0
    setCenteredIdx(0)
    setActiveFilter(tag)
  }

  // Entrance reveal
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.work-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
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

  // Continuous 3D Orbital Carousel Physics & Gentle Auto-Drift
  useEffect(() => {
    if (viewMode !== 'carousel') return
    const total = filteredCards.length
    if (total === 0) return

    let rafId = 0
    let lastTime = performance.now()
    let lastReportedIdx = -1

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // Subtle continuous orbital drift when user is not dragging or hovering
      if (!prefersReducedMotion && !isDraggingRef.current && !stageHoveredRef.current) {
        targetOrbitRef.current += dt * 0.22
      }

      const lerpRate = prefersReducedMotion ? 1 : 1 - Math.exp(-9 * dt)
      currentOrbitRef.current += (targetOrbitRef.current - currentOrbitRef.current) * lerpRate

      const radiusX = isMobileViewport ? 148 : 340
      const radiusZ = isMobileViewport ? 180 : 280

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i]
        if (!el) continue

        // Wrapped offset in [-total/2, total/2]
        let diff = (i - currentOrbitRef.current) % total
        if (diff > total / 2) diff -= total
        if (diff < -total / 2) diff += total

        const normalized = diff / Math.max(total, 1)
        const theta = normalized * Math.PI * 1.45

        const x = Math.sin(theta) * radiusX
        const z = (Math.cos(theta) - 1) * radiusZ
        // Side/back cards sit slightly higher to mimic arched gallery overlap
        const y = (1 - Math.cos(theta)) * -26
        const rotateY = -theta * 22
        const scale = Math.max(0.58, 0.64 + 0.36 * Math.cos(theta * 0.78))
        const opacity = Math.max(0.18, 0.25 + 0.75 * ((Math.cos(theta) + 0.35) / 1.35))
        const zIndex = Math.round(100 + Math.cos(theta) * 100)

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(
          1
        )}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(zIndex)
      }

      // Compute nearest centered card index for bottom readout
      const nearest =
        ((Math.round(currentOrbitRef.current) % total) + total) % total
      if (nearest !== lastReportedIdx) {
        lastReportedIdx = nearest
        setCenteredIdx(nearest)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [viewMode, filteredCards, prefersReducedMotion, isMobileViewport])

  // Stage Drag-to-Rotate handlers
  useEffect(() => {
    if (viewMode !== 'carousel') return
    const stage = stageRef.current
    if (!stage) return

    let startX = 0
    let startOrbit = 0

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      isDraggingRef.current = true
      dragMovedRef.current = false
      setIsDraggingStage(true)
      startX = e.clientX
      startOrbit = targetOrbitRef.current
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 6) dragMovedRef.current = true
      const sensitivity = isMobileViewport ? 0.0085 : 0.0052
      targetOrbitRef.current = startOrbit - dx * sensitivity
    }

    const onPointerUp = () => {
      if (!isDraggingRef.current) return
      isDraggingRef.current = false
      setIsDraggingStage(false)
      // Snap cleanly to nearest card when released
      targetOrbitRef.current = Math.round(targetOrbitRef.current)
    }

    stage.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [viewMode, isMobileViewport])

  const openProjectById = (projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId)
    if (found) setSelectedProject(found)
  }

  const handleCarouselCardClick = (index: number, card: ShowcaseCardItem) => {
    if (dragMovedRef.current) return
    const total = filteredCards.length
    const nearest = ((Math.round(targetOrbitRef.current) % total) + total) % total
    if (index === nearest) {
      openProjectById(card.projectId)
      return
    }
    // Rotate shortest angular path to bring clicked card to center
    let delta = (index - nearest) % total
    if (delta > total / 2) delta -= total
    if (delta < -total / 2) delta += total
    targetOrbitRef.current = Math.round(targetOrbitRef.current) + delta
  }

  const activeCard = filteredCards[centeredIdx] ?? filteredCards[0]

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative scroll-mt-24 overflow-hidden border-t border-white/[0.08] bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          index="01"
          eyebrow="Selected Work"
          title="Featured"
          italicWord="Projects"
          description="Explore interactive 3D project plates below—drag to orbit or click the centered card to inspect full system architecture."
          rightMeta={`0${PROJECTS.length}`}
        />

        <AnimatePresence mode="wait">
          {viewMode === 'carousel' ? (
            <motion.div
              key="carousel-view"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="work-reveal"
            >
              {/* 3D Orbital Depth Carousel Stage */}
              <div
                ref={stageRef}
                onMouseEnter={() => {
                  stageHoveredRef.current = true
                }}
                onMouseLeave={() => {
                  stageHoveredRef.current = false
                }}
                className={`relative mx-auto flex h-[340px] w-full items-center justify-center touch-pan-y select-none sm:h-[430px] ${
                  isDraggingStage ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{ perspective: '1450px', transformStyle: 'preserve-3d' }}
              >
                {filteredCards.map((card, index) => {
                  const isCenter = index === centeredIdx
                  return (
                    <button
                      key={card.id}
                      ref={(el) => {
                        cardRefs.current[index] = el
                      }}
                      type="button"
                      onClick={() => handleCarouselCardClick(index, card)}
                      aria-label={`${card.title} — ${
                        isCenter ? 'Click to inspect case study' : 'Click to center'
                      }`}
                      className={`group absolute aspect-[16/11] w-[260px] overflow-hidden rounded-xl border bg-[#0B0B0B] text-left shadow-[0_28px_70px_rgba(0,0,0,0.8)] transition-[border-color] duration-300 will-change-transform focus:outline-none sm:w-[400px] lg:w-[450px] ${
                        isCenter
                          ? 'border-white/30 ring-1 ring-white/10'
                          : 'border-white/[0.1] hover:border-white/25'
                      }`}
                    >
                      <img
                        src={card.imageSrc}
                        alt={card.title}
                        draggable={false}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />

                      {/* Subtle bottom caption bar on center card hover */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <div>
                          <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#D4D4D4] uppercase">
                            {card.index} · {card.filterTag}
                          </p>
                          <p className="font-serif text-xl italic text-[#FFFFFF]">
                            {card.title}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EDEDED] px-2.5 py-1 font-mono text-[9.5px] font-semibold text-[#050505]">
                          {isCenter ? 'Inspect' : 'Focus'}
                          <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Bottom Control Bar matching Screenshot */}
              <div className="mt-10 flex flex-col items-start justify-between gap-6 border-t border-white/[0.08] pt-6 lg:flex-row lg:items-center">
                {/* Left: Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {WORK_FILTERS.map((tag) => {
                    const active = activeFilter === tag
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleFilterSelect(tag)}
                        className={`rounded-full border px-3.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                          active
                            ? 'border-[#EDEDED] bg-[#EDEDED] font-semibold text-[#050505]'
                            : 'border-white/[0.12] bg-[#0B0B0B] text-[#8E8E8E] hover:border-white/30 hover:text-[#EDEDED]'
                        }`}
                      >
                        {tag}
                      </button>
                    )
                  })}
                </div>

                {/* Center: Active Project Readout */}
                {activeCard && (
                  <button
                    type="button"
                    onClick={() => openProjectById(activeCard.projectId)}
                    className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[#8E8E8E] uppercase transition-colors hover:text-[#EDEDED]"
                  >
                    <span className="text-[#EDEDED]">{activeCard.index}</span>
                    <span>—</span>
                    <span>{activeCard.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                )}

                {/* Right: View Switch + Drag Hint */}
                <div className="flex flex-col items-start gap-1.5 lg:items-end">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#0B0B0B] px-4 py-1.5 font-mono text-[10.5px] tracking-[0.16em] text-[#EDEDED] uppercase transition-colors hover:border-white/35 hover:bg-[#141414]"
                  >
                    <span>GRID VIEW</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  <span className="font-mono text-[9px] tracking-[0.2em] text-[#787878] uppercase">
                    DRAG TO ROTATE
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="grid-view"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-10 flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewMode('carousel')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#0B0B0B] px-4 py-1.5 font-mono text-[10.5px] tracking-[0.16em] text-[#EDEDED] uppercase transition-colors hover:border-white/35 hover:bg-[#141414]"
                >
                  <span>3D CAROUSEL VIEW</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="space-y-24 lg:space-y-28">
                {PROJECTS.map((project, index) => {
                  const isEven = index % 2 === 1
                  const visualCols = index === 1 ? 'lg:col-span-6' : 'lg:col-span-7'
                  const copyCols = index === 1 ? 'lg:col-span-6' : 'lg:col-span-5'

                  return (
                    <article
                      key={project.id}
                      className="group grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
                    >
                      <div className={`${visualCols} ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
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
                            className="h-[300px] cursor-pointer overflow-hidden rounded-lg border border-white/[0.09] bg-[#0B0B0B] transition-colors duration-500 group-hover:border-[#D4D4D4]/45 sm:h-[380px] lg:h-[420px]"
                          >
                            <ProjectArtwork project={project} />
                          </div>
                        </TiltCard>
                      </div>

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
            </motion.div>
          )}
        </AnimatePresence>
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
