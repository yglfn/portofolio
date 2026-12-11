import gsap from 'gsap'
import { useCallback, useEffect, useRef, useState } from 'react'
import { PORTFOLIO_IDENTITY } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

interface PreloaderProps {
  onComplete: () => void
}

const PHRASES = [
  'Ideas become experiences.',
  'Design meets technology.',
  'Building something meaningful.',
]

const SPARSE_CHARS = '01{}[]()<>/;:=+*ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function formatCounter(value: number): string {
  return String(Math.min(100, Math.max(0, Math.round(value)))).padStart(3, '0')
}

export function Preloader({ onComplete }: PreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phraseRef = useRef<HTMLParagraphElement>(null)
  const lineFillRef = useRef<HTMLDivElement>(null)

  const [displayPercent, setDisplayPercent] = useState(0)
  const [phraseIndex, setPhraseIndex] = useState(0)
  const [isExiting, setIsExiting] = useState(false)

  const hasFinishedRef = useRef(false)
  const progressProxyRef = useRef({ value: 0 })
  const progressTweenRef = useRef<gsap.core.Tween | null>(null)
  const exitTimelineRef = useRef<gsap.core.Timeline | null>(null)

  const { prefersReducedMotion } = usePortfolioPreferences()

  const triggerExit = useCallback(
    (immediate = false) => {
      if (hasFinishedRef.current) return
      hasFinishedRef.current = true
      setIsExiting(true)

      progressTweenRef.current?.kill()
      exitTimelineRef.current?.kill()

      const overlay = overlayRef.current
      if (!overlay) {
        onComplete()
        return
      }

      if (prefersReducedMotion) {
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out',
          onComplete,
        })
        return
      }

      const tl = gsap.timeline({ onComplete })
      exitTimelineRef.current = tl

      if (!immediate && phraseRef.current) {
        tl.to(phraseRef.current, {
          opacity: 0,
          y: -6,
          duration: 0.35,
          ease: 'power2.inOut',
        })
      }

      tl.to(
        overlay,
        {
          opacity: 0,
          duration: immediate ? 0.35 : 0.65,
          ease: 'power2.inOut',
        },
        immediate ? 0 : '-=0.1'
      )
    },
    [onComplete, prefersReducedMotion]
  )

  const handleSkip = () => {
    setDisplayPercent(100)
    if (lineFillRef.current) {
      lineFillRef.current.style.transform = 'scaleX(1)'
    }
    triggerExit(true)
  }

  // Ultra-sparse, barely visible soft muted green Matrix rain
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = 0
    let lastTime = 0

    interface SparseStream {
      x: number
      y: number
      speed: number
      trail: number
      seed: number
      alphaScale: number
    }

    let streams: SparseStream[] = []

    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const isMobile = width < 768
      const step = isMobile ? 54 : 44
      const cols = Math.ceil(width / step)
      streams = []

      for (let i = 0; i < cols; i++) {
        // Very sparse: ~22% of columns active so negative space dominates
        if (Math.random() > 0.22) continue
        streams.push({
          x: i * step + step * 0.5,
          y: Math.random() * height,
          speed: 24 + Math.random() * 26,
          trail: 6 + Math.floor(Math.random() * 5),
          seed: Math.floor(Math.random() * 500),
          alphaScale: 0.07 + Math.random() * 0.06,
        })
      }
    }

    const draw = (time: number) => {
      if (lastTime === 0) lastTime = time
      const dt = Math.min((time - lastTime) / 1000, 0.05)
      lastTime = time

      ctx.clearRect(0, 0, width, height)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '400 10.5px "JetBrains Mono", monospace'

      const speedFactor = prefersReducedMotion ? 0.35 : 1
      const lineStep = 16

      for (const s of streams) {
        s.y += s.speed * speedFactor * dt
        if (s.y - s.trail * lineStep > height) {
          s.y = -lineStep * 2
        }

        for (let i = 0; i < s.trail; i++) {
          const cy = s.y - i * lineStep
          if (cy < -16 || cy > height + 16) continue
          const falloff = Math.pow(1 - i / s.trail, 1.5)
          const alpha = falloff * s.alphaScale
          if (alpha < 0.01) continue

          const glyph =
            SPARSE_CHARS[
              (s.seed + i * 3 + Math.floor((time / 480) * speedFactor)) % SPARSE_CHARS.length
            ]
          ctx.fillStyle =
            i === 0
              ? `rgba(212, 212, 212, ${(alpha * 1.15).toFixed(3)})`
              : `rgba(115, 115, 115, ${alpha.toFixed(3)})`
          ctx.fillText(glyph, s.x, cy)
        }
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

  // Real asset readiness tracking + quiet editorial GSAP pacing
  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return

    const introCtx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from('.editorial-meta', {
          opacity: 0,
          y: 8,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
        })
      }
    }, overlay)

    let cancelled = false
    const startTime = performance.now()
    const minDisplayMs = prefersReducedMotion ? 450 : 1750

    let readiness = {
      dom: document.readyState === 'complete',
      fonts: false,
      portrait: false,
    }

    const animateProgressTo = (target: number, duration = 0.45, onDone?: () => void) => {
      if (cancelled || hasFinishedRef.current) return
      progressTweenRef.current?.kill()
      progressTweenRef.current = gsap.to(progressProxyRef.current, {
        value: target,
        duration: prefersReducedMotion ? 0.2 : duration,
        ease: 'power2.out',
        onUpdate: () => {
          const val = progressProxyRef.current.value
          setDisplayPercent(Math.round(val))
          if (lineFillRef.current) {
            lineFillRef.current.style.transform = `scaleX(${Math.min(1, val / 100).toFixed(4)})`
          }
        },
        onComplete: onDone,
      })
    }

    const evaluateProgress = () => {
      if (cancelled || hasFinishedRef.current) return
      const score =
        12 +
        (readiness.dom ? 30 : 0) +
        (readiness.fonts ? 30 : 0) +
        (readiness.portrait ? 28 : 0)

      if (readiness.dom && readiness.fonts && readiness.portrait) {
        const elapsed = performance.now() - startTime
        const remainingWait = Math.max(0, minDisplayMs - elapsed)
        if (remainingWait > 140) {
          animateProgressTo(94, remainingWait / 1000, () => {
            animateProgressTo(100, 0.28, () => triggerExit(false))
          })
        } else {
          animateProgressTo(100, 0.3, () => triggerExit(false))
        }
      } else {
        animateProgressTo(Math.min(92, score), 0.45)
      }
    }

    const onWindowLoad = () => {
      readiness.dom = true
      evaluateProgress()
    }
    if (!readiness.dom) {
      window.addEventListener('load', onWindowLoad, { once: true })
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) {
            readiness.fonts = true
            evaluateProgress()
          }
        })
        .catch(() => {
          if (!cancelled) {
            readiness.fonts = true
            evaluateProgress()
          }
        })
    } else {
      readiness.fonts = true
    }

    const probeImg = new Image()
    const markPortraitDone = () => {
      if (!cancelled && !readiness.portrait) {
        readiness.portrait = true
        evaluateProgress()
      }
    }
    probeImg.onload = markPortraitDone
    probeImg.onerror = markPortraitDone
    probeImg.src = PORTFOLIO_IDENTITY.portraitPath

    const safetyTimer = window.setTimeout(() => {
      readiness = { dom: true, fonts: true, portrait: true }
      evaluateProgress()
    }, 2450)

    evaluateProgress()

    const phraseInterval = prefersReducedMotion
      ? 0
      : window.setInterval(() => {
          setPhraseIndex((prev) => (prev < PHRASES.length - 1 ? prev + 1 : prev))
        }, 620)

    return () => {
      cancelled = true
      introCtx.revert()
      progressTweenRef.current?.kill()
      exitTimelineRef.current?.kill()
      window.removeEventListener('load', onWindowLoad)
      window.clearTimeout(safetyTimer)
      if (phraseInterval) window.clearInterval(phraseInterval)
    }
  }, [prefersReducedMotion, triggerExit])

  // Subtle opacity + slight vertical phrase transition
  useEffect(() => {
    if (prefersReducedMotion || !phraseRef.current) return
    gsap.fromTo(
      phraseRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.48, ease: 'power2.out' }
    )
  }, [phraseIndex, prefersReducedMotion])

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#050505] text-[#EDEDED] ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Extremely subtle sparse Matrix Rain */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Gentle film grain only — no glow blurs, cards, or gradients */}
      <div aria-hidden="true" className="grain-overlay pointer-events-none absolute inset-0" />

      {/* Main padded editorial stage */}
      <div className="relative z-10 flex flex-1 flex-col justify-between px-6 pt-7 pb-6 sm:px-10 sm:pt-9 sm:pb-8">
        {/* TOP ROW */}
        <header className="editorial-meta flex items-baseline justify-between gap-4">
          <p className="font-sans text-[11px] font-medium tracking-[0.22em] text-[#EDEDED]/90 uppercase">
            YOGI ELFINO
          </p>
          <p className="font-sans text-[11px] font-normal tracking-[0.2em] text-[#8E8E8E] uppercase">
            PORTFOLIO / 2026
          </p>
        </header>

        {/* CENTER: Quiet Italic Serif Sequence */}
        <div className="mx-auto my-auto max-w-4xl px-2 text-center">
          <p
            ref={phraseRef}
            className="font-serif text-[clamp(2.25rem,5.5vw,4.75rem)] leading-[1.08] font-normal italic tracking-[-0.02em] text-[#EDEDED]"
          >
            {PHRASES[phraseIndex]}
          </p>
        </div>

        {/* BOTTOM ROW */}
        <footer className="editorial-meta flex items-end justify-between gap-6">
          <button
            type="button"
            onClick={handleSkip}
            className="pb-1 font-sans text-[11px] tracking-[0.18em] text-[#8E8E8E] uppercase transition-colors duration-200 hover:text-[#EDEDED] focus:outline-none focus-visible:text-[#EDEDED] focus-visible:underline"
          >
            Skip Intro
          </button>

          <span
            aria-live="polite"
            className="font-serif text-[clamp(3.25rem,7vw,5.75rem)] leading-[0.86] font-normal tracking-[-0.03em] text-[#EDEDED] tabular-nums"
          >
            {formatCounter(displayPercent)}
          </span>
        </footer>
      </div>

      {/* BOTTOM EDGE: Razor-thin 1px solid #D4D4D4 progress line */}
      <div className="relative z-10 h-px w-full bg-white/[0.08]">
        <div
          ref={lineFillRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full w-full origin-left bg-[#D4D4D4] will-change-transform"
        />
      </div>
    </div>
  )
}
