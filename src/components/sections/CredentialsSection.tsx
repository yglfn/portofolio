import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CREDENTIALS, type CredentialItem } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { SectionHeading } from '../ui/SectionHeading'

gsap.registerPlugin(ScrollTrigger)

const ISSUER_MONOGRAMS: Record<string, string> = {
  'bnsp-data-analyst': 'BN',
  'cisco-networking-basic': 'CS',
  'fortinet-network-fundamentals': 'FT',
  'huawei-ai-basic': 'HW',
}

const SLIP_REST_OFFSETS = [
  { x: -34, y: -12, rotate: -10 },
  { x: 24, y: -28, rotate: 6 },
  { x: -16, y: -44, rotate: -4 },
  { x: 30, y: -58, rotate: 9 },
]

const SLIP_FANNED_OFFSETS = [
  { x: -56, y: -52, rotate: -11 },
  { x: 36, y: -74, rotate: 7 },
  { x: -24, y: -96, rotate: -4 },
  { x: 44, y: -116, rotate: 9 },
]

function CertificatePreviewBody({ cred }: { cred: CredentialItem }) {
  const [imageOk, setImageOk] = useState(true)

  if (imageOk) {
    return (
      <img
        src={cred.previewSrc}
        alt={`${cred.title} certificate`}
        onError={() => setImageOk(false)}
        className="h-full w-full bg-[#050505] object-contain"
      />
    )
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#050505] p-8">
      <div aria-hidden="true" className="editorial-dot-grid absolute inset-0 opacity-35" />
      <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] pb-4 text-[10.5px] tracking-[0.18em] text-[#D4D4D4] uppercase">
        <span>CREDENTIAL // {cred.index}</span>
        <span>{cred.domain}</span>
      </div>

      <div className="relative z-10 my-auto py-8 text-center">
        <p className="mb-3 text-[11px] tracking-[0.2em] text-[#8E8E8E] uppercase">
          {cred.issuer}
        </p>
        <h4 className="font-serif text-3xl italic text-[#EDEDED] sm:text-4xl">
          {cred.title}
        </h4>
        <p className="mt-4 font-mono text-[10.5px] text-[#8A8A8A]">
          Optional certificate scan: {cred.previewSrc}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/[0.08] pt-4 text-[10.5px] tracking-[0.16em] text-[#8E8E8E] uppercase">
        <span>Yogi Elfino</span>
        <span>Verified Competency</span>
      </div>
    </div>
  )
}

export function CredentialsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [folderHovered, setFolderHovered] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [selectedCred, setSelectedCred] = useState<CredentialItem | null>(null)
  const { prefersReducedMotion } = usePortfolioPreferences()

  const activeCred = CREDENTIALS[activeIndex]

  // Auto-cycle spotlight unless paused, hovered, or reduced-motion
  useEffect(() => {
    if (isPaused || folderHovered || prefersReducedMotion || selectedCred) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CREDENTIALS.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [isPaused, folderHovered, prefersReducedMotion, selectedCred])

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.credentials-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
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

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + CREDENTIALS.length) % CREDENTIALS.length)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % CREDENTIALS.length)
  }

  return (
    <section
      id="credentials"
      ref={sectionRef}
      className="relative scroll-mt-24 border-t border-white/[0.08] bg-[#0B0B0B] py-28 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          index="06"
          eyebrow="Certifications & Competency"
          title="Verified"
          italicWord="credentials & licenses"
          description="Hover the archive folder or click any floating slip to inspect certifications, issuing institutions, and verification details."
          rightMeta={`0${CREDENTIALS.length}`}
        />

        <div className="grid items-center gap-16 pt-8 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Interactive Archive Folder with Fanned Floating Slips */}
          <div className="credentials-reveal flex flex-col items-center lg:col-span-5">
            <div
              onMouseEnter={() => setFolderHovered(true)}
              onMouseLeave={() => setFolderHovered(false)}
              className="relative mt-20 flex h-[220px] w-full max-w-[300px] items-end justify-center sm:mt-24"
            >
              {/* Folder Back Shell */}
              <div
                aria-hidden="true"
                className="absolute inset-x-3 bottom-2 h-[168px] rounded-t-2xl rounded-b-xl border border-white/[0.12] bg-[#080808]"
              >
                {/* Top Folder Tab */}
                <div className="absolute -top-3.5 left-4 h-4 w-24 rounded-t-lg border-t border-r border-l border-white/[0.12] bg-[#080808]" />
              </div>

              {/* Bright Inner Paper Sheet peeking inside folder */}
              <motion.div
                aria-hidden="true"
                animate={{
                  y: folderHovered ? -14 : -4,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="absolute inset-x-7 bottom-8 z-10 h-[132px] rounded-xl border border-white/25 bg-gradient-to-b from-[#EDEDED] via-[#B5B5B5] to-[#787878] shadow-inner"
              />

              {/* Floating Draggable/Clickable Credential Slips */}
              <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center pb-24">
                {CREDENTIALS.map((cred, idx) => {
                  const isActive = idx === activeIndex
                  const pose = folderHovered
                    ? SLIP_FANNED_OFFSETS[idx]
                    : SLIP_REST_OFFSETS[idx]

                  return (
                    <motion.button
                      key={cred.id}
                      type="button"
                      drag={!prefersReducedMotion}
                      dragSnapToOrigin
                      dragElastic={0.28}
                      whileHover={prefersReducedMotion ? undefined : { scale: 1.05, y: pose.y - 10 }}
                      whileDrag={{ scale: 1.06, zIndex: 40 }}
                      onClick={() => setActiveIndex(idx)}
                      animate={{
                        x: pose.x,
                        y: isActive ? pose.y - 7 : pose.y,
                        rotate: pose.rotate,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 240,
                        damping: 22,
                      }}
                      className={`pointer-events-auto absolute cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-[11px] font-medium whitespace-nowrap shadow-[0_10px_25px_rgba(0,0,0,0.65)] transition-colors focus:outline-none ${
                        isActive
                          ? 'z-30 border-[#EDEDED] bg-[#EDEDED] text-[#050505]'
                          : 'border-white/[0.16] bg-[#141414]/95 text-[#D4D4D4] hover:border-white/35 hover:text-white'
                      }`}
                    >
                      {cred.title}
                    </motion.button>
                  )
                })}
              </div>

              {/* Folder Front Flap */}
              <motion.div
                animate={{
                  rotateX: folderHovered && !prefersReducedMotion ? -14 : 0,
                }}
                transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                style={{ transformOrigin: 'bottom center' }}
                className="relative z-30 flex h-[134px] w-full flex-col items-center justify-center rounded-2xl border border-white/[0.14] bg-gradient-to-b from-[#171717] to-[#0B0B0B] px-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
              >
                <p className="font-serif text-2xl italic text-[#EDEDED]">
                  Credentials &amp; Licenses
                </p>
                <p className="mt-1 font-mono text-[9.5px] tracking-[0.2em] text-[#8E8E8E] uppercase">
                  0{CREDENTIALS.length} VERIFIED RECORDS
                </p>
              </motion.div>
            </div>

            <p className="mt-6 text-center font-mono text-[10.5px] tracking-[0.12em] text-[#787878]">
              Hover folder · drag or click floating slips
            </p>
          </div>

          {/* RIGHT: Credential Spotlight Display */}
          <div className="credentials-reveal lg:col-span-7">
            {/* Top Controls & Active Index Bar */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.14em] uppercase">
                <span className="text-[#EDEDED]">
                  {activeCred.index} / 0{CREDENTIALS.length}
                </span>
                <span className="text-[#525252]">·</span>
                <span className="text-[#D4D4D4]">{activeCred.domain}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  aria-label={isPaused ? 'Resume auto cycle' : 'Hold current credential'}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#050505] px-3 py-1 font-mono text-[10.5px] text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-[#EDEDED]"
                >
                  {isPaused ? (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Play</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Hold</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous credential"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.12] bg-[#050505] text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-[#EDEDED]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next credential"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.12] bg-[#050505] text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-[#EDEDED]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Progress Segmented Line */}
            <div className="mb-8 grid grid-cols-4 gap-2">
              {CREDENTIALS.map((cred, idx) => (
                <button
                  key={cred.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select ${cred.title}`}
                  className="group py-1 text-left focus:outline-none"
                >
                  <span
                    className={`block h-[2px] w-full transition-colors duration-300 ${
                      idx === activeIndex
                        ? 'bg-[#EDEDED]'
                        : 'bg-white/[0.1] group-hover:bg-white/25'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Active Credential Editorial Statement */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCred.id}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mb-3 font-serif text-3xl text-[#525252] select-none">“</p>

                <h3 className="mb-4 font-serif text-3xl leading-[1.15] font-normal italic text-[#EDEDED] sm:text-4xl">
                  {activeCred.title}
                </h3>

                <p className="mb-10 max-w-xl text-sm leading-relaxed text-[#8E8E8E] sm:text-[15px]">
                  Recognized credential issued by {activeCred.issuer}, validating foundational competency in {activeCred.domain.toLowerCase()}.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.15] bg-[#141414] font-mono text-xs font-medium text-[#EDEDED]">
                      {ISSUER_MONOGRAMS[activeCred.id] ?? activeCred.index}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#EDEDED]">
                        {activeCred.issuer}
                      </p>
                      <p className="text-xs text-[#8E8E8E]">{activeCred.domain}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <span className="hidden items-center gap-1.5 font-mono text-[10.5px] text-[#8A8A8A] sm:inline-flex">
                      <BadgeCheck className="h-3.5 w-3.5 text-[#D4D4D4]" />
                      Verified Credential
                    </span>

                    {activeCred.certificateUrl ? (
                      <a
                        href={activeCred.certificateUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1.5 border-b border-[#D4D4D4] pb-0.5 text-xs tracking-[0.12em] text-[#EDEDED] uppercase transition-colors hover:text-white"
                      >
                        <span>View Certificate</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedCred(activeCred)}
                        className="inline-flex items-center gap-1.5 border-b border-white/25 pb-0.5 text-xs tracking-[0.12em] text-[#D4D4D4] uppercase transition-colors hover:border-[#EDEDED] hover:text-white"
                      >
                        <span>View Certificate</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Certificate Preview Modal */}
      <AnimatePresence>
        {selectedCred && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCred(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="credential-modal-title"
              className="w-full max-w-2xl overflow-hidden rounded-lg border border-white/12 bg-[#0A0A0A]"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
                <h3 id="credential-modal-title" className="text-xs tracking-[0.18em] text-[#D4D4D4] uppercase">
                  {selectedCred.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedCred(null)}
                  aria-label="Close certificate preview"
                  className="flex h-8 w-8 items-center justify-center border border-white/12 text-[#8E8E8E] hover:border-[#D4D4D4] hover:text-[#EDEDED]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="h-72 w-full sm:h-80">
                <CertificatePreviewBody cred={selectedCred} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
