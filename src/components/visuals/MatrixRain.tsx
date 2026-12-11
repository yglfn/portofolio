import { useEffect, useRef } from 'react'

const MATRIX_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/;:=+*#$%&@|~^λΔ∑01'

interface ColumnStream {
  x: number
  y: number
  speed: number
  fontSize: number
  rowHeight: number
  trailLength: number
  baseOpacity: number
  isHighlightStream: boolean
  chars: string[]
  mutationTimer: number
  mutationInterval: number
}

interface AmbientParticle {
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  behavior: 'attract' | 'repel'
  driftPhase: number
  driftSpeed: number
  energy: number
}

interface TrailParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  life: number
  maxLife: number
  bright: boolean
}

interface RippleWave {
  x: number
  y: number
  radius: number
  maxRadius: number
  speed: number
  alpha: number
  maxAlpha: number
  isClickPulse: boolean
}

interface WakeNode {
  x: number
  y: number
  life: number
  maxLife: number
}

interface MatrixRainProps {
  className?: string
}

function randomChar(): string {
  return MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]
}

export function MatrixRain({ className = '' }: MatrixRainProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)')

    let prefersReducedMotion = motionQuery.matches
    let isCoarsePointer = coarsePointerQuery.matches

    let width = 0
    let height = 0
    let rafId = 0
    let lastTimestamp = 0
    let elapsed = 0
    let isPaused = document.visibilityState === 'hidden'

    let streams: ColumnStream[] = []
    let ambientParticles: AmbientParticle[] = []
    const trailParticles: TrailParticle[] = []
    const ripples: RippleWave[] = []
    const wakeNodes: WakeNode[] = []

    const rawPointer = { x: -999, y: -999, active: false }
    const smoothPointer = { x: -999, y: -999 }
    let pointerAlpha = 0
    let lastMoveRipplePos = { x: -999, y: -999, time: 0 }
    let lastTrailPos = { x: -999, y: -999 }

    const MAX_TRAIL_PARTICLES = 56
    const MAX_RIPPLES = 10
    const MAX_WAKE_NODES = 16

    const buildScene = (containerWidth: number, containerHeight: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, containerWidth)
      height = Math.max(1, containerHeight)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const isMobile = width < 768
      // Hundreds of subtle falling characters across the full screen
      const columnSpacing = isMobile ? 24 : 18
      const activeRatio = isMobile ? 0.65 : 0.84
      const totalCols = Math.ceil(width / columnSpacing)

      streams = []
      for (let i = 0; i < totalCols; i++) {
        if (Math.random() > activeRatio) continue

        // 3 depth tiers: faint ambient, mid-soft, and occasional crisp foreground
        const tierRand = Math.random()
        const tier = tierRand > 0.78 ? 2 : tierRand > 0.35 ? 1 : 0
        const fontSize = tier === 2 ? 13 : tier === 1 ? 11.5 : 10
        const rowHeight = fontSize * 1.48
        const trailLength =
          tier === 2
            ? 14 + Math.floor(Math.random() * 10)
            : tier === 1
              ? 12 + Math.floor(Math.random() * 8)
              : 10 + Math.floor(Math.random() * 8)
        const speed =
          tier === 2
            ? 74 + Math.random() * 58
            : tier === 1
              ? 48 + Math.random() * 38
              : 28 + Math.random() * 24

        // Many characters barely visible (0.18-0.35 scale), selective highlights
        const baseOpacity = tier === 2 ? 0.85 : tier === 1 ? 0.52 : 0.28

        const chars: string[] = []
        for (let c = 0; c < trailLength; c++) {
          chars.push(randomChar())
        }

        streams.push({
          x: i * columnSpacing + columnSpacing * 0.5,
          y: Math.random() * (height + trailLength * rowHeight) - trailLength * rowHeight * 0.4,
          speed,
          fontSize,
          rowHeight,
          trailLength,
          baseOpacity,
          isHighlightStream: tier === 2 && Math.random() > 0.58,
          chars,
          mutationTimer: Math.random() * 0.25,
          mutationInterval: 0.08 + Math.random() * 0.16,
        })
      }

      const particleCount = isMobile ? 12 : 30
      ambientParticles = []
      for (let i = 0; i < particleCount; i++) {
        const homeX = Math.random() * width
        const homeY = Math.random() * height
        ambientParticles.push({
          homeX,
          homeY,
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          radius: 1.0 + Math.random() * 1.2,
          behavior: i % 2 === 0 ? 'attract' : 'repel',
          driftPhase: Math.random() * Math.PI * 2,
          driftSpeed: 0.32 + Math.random() * 0.4,
          energy: 0,
        })
      }
    }

    const syncDimensions = () => {
      const rect = container.getBoundingClientRect()
      const nextWidth = Math.round(rect.width || container.clientWidth)
      const nextHeight = Math.round(rect.height || container.clientHeight)
      if (nextWidth !== width || nextHeight !== height) {
        buildScene(nextWidth, nextHeight)
      }
    }

    const toLocalCoords = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect()
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
        inside:
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom,
      }
    }

    const spawnRipple = (x: number, y: number, isClickPulse: boolean) => {
      if (prefersReducedMotion) return
      if (ripples.length >= MAX_RIPPLES) ripples.shift()

      ripples.push({
        x,
        y,
        radius: isClickPulse ? 8 : 4,
        maxRadius: isClickPulse ? 240 : 108,
        speed: isClickPulse ? 240 : 145,
        alpha: isClickPulse ? 0.34 : 0.14,
        maxAlpha: isClickPulse ? 0.34 : 0.14,
        isClickPulse,
      })

      if (isClickPulse) {
        for (const p of ambientParticles) {
          const dist = Math.hypot(p.x - x, p.y - y)
          if (dist < 240) {
            const impulse = (1 - dist / 240) * 0.95
            p.energy = Math.min(1, p.energy + impulse)
            const angle = Math.atan2(p.y - y, p.x - x)
            p.vx += Math.cos(angle) * impulse * 52
            p.vy += Math.sin(angle) * impulse * 52
          }
        }
      }
    }

    const spawnTrailParticles = (x: number, y: number, dx: number, dy: number) => {
      if (prefersReducedMotion || isCoarsePointer || width < 768) return

      const speedMag = Math.hypot(dx, dy)
      const count = speedMag > 26 && Math.random() > 0.58 ? 3 : 1

      for (let i = 0; i < count; i++) {
        if (trailParticles.length >= MAX_TRAIL_PARTICLES) {
          trailParticles.shift()
        }
        const jitterAngle = Math.random() * Math.PI * 2
        const jitterSpeed = 8 + Math.random() * 20
        trailParticles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: dx * 0.16 + Math.cos(jitterAngle) * jitterSpeed,
          vy: dy * 0.16 + Math.sin(jitterAngle) * jitterSpeed - 5,
          radius: 0.9 + Math.random() * 1.4,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.4,
          bright: Math.random() > 0.72,
        })
      }
    }

    const pushWakeNode = (x: number, y: number) => {
      if (prefersReducedMotion) return
      if (wakeNodes.length >= MAX_WAKE_NODES) wakeNodes.shift()
      wakeNodes.push({ x, y, life: 0, maxLife: 0.65 })
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isCoarsePointer || prefersReducedMotion) return
      const { x, y, inside } = toLocalCoords(e.clientX, e.clientY)
      if (!inside) {
        rawPointer.active = false
        return
      }

      if (!rawPointer.active) {
        smoothPointer.x = x
        smoothPointer.y = y
        lastTrailPos = { x, y }
      }

      rawPointer.x = x
      rawPointer.y = y
      rawPointer.active = true

      const dx = x - lastTrailPos.x
      const dy = y - lastTrailPos.y
      if (Math.hypot(dx, dy) >= 6) {
        spawnTrailParticles(x, y, dx, dy)
        pushWakeNode(x, y)
        lastTrailPos = { x, y }
      }

      const now = performance.now()
      const moveDist = Math.hypot(x - lastMoveRipplePos.x, y - lastMoveRipplePos.y)
      if (moveDist > 48 && now - lastMoveRipplePos.time > 115) {
        spawnRipple(x, y, false)
        lastMoveRipplePos = { x, y, time: now }
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      if (prefersReducedMotion) return
      const { x, y, inside } = toLocalCoords(e.clientX, e.clientY)
      if (!inside) return
      spawnRipple(x, y, true)
    }

    const handleMouseLeave = () => {
      rawPointer.active = false
    }

    const handleTouchStart = (e: TouchEvent) => {
      if (prefersReducedMotion || e.touches.length === 0) return
      const touch = e.touches[0]
      const { x, y, inside } = toLocalCoords(touch.clientX, touch.clientY)
      if (!inside) return
      rawPointer.x = x
      rawPointer.y = y
      rawPointer.active = true
      smoothPointer.x = x
      smoothPointer.y = y
      spawnRipple(x, y, true)
      pushWakeNode(x, y)
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (prefersReducedMotion || e.touches.length === 0) return
      const touch = e.touches[0]
      const { x, y, inside } = toLocalCoords(touch.clientX, touch.clientY)
      if (!inside) {
        rawPointer.active = false
        return
      }
      rawPointer.x = x
      rawPointer.y = y
      rawPointer.active = true
      pushWakeNode(x, y)
    }

    const handleTouchEnd = () => {
      rawPointer.active = false
    }

    const render = (timestamp: number) => {
      if (isPaused) return

      if (lastTimestamp === 0) lastTimestamp = timestamp
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05)
      lastTimestamp = timestamp
      elapsed += dt

      const interactiveEnabled = !prefersReducedMotion

      if (interactiveEnabled) {
        const pointerLerp = 1 - Math.exp(-12 * dt)
        if (rawPointer.active) {
          smoothPointer.x += (rawPointer.x - smoothPointer.x) * pointerLerp
          smoothPointer.y += (rawPointer.y - smoothPointer.y) * pointerLerp
          pointerAlpha += (1 - pointerAlpha) * (1 - Math.exp(-10 * dt))
        } else {
          pointerAlpha += (0 - pointerAlpha) * (1 - Math.exp(-5 * dt))
        }
      } else {
        pointerAlpha = 0
      }

      // 1. Near-black ground (#050505)
      ctx.fillStyle = '#050505'
      ctx.fillRect(0, 0, width, height)

      // 2. Interactive diffused green cursor spotlight
      if (interactiveEnabled && pointerAlpha > 0.015 && !isCoarsePointer && width >= 768) {
        const spotRadius = 360
        const gradient = ctx.createRadialGradient(
          smoothPointer.x,
          smoothPointer.y,
          0,
          smoothPointer.x,
          smoothPointer.y,
          spotRadius
        )
        gradient.addColorStop(0, `rgba(212, 212, 212, ${(0.09 * pointerAlpha).toFixed(4)})`)
        gradient.addColorStop(0.4, `rgba(163, 163, 163, ${(0.04 * pointerAlpha).toFixed(4)})`)
        gradient.addColorStop(0.75, `rgba(115, 115, 115, ${(0.014 * pointerAlpha).toFixed(4)})`)
        gradient.addColorStop(1, 'rgba(5, 7, 6, 0)')
        ctx.fillStyle = gradient
        ctx.fillRect(
          Math.max(0, smoothPointer.x - spotRadius),
          Math.max(0, smoothPointer.y - spotRadius),
          spotRadius * 2,
          spotRadius * 2
        )
      }

      for (let i = wakeNodes.length - 1; i >= 0; i--) {
        wakeNodes[i].life += dt
        if (wakeNodes[i].life >= wakeNodes[i].maxLife) wakeNodes.splice(i, 1)
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.radius += r.speed * dt
        const progress = r.radius / r.maxRadius
        r.alpha = r.maxAlpha * Math.pow(Math.max(0, 1 - progress), 1.6)
        if (r.radius >= r.maxRadius || r.alpha < 0.005) ripples.splice(i, 1)
      }

      // 3. Ambient particles (attraction/repulsion + subtle links)
      const influenceRadius = width < 768 ? 115 : 175
      for (const p of ambientParticles) {
        const driftX = Math.sin(elapsed * p.driftSpeed + p.driftPhase) * 8
        const driftY = Math.cos(elapsed * p.driftSpeed * 0.85 + p.driftPhase) * 8
        const targetX = p.homeX + driftX
        const targetY = p.homeY + driftY

        if (interactiveEnabled && pointerAlpha > 0.05) {
          const dx = smoothPointer.x - p.x
          const dy = smoothPointer.y - p.y
          const dist = Math.hypot(dx, dy)
          if (dist > 1 && dist < influenceRadius) {
            const strength = (1 - dist / influenceRadius) * pointerAlpha
            const dir = p.behavior === 'attract' ? 1 : -1.25
            p.vx += (dx / dist) * strength * 150 * dir * dt
            p.vy += (dy / dist) * strength * 150 * dir * dt
            p.energy = Math.min(1, Math.max(p.energy, strength * 0.85))
          }
        }

        p.vx += (targetX - p.x) * 3.2 * dt
        p.vy += (targetY - p.y) * 3.2 * dt
        const damping = Math.exp(-4.5 * dt)
        p.vx *= damping
        p.vy *= damping
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.energy = Math.max(0, p.energy - dt * 0.9)
      }

      if (interactiveEnabled) {
        const connectThreshold = width < 768 ? 82 : 104
        ctx.lineWidth = 0.7
        for (let i = 0; i < ambientParticles.length; i++) {
          const a = ambientParticles[i]
          for (let j = i + 1; j < ambientParticles.length; j++) {
            const b = ambientParticles[j]
            const dist = Math.hypot(a.x - b.x, a.y - b.y)
            if (dist < connectThreshold) {
              const lineAlpha =
                (1 - dist / connectThreshold) * (0.04 + Math.max(a.energy, b.energy) * 0.13)
              ctx.strokeStyle = `rgba(212, 212, 212, ${lineAlpha.toFixed(3)})`
              ctx.beginPath()
              ctx.moveTo(a.x, a.y)
              ctx.lineTo(b.x, b.y)
              ctx.stroke()
            }
          }
        }
      }

      for (const p of ambientParticles) {
        const alpha = 0.14 + p.energy * 0.42
        ctx.fillStyle =
          p.energy > 0.35
            ? `rgba(245, 245, 245, ${alpha.toFixed(3)})`
            : `rgba(163, 163, 163, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius + p.energy * 0.5, 0, Math.PI * 2)
        ctx.fill()
      }

      // 4. Full-Screen Matrix Digital Rain (Main #8A8A8A, Soft #D4D4D4, Muted #525252, Highlight #FFFFFF)
      const speedMultiplier = prefersReducedMotion ? 0.42 : 1
      const matrixProximityRadius = 160

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      for (const stream of streams) {
        stream.y += stream.speed * speedMultiplier * dt
        stream.mutationTimer += dt

        if (stream.mutationTimer >= stream.mutationInterval) {
          stream.mutationTimer = 0
          const idxA = Math.floor(Math.random() * stream.chars.length)
          stream.chars[idxA] = randomChar()
          if (Math.random() > 0.42) stream.chars[0] = randomChar()
        }

        if (stream.y - stream.trailLength * stream.rowHeight > height) {
          stream.y = -stream.rowHeight * (1 + Math.random() * 5)
          for (let c = 0; c < stream.chars.length; c++) {
            stream.chars[c] = randomChar()
          }
        }

        // Gentle attenuation behind left headline text while staying visible edge-to-edge
        const textZoneDistance = Math.abs(stream.x - width * 0.27) / Math.max(width, 1)
        const zoneScale = width < 768 ? 0.8 : Math.min(1, 0.62 + textZoneDistance * 0.9)

        ctx.font = `400 ${stream.fontSize}px "JetBrains Mono", monospace`

        for (let i = 0; i < stream.trailLength; i++) {
          const baseCharY = stream.y - i * stream.rowHeight
          if (baseCharY < -stream.rowHeight || baseCharY > height + stream.rowHeight) continue

          let drawX = stream.x
          let drawY = baseCharY
          let interactionBoost = 0

          if (interactiveEnabled) {
            if (pointerAlpha > 0.02) {
              const dx = stream.x - smoothPointer.x
              const dy = baseCharY - smoothPointer.y
              const dist = Math.hypot(dx, dy)
              if (dist > 0.5 && dist < matrixProximityRadius) {
                const factor = Math.pow(1 - dist / matrixProximityRadius, 1.8) * pointerAlpha
                const pushMag = factor * 13
                drawX += (dx / dist) * pushMag
                drawY += (dy / dist) * (pushMag * 0.65)
                interactionBoost = Math.max(interactionBoost, factor * 0.85)
              }
            }

            for (const r of ripples) {
              const dx = drawX - r.x
              const dy = drawY - r.y
              const dist = Math.hypot(dx, dy)
              const band = 32
              const delta = Math.abs(dist - r.radius)
              if (dist > 0.5 && delta < band) {
                const wave = Math.cos((delta / band) * (Math.PI * 0.5)) * (r.alpha / r.maxAlpha)
                const wavePush = wave * (r.isClickPulse ? 11 : 5.5)
                drawX += (dx / dist) * wavePush
                drawY += (dy / dist) * wavePush
                interactionBoost = Math.max(interactionBoost, wave * (r.isClickPulse ? 0.9 : 0.45))
              }
            }

            for (const wake of wakeNodes) {
              const dist = Math.hypot(stream.x - wake.x, baseCharY - wake.y)
              if (dist < 76) {
                const wakeAlpha = (1 - wake.life / wake.maxLife) * (1 - dist / 76)
                interactionBoost = Math.max(interactionBoost, wakeAlpha * 0.78)
              }
            }
          }

          const progress = 1 - i / stream.trailLength
          const fade = Math.pow(progress, 1.45) * stream.baseOpacity * zoneScale

          if (interactionBoost > 0.2) {
            const glowAlpha = Math.min(0.75, 0.34 + interactionBoost * 0.42)
            ctx.fillStyle = `rgba(245, 245, 245, ${glowAlpha.toFixed(3)})` // #FFFFFF
          } else if (i === 0 && stream.isHighlightStream) {
            ctx.fillStyle = `rgba(245, 245, 245, ${(0.58 * zoneScale).toFixed(3)})` // #FFFFFF
          } else if (i <= Math.ceil(stream.trailLength * 0.3)) {
            const softAlpha = Math.min(0.62, 0.46 * fade + interactionBoost * 0.25)
            ctx.fillStyle = `rgba(212, 212, 212, ${softAlpha.toFixed(3)})` // #D4D4D4
          } else if (i <= Math.ceil(stream.trailLength * 0.7)) {
            const mainAlpha = Math.min(0.45, 0.34 * fade + interactionBoost * 0.2)
            ctx.fillStyle = `rgba(163, 163, 163, ${mainAlpha.toFixed(3)})` // #8A8A8A
          } else {
            const mutedAlpha = Math.min(0.3, 0.24 * fade + interactionBoost * 0.14)
            ctx.fillStyle = `rgba(115, 115, 115, ${mutedAlpha.toFixed(3)})` // #525252
          }

          ctx.fillText(stream.chars[i], drawX, drawY)
        }
      }

      // 5. Render Expanding Ripples
      if (interactiveEnabled) {
        for (const r of ripples) {
          ctx.lineWidth = r.isClickPulse ? 1.4 : 0.9
          ctx.strokeStyle = r.isClickPulse
            ? `rgba(245, 245, 245, ${r.alpha.toFixed(3)})`
            : `rgba(212, 212, 212, ${r.alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      // 6. Cursor Particle Trail (desktop)
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const tp = trailParticles[i]
        tp.life += dt
        if (tp.life >= tp.maxLife) {
          trailParticles.splice(i, 1)
          continue
        }

        tp.x += tp.vx * dt
        tp.y += tp.vy * dt
        tp.vx *= Math.exp(-3.2 * dt)
        tp.vy *= Math.exp(-3.2 * dt)

        const remain = 1 - tp.life / tp.maxLife
        const alpha = remain * remain * (tp.bright ? 0.6 : 0.4)

        ctx.fillStyle = `rgba(212, 212, 212, ${(alpha * 0.22).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(tp.x, tp.y, tp.radius * 3.0, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = tp.bright
          ? `rgba(245, 245, 245, ${alpha.toFixed(3)})`
          : `rgba(212, 212, 212, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(tp.x, tp.y, tp.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(render)
    }

    const handleVisibilityChange = () => {
      isPaused = document.visibilityState === 'hidden'
      if (isPaused) {
        cancelAnimationFrame(rafId)
        lastTimestamp = 0
      } else {
        lastTimestamp = 0
        rafId = requestAnimationFrame(render)
      }
    }

    const handleMotionChange = () => {
      prefersReducedMotion = motionQuery.matches
    }

    const handlePointerMediaChange = () => {
      isCoarsePointer = coarsePointerQuery.matches
    }

    syncDimensions()

    const resizeObserver = new ResizeObserver(() => {
      syncDimensions()
    })
    resizeObserver.observe(container)

    window.addEventListener('resize', syncDimensions, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mousedown', handleMouseDown, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)
    motionQuery.addEventListener('change', handleMotionChange)
    coarsePointerQuery.addEventListener('change', handlePointerMediaChange)

    if (!isPaused) {
      rafId = requestAnimationFrame(render)
    }

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      window.removeEventListener('resize', syncDimensions)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mouseleave', handleMouseLeave)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      motionQuery.removeEventListener('change', handleMotionChange)
      coarsePointerQuery.removeEventListener('change', handlePointerMediaChange)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#050505] ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
