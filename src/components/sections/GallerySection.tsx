import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { GALLERY_ITEMS, SOCIAL_LINKS, type GalleryItem } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { SocialIcon } from '../ui/SocialIcon'
import { FallingStarsCanvas } from '../visuals/FallingStarsCanvas'

gsap.registerPlugin(ScrollTrigger)

function GalleryVisual({ item }: { item: GalleryItem }) {
  const [imageOk, setImageOk] = useState(true)

  if (imageOk) {
    return (
      <img
        src={item.imageSrc}
        alt={item.title}
        loading="lazy"
        onError={() => setImageOk(false)}
        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    )
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0A0A] p-5">
      <div aria-hidden="true" className="editorial-dot-grid absolute inset-0 opacity-40" />

      <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.18em] text-[#8A8A8A] uppercase">
        <span>{item.index}</span>
        <span>{item.discipline}</span>
      </div>

      {/* Minimalist vector study matching each engineering discipline */}
      <div className="relative z-10 my-auto flex items-center justify-center py-3">
        {item.visualMode === 'interface' && (
          <svg viewBox="0 0 260 120" className="h-24 w-full max-w-[220px]" aria-hidden="true">
            <rect x="10" y="14" width="240" height="92" rx="6" fill="#0B0B0B" stroke="rgba(232,234,232,0.12)" />
            <rect x="24" y="30" width="76" height="60" rx="3" fill="#050505" stroke="rgba(212,212,212,0.35)" />
            <rect x="112" y="30" width="124" height="16" rx="2" fill="rgba(232,234,232,0.06)" />
            <rect x="112" y="54" width="90" height="10" rx="2" fill="rgba(212,212,212,0.2)" />
            <rect x="112" y="72" width="124" height="18" rx="2" fill="rgba(232,234,232,0.04)" />
          </svg>
        )}
        {item.visualMode === 'vision' && (
          <svg viewBox="0 0 200 140" className="h-28 w-40" aria-hidden="true">
            <rect x="28" y="20" width="144" height="100" fill="none" stroke="rgba(232,234,232,0.12)" />
            <rect x="46" y="38" width="58" height="46" fill="rgba(212,212,212,0.08)" stroke="#D4D4D4" strokeWidth="1.2" />
            <rect x="92" y="64" width="60" height="38" fill="none" stroke="rgba(232,234,232,0.45)" strokeDasharray="3 3" />
            <circle cx="75" cy="61" r="2.5" fill="#D4D4D4" />
          </svg>
        )}
        {item.visualMode === 'mechanism' && (
          <svg viewBox="0 0 200 140" className="h-28 w-40" aria-hidden="true">
            <circle cx="76" cy="70" r="32" fill="none" stroke="#D4D4D4" strokeOpacity="0.45" />
            <circle cx="76" cy="70" r="10" fill="#0B0B0B" stroke="#EDEDED" strokeOpacity="0.4" />
            <circle cx="132" cy="70" r="22" fill="none" stroke="rgba(232,234,232,0.25)" strokeDasharray="4 4" />
            <line x1="76" y1="70" x2="132" y2="70" stroke="#D4D4D4" strokeWidth="1.5" />
          </svg>
        )}
        {item.visualMode === 'research' && (
          <svg viewBox="0 0 260 120" className="h-24 w-full max-w-[220px]" aria-hidden="true">
            <path d="M20 92 Q75 30 130 68 T240 28" fill="none" stroke="#D4D4D4" strokeWidth="1.5" />
            <line x1="20" y1="96" x2="240" y2="96" stroke="rgba(232,234,232,0.12)" />
            <circle cx="130" cy="68" r="3.5" fill="#EDEDED" />
            <circle cx="240" cy="28" r="3.5" fill="#D4D4D4" />
          </svg>
        )}
      </div>

      <div className="h-8" aria-hidden="true" />
    </div>
  )
}

function GalleryFrameCard({
  item,
  tiltClass,
  parallaxClass,
  onSelect,
}: {
  item: GalleryItem
  tiltClass: string
  parallaxClass: string
  onSelect: (item: GalleryItem) => void
}) {
  return (
    <figure
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(item)
        }
      }}
      className={`${parallaxClass} group relative cursor-pointer overflow-hidden rounded-xl border border-white/[0.12] bg-[#0B0B0B] shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-all duration-500 hover:rotate-0 hover:border-white/30 focus:outline-none focus-visible:border-white/50 ${tiltClass}`}
    >
      <div className="h-60 w-full overflow-hidden sm:h-64">
        <GalleryVisual item={item} />
      </div>

      {/* Editorial gradient & title overlay matching reference */}
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050505]/95 via-[#050505]/65 to-transparent p-5 pt-12">
        <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#D4D4D4]/80 uppercase">
          {item.index} · {item.discipline}
        </p>
        <h3 className="mt-1 font-serif text-2xl leading-tight font-normal italic text-[#EDEDED]">
          {item.title}
        </h3>
        <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] tracking-wide text-[#8E8E8E] transition-colors group-hover:text-[#EDEDED]">
          <span>Press Enter or click to inspect</span>
          <ArrowUpRight className="h-3 w-3" />
        </p>
      </figcaption>
    </figure>
  )
}

