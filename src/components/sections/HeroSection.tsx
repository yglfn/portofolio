import gsap from 'gsap'
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { PORTFOLIO_IDENTITY, SOCIAL_LINKS } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'
import { LanyardCard } from '../ui/LanyardCard'
import { MagneticButton } from '../ui/MagneticButton'
import { SocialIcon } from '../ui/SocialIcon'
import { MatrixRain } from '../visuals/MatrixRain'

const HERO_ROLES = [
  'Developer & Technology Explorer',
  ...PORTFOLIO_IDENTITY.roles,
]

interface HeroSectionProps {
  introReady?: boolean
}

export function HeroSection({ introReady = true }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [roleIndex, setRoleIndex] = useState(0)

  const hasPlayedIntroRef = useRef(false)
  const { prefersReducedMotion } = usePortfolioPreferences()

  // Cycle rotating role highlight in Hero subtitle
  useEffect(() => {
    if (!introReady) return
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % HERO_ROLES.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [introReady])

  // GSAP entrance reveal coordinated with Preloader completion
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !introReady || hasPlayedIntroRef.current) return
    hasPlayedIntroRef.current = true

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-meta', { y: 14, opacity: 0, duration: 0.55, stagger: 0.06 })
        .from('.hero-title-line', { y: 30, opacity: 0, duration: 0.8 }, '-=0.35')
        .from('.hero-copy', { y: 16, opacity: 0, duration: 0.6, stagger: 0.07 }, '-=0.45')
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion, introReady])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#050505] pt-24 pb-8 sm:pt-28 sm:pb-10"
    >
      {/* Full-Screen Interactive Monochrome Matrix Digital Rain */}
      <MatrixRain />

      {/* Subtle radial monochrome glow + CRT scanlines + soft vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_73%_47%,rgba(163,163,163,0.11),rgba(115,115,115,0.03)_38%,transparent_66%)]"
      />
      <div aria-hidden="true" className="crt-scanlines pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_54%,rgba(5,5,5,0.8)_100%)]"
      />

      {/* Tiny decorative technical coordinates & system status */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-22 right-8 hidden items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-[#525252] uppercase lg:flex"
      >
        <span className="inline-flex items-center gap-1.5 text-[#8A8A8A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4D4D4]" />
          SYS // ONLINE
        </span>
        <span>·</span>
        <span>{PORTFOLIO_IDENTITY.coordinates}</span>
      </div>

      {/* Main Editorial Hero Grid */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7">
          <p className="hero-meta mb-4 font-mono text-[11px] tracking-[0.22em] text-[#D4D4D4] uppercase">
            COLLECTION / 2026 / YOGI ELFINO
          </p>

          <h1 className="hero-title-line phosphor-soft mb-4 font-serif text-[clamp(3.2rem,7.1vw,6.2rem)] leading-[0.95] font-normal italic tracking-[-0.025em] text-[#EDEDED]">
            Yogi Elfino
          </h1>

          {/* Animated Rotating Professional Title with Clear Monochrome Highlight */}
          <div className="hero-copy mb-5 flex flex-wrap items-baseline gap-x-2.5 gap-y-2 font-serif text-xl leading-snug text-[#8E8E8E] sm:text-[1.65rem]">
            <span className="relative inline-flex min-h-[1.55em] items-center overflow-hidden rounded-lg border border-white/25 bg-white/[0.08] px-3 py-0.5 shadow-[0_0_24px_rgba(255,255,255,0.06)]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={HERO_ROLES[roleIndex]}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block italic font-medium text-[#EDEDED]"
                >
                  {HERO_ROLES[roleIndex]}
                </motion.span>
              </AnimatePresence>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 bottom-0 left-2.5 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFFFFF]/80 to-transparent"
              />
            </span>
            <span className="text-[#8E8E8E]">based in {PORTFOLIO_IDENTITY.locationShort}.</span>
          </div>

          <p className="hero-copy mb-8 max-w-xl text-[14.5px] leading-relaxed text-[#8E8E8E] sm:text-[15.5px]">
            {PORTFOLIO_IDENTITY.shortIntro}
          </p>

          <div className="hero-copy mb-8 flex flex-wrap items-center gap-3">
            <MagneticButton
              href="#work"
              onClick={() => scrollTo('work')}
              className="inline-flex items-center gap-2 rounded-full bg-[#EDEDED] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#050505] transition-colors hover:bg-[#FFFFFF]"
            >
              <span>View Works</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>

            <MagneticButton
              href="#tech-stack"
              onClick={() => scrollTo('tech-stack')}
              className="inline-flex items-center gap-2 rounded-full border border-[#525252]/65 bg-[#0A0A0A]/80 px-5 py-2.5 text-xs font-medium tracking-wide text-[#EDEDED] backdrop-blur-sm transition-colors hover:border-[#D4D4D4] hover:bg-[#161616]"
            >
              <span>Explore Tech Stack</span>
            </MagneticButton>

            <MagneticButton
              href="#contact"
              onClick={() => scrollTo('contact')}
              className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-[#0A0A0A]/70 px-5 py-2.5 text-xs font-medium tracking-wide text-[#8E8E8E] backdrop-blur-sm transition-colors hover:border-[#8A8A8A]/70 hover:text-[#EDEDED]"
            >
              <span>Reach Out</span>
            </MagneticButton>
          </div>

          <div className="hero-meta flex flex-wrap items-center gap-5 border-t border-[#525252]/25 pt-5">
            {SOCIAL_LINKS.map((social) =>
              social.url ? (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-[#8E8E8E] transition-colors hover:text-[#FFFFFF]"
                >
                  <SocialIcon id={social.id} />
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              ) : (
                <a
                  key={social.id}
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollTo('contact')
                  }}
                  title={`${social.label} link pending configuration`}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-[#787878] transition-colors hover:text-[#D4D4D4]"
                >
                  <SocialIcon id={social.id} />
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-50" />
                </a>
              )
            )}

            <span className="hidden text-[#525252]/50 sm:inline">·</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-wider text-[#8A8A8A]">
              <MapPin className="h-3 w-3" />
              {PORTFOLIO_IDENTITY.locationFull}
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: Hanging Interactive Lanyard ID Card */}
        <div className="flex justify-center lg:col-span-5 lg:self-start lg:-mt-8">
          <LanyardCard introReady={introReady} />
        </div>
      </div>

      {/* Centered Minimal Scroll Indicator at Bottom */}
      <div className="relative z-10 mx-auto mt-8 flex w-full max-w-7xl justify-center px-5 sm:px-8">
        <button
          type="button"
          onClick={() => scrollTo('work')}
          className="group flex flex-col items-center gap-1.5 font-mono text-[10px] tracking-[0.28em] text-[#8A8A8A] uppercase transition-colors hover:text-[#FFFFFF]"
        >
          <span>SCROLL</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#D4D4D4]" />
        </button>
      </div>
    </section>
  )
}
