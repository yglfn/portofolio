import { useEffect, useRef } from 'react'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

interface ConfettiBurstProps {
  triggerKey: number
}

interface ConfettiPiece {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rotation: number
  vRot: number
  color: string
  alpha: number
  shape: 'rect' | 'diamond'
}

const MONO_CONFETTI_COLORS = [
  '#FFFFFF',
  '#EDEDED',
  '#D4D4D4',
  '#A3A3A3',
  '#737373',
]

export function ConfettiBurst({ triggerKey }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    if (triggerKey <= 0 || prefersReducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const originX = width * 0.5
    const originY = height * 0.48
    const count = width < 768 ? 36 : 64

    const pieces: ConfettiPiece[] = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45
      const speed = 190 + Math.random() * 420
      return {
        x: originX + (Math.random() - 0.5) * 32,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 140,
        w: 4 + Math.random() * 6,
        h: 3 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        color: MONO_CONFETTI_COLORS[i % MONO_CONFETTI_COLORS.length],
        alpha: 0.95,
        shape: i % 3 === 0 ? 'diamond' : 'rect',
      }
    })

    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04)
      lastTime = now
      elapsed += dt

      ctx.clearRect(0, 0, width, height)

      let aliveCount = 0
      for (const p of pieces) {
        p.vy += 680 * dt // gravity
        p.vx *= Math.exp(-1.9 * dt) // air drag
        p.vy *= Math.exp(-0.9 * dt)
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rotation += p.vRot * dt

        if (elapsed > 0.55) {
          p.alpha = Math.max(0, p.alpha - dt * 1.15)
        }

        if (p.alpha <= 0.01 || p.y > height + 40) continue
        aliveCount += 1

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color

        if (p.shape === 'diamond') {
          ctx.beginPath()
          ctx.moveTo(0, -p.h)
          ctx.lineTo(p.w * 0.7, 0)
          ctx.lineTo(0, p.h)
          ctx.lineTo(-p.w * 0.7, 0)
          ctx.closePath()
          ctx.fill()
        } else {
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h)
        }
        ctx.restore()
      }

      if (aliveCount > 0 && elapsed < 2.2) {
        rafId = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, width, height)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      ctx.clearRect(0, 0, width, height)
    }
  }, [triggerKey, prefersReducedMotion])

  if (prefersReducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  )
}