export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null)
  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.gallery-center-card', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      })

      // Subtle scroll-linked parallax on left vs right tilted frames
      gsap.to('.gallery-parallax-left', {
        y: -64,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7,
        },
      })

      gsap.to('.gallery-parallax-right', {
        y: 64,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  const leftFrames = [GALLERY_ITEMS[0], GALLERY_ITEMS[2], GALLERY_ITEMS[4]]
  const rightFrames = [GALLERY_ITEMS[1], GALLERY_ITEMS[3], GALLERY_ITEMS[5]]

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative scroll-mt-24 overflow-x-clip border-t border-white/[0.08] bg-[#050505] py-32 sm:py-44"
    >
      {/* Scroll-Reactive Falling Star Streaks Canvas */}
      <FallingStarsCanvas />

      {/* Subtle edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(5,5,5,0.85)_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column Tilted Frames (Desktop) */}
          <div className="order-2 grid gap-10 sm:grid-cols-2 lg:order-1 lg:col-span-4 lg:grid-cols-1 lg:gap-36 lg:pt-8">
            {leftFrames.map((item, idx) => (
              <GalleryFrameCard
                key={item.id}
                item={item}
                tiltClass={idx % 2 === 0 ? 'lg:-rotate-2' : 'lg:rotate-2'}
                parallaxClass="gallery-parallax-left"
                onSelect={setActiveItem}
              />
            ))}
          </div>

          {/* Center Sticky Editorial Card matching Screenshot */}
          <div className="gallery-center-card order-1 lg:order-2 lg:col-span-4 lg:sticky lg:top-[28vh]">
            <div className="rounded-2xl border border-white/[0.1] bg-[#0B0B0B]/92 p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-9">
              <p className="mb-4 font-mono text-[10px] tracking-[0.22em] text-[#8E8E8E] uppercase">
                05 / VISUAL &amp; ENGINEERING ARCHIVE
              </p>

              <h2 className="mb-5 font-serif text-4xl leading-[0.98] font-normal tracking-tight text-[#EDEDED] sm:text-5xl">
                Gallery &amp;
                <span className="block italic text-[#FFFFFF]">milestones</span>
              </h2>

              <p className="mb-7 text-xs leading-relaxed text-[#8E8E8E] sm:text-[13px]">
                Visual artifacts across full-stack interface architecture, computer vision road-defect localization, embedded mechatronics prototypes, and technical instruction outreach.
              </p>

              <p className="mb-7 font-mono text-[10px] tracking-[0.2em] text-[#787878] uppercase">
                0{GALLERY_ITEMS.length} FEATURED FRAMES · PADANG
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {SOCIAL_LINKS.slice(0, 2).map((social) =>
                  social.url ? (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.15] bg-[#050505] px-4 py-2 font-mono text-[11px] text-[#EDEDED] transition-colors hover:border-white/35 hover:text-white"
                    >
                      <SocialIcon id={social.id} className="h-3.5 w-3.5" />
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <a
                      key={social.id}
                      href="#contact"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#050505] px-4 py-2 font-mono text-[11px] text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-[#EDEDED]"
                    >
                      <SocialIcon id={social.id} className="h-3.5 w-3.5" />
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Right Column Tilted Frames (Desktop) */}
          <div className="order-3 grid gap-10 sm:grid-cols-2 lg:col-span-4 lg:mt-40 lg:grid-cols-1 lg:gap-36">
            {rightFrames.map((item, idx) => (
              <GalleryFrameCard
                key={item.id}
                item={item}
                tiltClass={idx % 2 === 0 ? 'lg:rotate-2' : 'lg:-rotate-2'}
                parallaxClass="gallery-parallax-right"
                onSelect={setActiveItem}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="gallery-modal-title"
              className="w-full max-w-2xl overflow-hidden rounded-lg border border-white/12 bg-[#0A0A0A]"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
                <span className="text-[11px] tracking-[0.18em] text-[#D4D4D4] uppercase">
                  {activeItem.index} · {activeItem.discipline}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close gallery preview"
                  className="flex h-8 w-8 items-center justify-center border border-white/12 text-[#8E8E8E] hover:border-[#D4D4D4] hover:text-[#EDEDED]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="h-80 w-full">
                <GalleryVisual item={activeItem} />
              </div>
              <div className="border-t border-white/[0.08] p-6">
                <h3 id="gallery-modal-title" className="font-serif text-2xl text-[#EDEDED]">
                  {activeItem.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8E8E8E]">
                  {activeItem.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
