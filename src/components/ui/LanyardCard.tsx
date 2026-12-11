import { useEffect, useRef, useState } from 'react'
import { PORTFOLIO_IDENTITY } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

interface LanyardCardProps {
  introReady?: boolean
}

export function LanyardCard({ introReady = true }: LanyardCardProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const cardMotionRef = useRef<HTMLDivElement>(null)
  const cardFlipRef = useRef<HTMLDivElement>(null)
  const strapPathRef = useRef<SVGPathElement>(null)
  const strapSheenRef = useRef<SVGPathElement>(null)
  const claspRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)

  const [flipped, setFlipped] = useState(false)
  const [dragging, setDragging] = useState(false)

  const flippedRef = useRef(false)
  const introReadyRef = useRef(introReady)
  const hasDroppedRef = useRef(false)
  const { prefersReducedMotion } = usePortfolioPreferences()

  useEffect(() => {
    flippedRef.current = flipped
  }, [flipped])

  useEffect(() => {
    introReadyRef.current = introReady
  }, [introReady])

  useEffect(() => {
    const stageEl = stageRef.current
    const cardEl = cardMotionRef.current
    const flipEl = cardFlipRef.current
    const strapEl = strapPathRef.current
    const strapSheenEl = strapSheenRef.current
    const claspEl = claspRef.current
    const sheenEl = sheenRef.current
    if (!stageEl || !cardEl || !flipEl || !strapEl || !strapSheenEl || !claspEl || !sheenEl) return

    let rafId = 0
    let lastTime = performance.now()

    // Start held high above until intro completes, then physically drop with spring pendulum bounce
    let x = prefersReducedMotion ? 0 : -26
    let y = prefersReducedMotion ? 0 : -460
    let vx = 0
    let vy = 0
    let targetX = 0
    let targetY = 0
    let isDragging = false
    let dragStartPointer = { x: 0, y: 0 }
    let dragMoved = false
    let currFlipDeg = flippedRef.current ? 180 : 0
    let hoverTilt = { rx: 0, ry: 0 }

    if (introReadyRef.current && !hasDroppedRef.current) {
      hasDroppedRef.current = true
      if (!prefersReducedMotion) {
        vx = 72
        vy = 180
      }
      stageEl.style.opacity = '1'
    } else if (!introReadyRef.current) {
      stageEl.style.opacity = '0'
    } else {
      x = 0
      y = 0
      stageEl.style.opacity = '1'
    }

    const clampTarget = (nx: number, ny: number) => ({
      x: Math.max(-130, Math.min(130, nx)),
      y: Math.max(-45, Math.min(95, ny)),
    })

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      isDragging = true
      setDragging(true)
      dragMoved = false
      dragStartPointer = { x: e.clientX - x, y: e.clientY - y }
      ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const rawX = e.clientX - dragStartPointer.x
        const rawY = e.clientY - dragStartPointer.y
        if (Math.hypot(rawX - x, rawY - y) > 5) {
          dragMoved = true
        }
        const clamped = clampTarget(rawX, rawY)
        targetX = clamped.x
        targetY = clamped.y
        hoverTilt.ry = (clamped.x / 130) * 14
        hoverTilt.rx = -(clamped.y / 95) * 10
        return
      }

      if (prefersReducedMotion) return
      const rect = cardEl.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        const px = (e.clientX - rect.left) / rect.width - 0.5
        const py = (e.clientY - rect.top) / rect.height - 0.5
        hoverTilt.ry = px * 10
        hoverTilt.rx = -py * 8
      }
    }

    const onPointerLeave = () => {
      if (!isDragging) {
        hoverTilt = { rx: 0, ry: 0 }
      }
    }

    const onPointerUp = () => {
      if (!isDragging) return
      isDragging = false
      setDragging(false)
      targetX = 0
      targetY = 0
      hoverTilt = { rx: 0, ry: 0 }

      // Clean click/tap toggles 3D flip
      if (!dragMoved) {
        setFlipped((prev) => !prev)
      }
    }

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04)
      lastTime = now

      if (!introReadyRef.current) {
        stageEl.style.opacity = '0'
        rafId = requestAnimationFrame(tick)
        return
      }

      if (!hasDroppedRef.current) {
        hasDroppedRef.current = true
        stageEl.style.opacity = '1'
        if (!prefersReducedMotion) {
          x = -26
          y = -460
          vx = 72
          vy = 180
        } else {
          x = 0
          y = 0
        }
      }

      if (prefersReducedMotion) {
        stageEl.style.opacity = '1'
        cardEl.style.transform = ''
        claspEl.style.transform = ''
        const flipTarget = flippedRef.current ? 180 : 0
        currFlipDeg += (flipTarget - currFlipDeg) * 0.2
        flipEl.style.transform = `rotateY(${currFlipDeg.toFixed(2)}deg)`
        rafId = requestAnimationFrame(tick)
        return
      }

      // Spring integration (slightly softer damping for bouncy drop & natural pendulum)
      const stiffness = isDragging ? 220 : 105
      const damping = isDragging ? 22 : 8.2

      const ax = (targetX - x) * stiffness - vx * damping
      const ay = (targetY - y) * stiffness - vy * damping
      vx += ax * dt
      vy += ay * dt
      x += vx * dt
      y += vy * dt

      // Subtle ambient pendulum breath when idle
      const idleSway = isDragging ? 0 : Math.sin(now * 0.0012) * 1.35
      const tiltZ = Math.max(-16, Math.min(16, x * 0.085 + vx * 0.018 + idleSway))

      cardEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateZ(${tiltZ.toFixed(2)}deg)`

      // Smooth 3D card flip + pointer tilt
      const targetFlip = flippedRef.current ? 180 : 0
      currFlipDeg += (targetFlip - currFlipDeg) * Math.min(1, dt * 11)
      flipEl.style.transform = `rotateX(${hoverTilt.rx.toFixed(2)}deg) rotateY(${(
        currFlipDeg + hoverTilt.ry
      ).toFixed(2)}deg)`

      // Specular matte sheen angle
      const sheenX = 50 + hoverTilt.ry * 2.5 + (x / 130) * 18
      const sheenY = 35 - hoverTilt.rx * 2.5 + (y / 95) * 15
      sheenEl.style.background = `radial-gradient(280px circle at ${sheenX.toFixed(1)}% ${sheenY.toFixed(1)}%, rgba(255,255,255,0.12), transparent 62%)`

      // Update curved SVG lanyard strap connecting anchor (180, 0) to clasp
      const anchorX = 180
      const anchorY = 0
      const endX = 180 + x
      const endY = Math.max(0, 92 + y)
      const ctrlX = anchorX + x * 0.35
      const ctrlY = (anchorY + endY) * 0.52 + Math.abs(x) * 0.08
      const d = `M ${anchorX} ${anchorY} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`
      strapEl.setAttribute('d', d)
      strapSheenEl.setAttribute('d', d)

      claspEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateZ(${(
        tiltZ * 0.7
      ).toFixed(2)}deg)`

      rafId = requestAnimationFrame(tick)
    }

    cardEl.addEventListener('pointerdown', onPointerDown)
    cardEl.addEventListener('pointermove', onPointerMove)
    cardEl.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      cardEl.removeEventListener('pointerdown', onPointerDown)
      cardEl.removeEventListener('pointermove', onPointerMove)
      cardEl.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [prefersReducedMotion])

  return (
    <div ref={stageRef} className="relative mx-auto flex w-full max-w-[360px] flex-col items-center select-none">
      {/* Dynamic Lanyard Ribbon SVG */}
      <svg
        viewBox="0 0 360 110"
        className="pointer-events-none relative z-10 h-[96px] w-[360px] overflow-visible"
        aria-hidden="true"
      >
        {/* Soft shadow */}
        <path
          ref={strapPathRef}
          d="M 180 0 Q 180 48 180 92"
          fill="none"
          stroke="#151515"
          strokeWidth="20"
          strokeLinecap="butt"
        />
        {/* Subtle center woven highlight */}
        <path
          ref={strapSheenRef}
          d="M 180 0 Q 180 48 180 92"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="12"
          strokeDasharray="2 3"
        />
      </svg>

      {/* Metal Clasp & Swivel Clip */}
      <div
        ref={claspRef}
        aria-hidden="true"
        className="pointer-events-none relative z-20 -mt-5 flex flex-col items-center will-change-transform"
      >
        <div className="h-3.5 w-6 rounded-sm border border-[#737373]/70 bg-gradient-to-b from-[#D4D4D4] to-[#525252] shadow-md" />
        <div className="-mt-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#A3A3A3] bg-[#0B0B0B]" />
      </div>

      {/* Draggable & Flippable 3D Pass Container */}
      <div
        ref={cardMotionRef}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setFlipped((prev) => !prev)
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Interactive developer ID pass. Drag to swing or click to flip."
        className={`relative z-10 -mt-2 touch-none will-change-transform focus:outline-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ perspective: '1200px' }}
      >
        <div
          ref={cardFlipRef}
          className="relative h-[340px] w-[245px] will-change-transform sm:h-[365px] sm:w-[262px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* FRONT FACE */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/15 bg-gradient-to-br from-[#1C1C1C] via-[#0F0F0F] to-[#060606] p-5 shadow-[0_32px_70px_rgba(0,0,0,0.85)]"
            style={{ backfaceVisibility: 'hidden' }}
          >
            {/* Dynamic Matte Specular Sheen */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
            />

            {/* Top Slot Cutout & Micro Labels */}
            <div className="relative z-20 flex flex-col items-center">
              <div className="mb-3 h-2 w-11 rounded-full border border-white/15 bg-[#050505]" />
              <div className="flex w-full items-center justify-between font-mono text-[9.5px] tracking-[0.18em] text-[#8E8E8E] uppercase">
                <span>YOGI ELFINO</span>
                <span>2026</span>
              </div>
            </div>

            {/* Centerpiece Monochrome Emblem */}
            <div className="relative z-20 my-auto flex flex-col items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-32 w-32 drop-shadow-[0_10px_25px_rgba(0,0,0,0.75)]" aria-hidden="true">
                {/* Orbital ring */}
                <ellipse
                  cx="70"
                  cy="70"
                  rx="46"
                  ry="16"
                  transform="rotate(-24 70 70)"
                  fill="none"
                  stroke="#D4D4D4"
                  strokeOpacity="0.65"
                  strokeWidth="2.4"
                />
                {/* Crisp 4-point compass star */}
                <path
                  d="M70 16 L80 58 L122 68 L80 78 L70 122 L60 78 L18 68 L60 58 Z"
                  fill="#EDEDED"
                />
                <circle cx="70" cy="68" r="4" fill="#0B0B0B" />
              </svg>
            </div>

            {/* Bottom Identity Strip */}
            <div className="relative z-20 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[9.5px] tracking-[0.16em] text-[#8E8E8E] uppercase">
              <span>@YOGI-ELFINO</span>
              <span className="text-[#D4D4D4]">PASS // 01</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/15 bg-gradient-to-br from-[#161616] via-[#0B0B0B] to-[#050505] p-5 shadow-[0_32px_70px_rgba(0,0,0,0.85)]"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="flex flex-col items-center">
              <div className="mb-3 h-2 w-11 rounded-full border border-white/15 bg-[#050505]" />
              <div className="flex w-full items-center justify-between border-b border-white/[0.08] pb-2.5 font-mono text-[9.5px] tracking-[0.18em] text-[#8E8E8E] uppercase">
                <span>IDENTITY</span>
                <span>PADANG · ID</span>
              </div>
            </div>

            <div className="my-auto space-y-3.5 text-left">
              <div>
                <p className="font-serif text-2xl italic text-[#EDEDED]">
                  {PORTFOLIO_IDENTITY.name}
                </p>
                <p className="mt-0.5 text-[11px] text-[#8E8E8E]">
                  Information Systems · Frontend · IoT &amp; AI
                </p>
              </div>

              <div className="space-y-1.5 border-t border-white/[0.08] pt-3 font-mono text-[10px] text-[#D4D4D4]">
                <p>• OASE 3 Best Robot Mechanism</p>
                <p>• UKF IoT &amp; Robotics Chairman</p>
                <p>• TIPD Programmer Intern</p>
                <p>• BNSP Data Analyst Certified</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[9px] tracking-[0.16em] text-[#787878] uppercase">
              <span>{PORTFOLIO_IDENTITY.coordinates}</span>
              <span>CLICK TO FLIP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Caption underneath */}
      <p className="mt-6 font-mono text-[10.5px] tracking-[0.14em] text-[#787878]">
        Drag or click pass to flip · @yogi-elfino
      </p>
    </div>
  )
}
