import { useEffect, useRef } from 'react'

interface StarStreak {
  x: number
  y: number
  baseSpeed: number
  baseLength: number
  width: number
  alpha: number
  hasBrightHead: boolean
}

interface FallingStarsCanvasProps {
  className?: string
}

export function FallingStarsCanvas({ className = '' }: FallingStarsCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReducedMotion = motionQuery.matches

    let width = 0
    let height = 0
    let rafId = 0
    let lastTimestamp = 0
    let isPaused = document.visibilityState === 'hidden'
    let lastScrollY = window.scrollY
    let scrollBoost = 0
    let stars: StarStreak[] = []

    const buildStars = (w: number, h: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, w)
      height = Math.max(1, h)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const isMobile = width < 768
      const count = isMobile ? 24 : 52
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * (h + 360) - 180,
        baseSpeed: 32 + Math.random() * 64,
        baseLength: 120 + Math.random() * 230,
        width: Math.random() > 0.72 ? 1.45 : 0.95,
        alpha: 0.22 + Math.random() * 0.45,
        hasBrightHead: Math.random() > 0.3,
      }))
    }

    const syncDimensions = () => {
      const rect = container.getBoundingClientRect()
      const nextW = Math.round(rect.width || container.clientWidth)
      const nextH = Math.round(rect.height || container.clientHeight)
      if (nextW !== width || nextH !== height) {
        buildStars(nextW, nextH)
      }
    }

    const handleScroll = () => {
      if (prefersReducedMotion) return
      const currentY = window.scrollY
      const delta = Math.abs(currentY - lastScrollY)
      lastScrollY = currentY
      scrollBoost = Math.min(18, scrollBoost + delta * 0.16)
    }

    const render = (timestamp: number) => {
      if (isPaused) return

      if (lastTimestamp === 0) lastTimestamp = timestamp
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05)
      lastTimestamp = timestamp

      // Smooth exponential decay of scroll boost back to calm drift
      scrollBoost *= Math.exp(-5.2 * dt)
      if (scrollBoost < 0.02) scrollBoost = 0

      ctx.clearRect(0, 0, width, height)

      const speedFactor = prefersReducedMotion ? 0 : 1 + scrollBoost * 0.9
      const lengthFactor = prefersReducedMotion ? 1 : 1 + scrollBoost * 0.22

      for (const star of stars) {
        if (!prefersReducedMotion) {
          star.y += star.baseSpeed * speedFactor * dt
          if (star.y - star.baseLength * lengthFactor > height + 40) {
            star.y = -20 - Math.random() * 140
            star.x = Math.random() * width
          }
        }

        const trailLen = star.baseLength * lengthFactor
        const topY = star.y - trailLen
        const dynamicAlpha = Math.min(0.85, star.alpha + scrollBoost * 0.025)

        const grad = ctx.createLinearGradient(star.x, topY, star.x, star.y)
        grad.addColorStop(0, 'rgba(212, 212, 212, 0)')
        grad.addColorStop(0.65, `rgba(163, 163, 163, ${(dynamicAlpha * 0.45).toFixed(3)})`)
        grad.addColorStop(1, `rgba(245, 245, 245, ${dynamicAlpha.toFixed(3)})`)

        ctx.strokeStyle = grad
        ctx.lineWidth = star.width
        ctx.beginPath()
        ctx.moveTo(star.x, topY)
        ctx.lineTo(star.x, star.y)
        ctx.stroke()

        // Pin-point star head
        if (star.hasBrightHead) {
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, dynamicAlpha * 1.35).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(star.x, star.y, star.width * 1.25, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render)
      }
    }

    const handleVisibility = () => {
      isPaused = document.visibilityState === 'hidden'
      if (isPaused) {
        cancelAnimationFrame(rafId)
        lastTimestamp = 0
      } else if (!prefersReducedMotion) {
        lastTimestamp = 0
        rafId = requestAnimationFrame(render)
      }
    }

    const handleMotionChange = () => {
      prefersReducedMotion = motionQuery.matches
      if (prefersReducedMotion) {
        cancelAnimationFrame(rafId)
        render(performance.now())
      } else {
        lastTimestamp = 0
        rafId = requestAnimationFrame(render)
      }
    }

    syncDimensions()
    if (prefersReducedMotion) {
      render(performance.now())
    } else if (!isPaused) {
      rafId = requestAnimationFrame(render)
    }

    const resizeObserver = new ResizeObserver(syncDimensions)
    resizeObserver.observe(container)

    window.addEventListener('resize', syncDimensions, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    motionQuery.addEventListener('change', handleMotionChange)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      window.removeEventListener('resize', syncDimensions)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('visibilitychange', handleVisibility)
      motionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
