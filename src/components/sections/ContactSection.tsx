import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  RotateCcw,
  Send,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { PORTFOLIO_IDENTITY, SOCIAL_LINKS } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { ConfettiBurst } from '../ui/ConfettiBurst'
import { SocialIcon } from '../ui/SocialIcon'
import { TiltCard } from '../ui/TiltCard'

gsap.registerPlugin(ScrollTrigger)

const BURST_PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2
  const dist = 60 + (i % 3) * 32
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: i % 2 === 0 ? 5 : 3.5,
    rotate: i * 40,
  }
})

const CURRENT_YEAR = new Date().getFullYear()

const PROJECT_SCOPES = [
  'Full-Stack Web App',
  'UI/UX & Design',
  'Computer Vision / AI',
  'IoT & Robotics',
  'Internship / Role',
]

const TIMELINES = ['Immediate', '1–2 Months', '3+ Months', 'Flexible']

interface ContactSectionProps {
  onOpenResume: () => void
}

function ContactStarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = 0
    let lastTime = 0

    interface DustStar {
      x: number
      y: number
      r: number
      alpha: number
      twinkleSpeed: number
      phase: number
      vy: number
    }

    let stars: DustStar[] = []

    const init = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = parent.clientWidth
      height = parent.clientHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = width < 768 ? 36 : 75
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.4,
        alpha: 0.15 + Math.random() * 0.45,
        twinkleSpeed: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        vy: -3 - Math.random() * 6,
      }))
    }

    const draw = (time: number) => {
      if (lastTime === 0) lastTime = time
      const dt = Math.min((time - lastTime) / 1000, 0.05)
      lastTime = time

      ctx.clearRect(0, 0, width, height)
      const t = time * 0.001

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.y += s.vy * dt
          if (s.y < -6) {
            s.y = height + 6
            s.x = Math.random() * width
          }
        }

        const pulse = prefersReducedMotion
          ? 0.8
          : 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase)
        const a = s.alpha * pulse
        ctx.fillStyle = `rgba(237, 237, 237, ${a.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw)
      }
    }

    init()
    rafId = requestAnimationFrame(draw)

    window.addEventListener('resize', init, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', init)
    }
  }, [prefersReducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}

export function ContactSection({ onOpenResume }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [ticketTorn, setTicketTorn] = useState(false)
  const [burstTick, setBurstTick] = useState(0)
  const [confettiKey, setConfettiKey] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedBrief, setCopiedBrief] = useState(false)

  // Inquiry form state
  const [senderName, setSenderName] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [company, setCompany] = useState('')
  const [timeline, setTimeline] = useState('1–2 Months')
  const [scope, setScope] = useState('Full-Stack Web App')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.contact-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.8,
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

  const readinessCount =
    (senderName.trim() ? 1 : 0) +
    (senderEmail.trim() ? 1 : 0) +
    (scope ? 1 : 0) +
    (message.trim().length >= 8 ? 1 : 0)

  const handleCopyEmail = async () => {
    if (!PORTFOLIO_IDENTITY.email) return
    try {
      await navigator.clipboard.writeText(PORTFOLIO_IDENTITY.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      setCopiedEmail(false)
    }
  }

  const openInquiryModal = () => {
    setModalOpen(true)
    setConfettiKey((prev) => prev + 1)
  }

  const handleTearOpen = () => {
    setTicketTorn(true)
    setBurstTick((prev) => prev + 1)
    window.setTimeout(() => {
      openInquiryModal()
    }, 300)
  }

  const handleSubmitInquiry = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) return

    const formattedBody = [
      `Name: ${senderName.trim()}`,
      `Email: ${senderEmail.trim()}`,
      `Company / Team: ${company.trim() || 'Independent'}`,
      `Target Timeline: ${timeline}`,
      `Project Scope: ${scope}`,
      '',
      'Brief:',
      message.trim(),
    ].join('\n')

    if (PORTFOLIO_IDENTITY.email) {
      const subject = encodeURIComponent(`[Portfolio Inquiry] ${scope} — ${senderName.trim()}`)
      const body = encodeURIComponent(formattedBody)
      window.location.href = `mailto:${PORTFOLIO_IDENTITY.email}?subject=${subject}&body=${body}`
    } else {
      try {
        await navigator.clipboard.writeText(formattedBody)
        setCopiedBrief(true)
      } catch {
        setCopiedBrief(false)
      }
    }

    setSubmitted(true)
    setConfettiKey((prev) => prev + 1)
  }

  const resetForm = () => {
    setSubmitted(false)
    setCopiedBrief(false)
    setSenderName('')
    setSenderEmail('')
    setCompany('')
    setMessage('')
  }

  const marqueeText =
    "BUILDING THE FUTURE · LET'S CREATE SOMETHING MEANINGFUL · DESIGN & ENGINEERING · "

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="relative scroll-mt-24 overflow-hidden border-t border-white/[0.08] bg-[#050505] pt-0 pb-10"
    >
      {/* Top Giant Kinetic Serif Marquee */}
      <div className="overflow-hidden border-b border-white/[0.08] py-4 select-none">
        <div
          className={
            prefersReducedMotion
              ? 'flex justify-center whitespace-nowrap'
              : 'animate-banner-marquee flex w-max whitespace-nowrap'
          }
        >
          <span className="font-serif text-4xl tracking-[0.04em] text-[#EDEDED]/85 uppercase sm:text-6xl">
            {marqueeText}
          </span>
          {!prefersReducedMotion && (
            <span className="font-serif text-4xl tracking-[0.04em] text-[#EDEDED]/85 uppercase sm:text-6xl">
              {marqueeText}
            </span>
          )}
        </div>
      </div>

      {/* Starlight Dust Backdrop */}
      <div className="relative pt-24 pb-8 sm:pt-32">
        <ContactStarfieldCanvas />

        <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
          <p className="contact-reveal mb-4 font-mono text-[10.5px] tracking-[0.24em] text-[#8E8E8E] uppercase">
            READY TO COLLABORATE?
          </p>

          <h2 className="contact-reveal mx-auto max-w-3xl font-serif text-[clamp(2.5rem,5.8vw,4.75rem)] leading-[0.98] font-normal tracking-[-0.025em] text-[#EDEDED]">
            Let&apos;s create{' '}
            <span className="italic text-[#FFFFFF]">something meaningful.</span>
          </h2>

          <p className="contact-reveal mx-auto mt-4 max-w-md text-xs leading-relaxed text-[#8E8E8E] sm:text-sm">
            Interested in technology, creative development, or collaboration? Let&apos;s connect.
          </p>

          {/* Instruction Pill */}
          <div className="contact-reveal mt-7 inline-flex items-center rounded-full border border-white/[0.1] bg-[#0B0B0B]/85 px-4 py-1.5 font-mono text-[9.5px] tracking-[0.18em] text-[#8E8E8E] uppercase">
            ← DRAG &amp; TEAR THE STUB TO SEND A DIRECT MESSAGE
          </div>

          {/* Interactive Tearable Collaboration Ticket */}
          <div className="contact-reveal relative mt-9 flex flex-col items-center">
            {/* Monochrome Confetti Burst on Tear */}
            {burstTick > 0 && !prefersReducedMotion && (
              <div
                key={burstTick}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
              >
                {BURST_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      opacity: 0,
                      scale: 0.3,
                      rotate: p.rotate,
                    }}
                    transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                    style={{ width: p.size, height: p.size }}
                    className="absolute block rounded-[1px] bg-[#EDEDED]"
                  />
                ))}
              </div>
            )}

            <TiltCard maxTilt={5}>
              <div className="relative flex flex-col items-center sm:flex-row">
                {/* Main Left Pass Body */}
                <div className="relative flex h-[230px] w-[285px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.14] bg-gradient-to-br from-[#161616] via-[#0B0B0B] to-[#060606] p-5 text-left shadow-[0_24px_65px_rgba(0,0,0,0.85)] sm:rounded-r-none sm:border-r-0">
                  <div className="flex items-start justify-between font-mono text-[9px] tracking-[0.16em] text-[#8E8E8E] uppercase">
                    <div>
                      <p className="text-[#D4D4D4]">COLLECTION &apos;26</p>
                      <p>@YOGI-ELFINO</p>
                    </div>
                    <div className="text-right">
                      <p>IS · UIN IB</p>
                      <p>PADANG, ID</p>
                    </div>
                  </div>

                  {/* Animated Minimal Monochrome Geometric Artwork */}
                  <div className="my-auto flex items-center justify-center gap-5 py-2">
                    <motion.svg
                      viewBox="0 0 64 64"
                      animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                      transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                      className="h-14 w-14 opacity-85"
                      aria-hidden="true"
                    >
                      <circle cx="32" cy="32" r="20" fill="none" stroke="#D4D4D4" strokeWidth="4" strokeOpacity="0.65" strokeDasharray="88 38" />
                      <circle cx="32" cy="32" r="11" fill="none" stroke="#737373" strokeWidth="1.2" />
                    </motion.svg>
                    <motion.svg
                      viewBox="0 0 64 64"
                      animate={prefersReducedMotion ? undefined : { y: [-2, 2, -2] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      className="h-14 w-14 opacity-90"
                      aria-hidden="true"
                    >
                      <polygon points="32,8 54,24 46,52 18,52 10,24" fill="rgba(237,237,237,0.08)" stroke="#D4D4D4" strokeWidth="1.5" />
                      <line x1="32" y1="8" x2="32" y2="52" stroke="#8E8E8E" strokeOpacity="0.45" />
                      <line x1="10" y1="24" x2="54" y2="24" stroke="#8E8E8E" strokeOpacity="0.45" />
                    </motion.svg>
                  </div>

                  <div>
                    <p className="font-serif text-xl italic text-[#EDEDED]">
                      {PORTFOLIO_IDENTITY.name}
                    </p>
                    <div className="mt-1 flex items-center justify-between font-mono text-[8.5px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                      <span>PROJECT COLLABORATION PASS</span>
                      <span>PADANG · ID</span>
                    </div>
                  </div>
                </div>

                {/* Right Tearable Stub ("Admit One") */}
                <AnimatePresence>
                  {!ticketTorn && (
                    <motion.div
                      drag={!prefersReducedMotion ? 'x' : false}
                      dragConstraints={{ left: 0, right: 150 }}
                      dragElastic={0.18}
                      dragSnapToOrigin
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 65) {
                          handleTearOpen()
                        }
                      }}
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { x: [0, 3, 0], transition: { duration: 2.2, repeat: Infinity, repeatDelay: 1.8 } }
                      }
                      exit={{
                        x: 130,
                        y: 28,
                        rotate: 14,
                        opacity: 0,
                        transition: { duration: 0.34, ease: 'easeOut' },
                      }}
                      whileHover={prefersReducedMotion ? undefined : { x: 6, rotate: 1.5 }}
                      onClick={handleTearOpen}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          handleTearOpen()
                        }
                      }}
                      aria-label="Drag right or click to tear ticket stub and open message form"
                      className="relative flex h-[230px] w-[285px] cursor-grab flex-col justify-between rounded-2xl border border-t border-dashed border-white/[0.18] bg-gradient-to-b from-[#141414] to-[#080808] p-4 text-left shadow-[0_24px_65px_rgba(0,0,0,0.85)] active:cursor-grabbing sm:w-[148px] sm:rounded-l-none sm:border-t sm:border-l sm:border-t-white/[0.14] sm:border-l-dashed sm:border-l-white/25"
                    >
                    <div className="flex items-start justify-between">
                      <span className="font-mono text-[8.5px] tracking-[0.16em] text-[#8E8E8E] uppercase">
                        DIRECT
                        <br />
                        PASS
                      </span>
                      <span className="rounded border border-white/20 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-[#EDEDED] uppercase">
                        OPEN
                      </span>
                    </div>

                    <div>
                      <p className="font-serif text-xl italic text-[#EDEDED]">
                        Admit One
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-[#8E8E8E]">
                        Web, Vision &amp; IoT Systems
                      </p>
                    </div>

                    <div>
                      {/* Minimal barcode lines */}
                      <div aria-hidden="true" className="mb-2 flex h-4 items-end gap-[2px] opacity-55">
                        {[2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2].map((w, i) => (
                          <span
                            key={i}
                            style={{ width: `${w}px` }}
                            className="h-full bg-[#D4D4D4]"
                          />
                        ))}
                      </div>
                      <p className="font-mono text-[8.5px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                        ← Tear Stub · YE-26
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            </TiltCard>

            {/* Post-Tear Quick Controls */}
            {ticketTorn && (
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={openInquiryModal}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EDEDED] px-4 py-1.5 font-mono text-[11px] font-medium text-[#050505] transition-colors hover:bg-white"
                >
                  <span>Open Message Form</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTicketTorn(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] px-3.5 py-1.5 font-mono text-[11px] text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-[#EDEDED]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Restore Ticket</span>
                </button>
              </div>
            )}
          </div>

          {/* Primary Action Pills */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {PORTFOLIO_IDENTITY.email ? (
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0A0A0A] px-5 py-2.5 text-xs font-medium text-[#EDEDED] transition-colors hover:border-white/50 hover:bg-[#141414]"
              >
                <Mail className="h-3.5 w-3.5 text-[#D4D4D4]" />
                <span>{copiedEmail ? 'Email Copied' : PORTFOLIO_IDENTITY.email}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#8E8E8E]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={openInquiryModal}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0A0A0A] px-5 py-2.5 text-xs font-medium text-[#EDEDED] transition-colors hover:border-white/50 hover:bg-[#141414]"
              >
                <Mail className="h-3.5 w-3.5 text-[#D4D4D4]" />
                <span>Direct Contact</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#8E8E8E]" />
              </button>
            )}

            <button
              type="button"
              onClick={openInquiryModal}
              className="inline-flex items-center gap-2 rounded-full bg-[#EDEDED] px-5 py-2.5 text-xs font-semibold text-[#050505] transition-colors hover:bg-white"
            >
              <span>Send Interactive Message</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#080808] px-5 py-2.5 text-xs font-medium text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-[#EDEDED]"
            >
              <span>View Resume</span>
            </button>
          </div>
        </div>
      </div>

      {/* Minimal Bottom Footer Bar */}
      <div className="relative z-10 mx-auto mt-16 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/[0.08] px-5 pt-7 text-[11px] text-[#8E8E8E] sm:flex-row sm:px-8">
        <div className="flex flex-wrap items-center gap-5">
          {SOCIAL_LINKS.map((social) =>
            social.url ? (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#EDEDED]"
              >
                <SocialIcon id={social.id} className="h-3.5 w-3.5" />
                <span>{social.label}</span>
              </a>
            ) : (
              <button
                key={social.id}
                type="button"
                onClick={openInquiryModal}
                className="inline-flex items-center gap-1.5 text-[#787878] transition-colors hover:text-[#D4D4D4]"
              >
                <SocialIcon id={social.id} className="h-3.5 w-3.5" />
                <span>{social.label}</span>
              </button>
            )
          )}
        </div>

        <p className="font-mono text-[10.5px] tracking-[0.08em] text-[#8E8E8E]">
          Open for projects &amp; collaborations · © {CURRENT_YEAR} {PORTFOLIO_IDENTITY.name}
        </p>
      </div>

      {/* Screen-wide Confetti Burst on Modal Open & Inquiry Submit */}
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Direct Inquiry Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="inquiry-modal-title"
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/[0.14] bg-[#080808] p-6 sm:p-8"
            >
              <div className="grid gap-8 md:grid-cols-12">
                {/* Modal Left Column */}
                <div className="flex flex-col justify-between border-b border-white/[0.08] pb-6 md:col-span-5 md:border-r md:border-b-0 md:pr-7 md:pb-0">
                  <div>
                    <p className="mb-3 font-mono text-[10px] tracking-[0.2em] text-[#8E8E8E] uppercase">
                      DIRECT INQUIRY
                    </p>
                    <h3
                      id="inquiry-modal-title"
                      className="font-serif text-3xl leading-tight font-normal text-[#EDEDED] sm:text-4xl"
                    >
                      Start a <span className="italic text-[#FFFFFF]">conversation.</span>
                    </h3>
                    <p className="mt-4 text-xs leading-relaxed text-[#8E8E8E]">
                      Share your project goals, research collaboration, or engineering opportunities in Padang or remotely.
                    </p>

                    <div className="mt-6 space-y-2.5 text-xs text-[#D4D4D4]">
                      {PORTFOLIO_IDENTITY.email ? (
                        <div className="flex items-center justify-between gap-2 border-y border-white/[0.08] py-2.5">
                          <span className="truncate font-mono text-[11px]">
                            {PORTFOLIO_IDENTITY.email}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyEmail}
                            className="inline-flex shrink-0 items-center gap-1 text-[10.5px] text-[#8E8E8E] hover:text-white"
                          >
                            {copiedEmail ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            {copiedEmail ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      ) : (
                        <p className="border-y border-white/[0.08] py-2.5 font-mono text-[10.5px] text-[#8E8E8E]">
                          Email not yet set in src/data/portfolio.ts — submitting copies your formatted brief.
                        </p>
                      )}

                      <p className="flex items-center gap-2 text-[#8E8E8E]">
                        <MapPin className="h-3.5 w-3.5 text-[#D4D4D4]" />
                        <span>{PORTFOLIO_IDENTITY.locationFull}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-8">
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#8E8E8E] uppercase">
                      <span>BRIEF READINESS</span>
                      <span>0{readinessCount} / 04</span>
                    </div>
                    <div className="h-px w-full bg-white/[0.1]">
                      <div
                        style={{ width: `${(readinessCount / 4) * 100}%` }}
                        className="h-full bg-[#EDEDED] transition-all duration-300"
                      />
                    </div>
                  </div>
                </div>

                {/* Modal Right Form */}
                <div className="md:col-span-7">
                  <div className="mb-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      aria-label="Close inquiry modal"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] text-[#8E8E8E] transition-colors hover:border-white/30 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {submitted ? (
                    <div className="flex flex-col items-start justify-center py-8">
                      <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/[0.08] text-[#EDEDED]">
                        <Check className="h-5 w-5" />
                      </span>
                      <h4 className="font-serif text-3xl italic text-[#EDEDED]">
                        Inquiry prepared.
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-[#8E8E8E]">
                        {PORTFOLIO_IDENTITY.email
                          ? 'Your email client has been opened with the structured brief.'
                          : copiedBrief
                            ? 'Your structured inquiry brief has been copied to your clipboard.'
                            : 'Your inquiry brief is ready.'}
                      </p>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="mt-6 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] text-[#EDEDED] hover:border-white/40"
                      >
                        Prepare Another Note
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitInquiry} className="space-y-4 text-left">
                      <div className="grid gap-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                            Your Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder="Your name"
                            className="w-full rounded-lg border border-white/[0.12] bg-[#0D0D0D] px-3.5 py-2 text-xs text-[#EDEDED] placeholder:text-[#525252] focus:border-white/40 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            required
                            value={senderEmail}
                            onChange={(e) => setSenderEmail(e.target.value)}
                            placeholder="you@domain.com"
                            className="w-full rounded-lg border border-white/[0.12] bg-[#0D0D0D] px-3.5 py-2 text-xs text-[#EDEDED] placeholder:text-[#525252] focus:border-white/40 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                            Company / Team
                          </label>
                          <input
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Studio / Org / Personal"
                            className="w-full rounded-lg border border-white/[0.12] bg-[#0D0D0D] px-3.5 py-2 text-xs text-[#EDEDED] placeholder:text-[#525252] focus:border-white/40 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                            Target Timeline
                          </label>
                          <select
                            value={timeline}
                            onChange={(e) => setTimeline(e.target.value)}
                            className="w-full rounded-lg border border-white/[0.12] bg-[#0D0D0D] px-3 py-2 text-xs text-[#EDEDED] focus:border-white/40 focus:outline-none"
                          >
                            {TIMELINES.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block font-mono text-[10px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                          Project Scope
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {PROJECT_SCOPES.map((item) => {
                            const active = scope === item
                            return (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setScope(item)}
                                className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                                  active
                                    ? 'border-[#EDEDED] bg-[#EDEDED] font-medium text-[#050505]'
                                    : 'border-white/[0.12] bg-[#0D0D0D] text-[#8E8E8E] hover:border-white/30 hover:text-[#EDEDED]'
                                }`}
                              >
                                {item}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#8E8E8E] uppercase">
                          <label htmlFor="inquiry-brief">Project Brief / Message *</label>
                          <span>{message.length} / 1000</span>
                        </div>
                        <textarea
                          id="inquiry-brief"
                          required
                          maxLength={1000}
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share what you are building, key deliverables, or collaboration details..."
                          className="w-full resize-none rounded-lg border border-white/[0.12] bg-[#0D0D0D] px-3.5 py-2.5 text-xs leading-relaxed text-[#EDEDED] placeholder:text-[#525252] focus:border-white/40 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="font-mono text-[10px] text-[#787878]">
                          * Required fields
                        </span>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 rounded-full bg-[#EDEDED] px-5 py-2 text-xs font-semibold text-[#050505] transition-colors hover:bg-white"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Send Inquiry</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  )
}
