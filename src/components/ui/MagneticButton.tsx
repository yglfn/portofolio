import type { ReactNode } from 'react'
import { useRef, useState } from 'react'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

interface MagneticButtonProps {
  children: ReactNode
  className?: string
  href?: string
  onClick?: () => void
  strength?: number
  ariaLabel?: string
  target?: string
  rel?: string
}

export function MagneticButton({
  children,
  className = '',
  href,
  onClick,
  strength = 0.24,
  ariaLabel,
  target,
  rel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const { prefersReducedMotion, isDesktopPointer } = usePortfolioPreferences()

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !isDesktopPointer || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    setOffset({
      x: (event.clientX - centerX) * strength,
      y: (event.clientY - centerY) * strength,
    })
  }

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 })
  }

  const style = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition: offset.x === 0 && offset.y === 0 ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 0.12s ease-out',
  }

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={style}
        aria-label={ariaLabel}
        target={target}
        rel={rel}
        className={className}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </button>
  )
}
