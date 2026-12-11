import type { ReactNode } from 'react'
import { useRef, useState } from 'react'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

interface TiltCardProps {
  children: ReactNode
  className?: string
  maxTilt?: number
}

export function TiltCard({ children, className = '', maxTilt = 4.5 }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false })
  const { prefersReducedMotion, isDesktopPointer } = usePortfolioPreferences()

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !isDesktopPointer || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    const rotateY = (px - 0.5) * maxTilt * 2
    const rotateX = (0.5 - py) * maxTilt * 2
    setTilt({
      rotateX,
      rotateY,
      glowX: px * 100,
      glowY: py * 100,
      active: true,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false })
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative [perspective:1100px] ${className}`}
    >
      <div
        className="h-full w-full transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Subtle cursor sheen — muted slate blue, never neon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-500"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(480px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(212, 212, 212, 0.08), transparent 60%)`,
          }}
        />
        {children}
      </div>
    </div>
  )
}
