import { useEffect, useRef } from 'react'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

export function AmbientCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const rippleRef = useRef<HTMLDivElement>(null)
  const { prefersReducedMotion, isDesktopPointer } = usePortfolioPreferences()

  useEffect(() => {
    if (!isDesktopPointer) return

    let mouseX = -200
    let mouseY = -200
    let ringX = -200
    let ringY = -200
    let glowX = -200
    let glowY = -200
    let isInteractiveHover = false
    let isPressed = false
    let rafId = 0

    const updateInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        isInteractiveHover = false
        return
      }
      isInteractiveHover = Boolean(
        target.closest('a, button, [role="button"], input, textarea, select')
      )
    }

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      updateInteractiveTarget(e.target)

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) scale(${
          isInteractiveHover ? 0.4 : 1
        })`
        dotRef.current.style.opacity = '1'
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = '1'
      }
      if (glowRef.current) {
        glowRef.current.style.opacity = '1'
      }
    }

    const onDown = (e: MouseEvent) => {
      isPressed = true
      const ripple = rippleRef.current
      if (ripple && !prefersReducedMotion) {
        ripple.style.transition = 'none'
        ripple.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) scale(0.35)`
        ripple.style.opacity = '0.75'
        // Trigger reflow before transition
        void ripple.offsetWidth
        ripple.style.transition =
          'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease-out'
        ripple.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) scale(2.4)`
        ripple.style.opacity = '0'
      }
    }

    const onUp = () => {
      isPressed = false
    }

    const onLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0'
      if (ringRef.current) ringRef.current.style.opacity = '0'
      if (glowRef.current) glowRef.current.style.opacity = '0'
    }

    const animate = () => {
      const followRate = prefersReducedMotion ? 0.35 : 0.16
      ringX += (mouseX - ringX) * followRate
      ringY += (mouseY - ringY) * followRate
      glowX += (mouseX - glowX) * 0.1
      glowY += (mouseY - glowY) * 0.1

      if (ringRef.current) {
        const ringScale = isPressed ? 0.82 : isInteractiveHover ? 1.65 : 1
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) scale(${ringScale})`
        ringRef.current.style.borderColor = isInteractiveHover
          ? 'rgba(255, 255, 255, 0.65)'
          : 'rgba(212, 212, 212, 0.4)'
        ringRef.current.style.backgroundColor = isInteractiveHover
          ? 'rgba(255, 255, 255, 0.05)'
          : 'transparent'
      }

      if (glowRef.current && !prefersReducedMotion) {
        glowRef.current.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`
      }

      rafId = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown, { passive: true })
    window.addEventListener('mouseup', onUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    rafId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.removeEventListener('mouseleave', onLeave)
      cancelAnimationFrame(rafId)
    }
  }, [prefersReducedMotion, isDesktopPointer])

  if (!isDesktopPointer) return null

  return (
    <>
      {/* Subtle site-wide cursor spotlight halo */}
      {!prefersReducedMotion && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 -mt-24 -ml-24 h-48 w-48 rounded-full opacity-0 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.055) 0%, rgba(212,212,212,0.02) 45%, transparent 72%)',
          }}
        />
      )}

      {/* Expanding click ripple */}
      <div
        ref={rippleRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[75] -mt-4 -ml-4 h-8 w-8 rounded-full border border-white/55 opacity-0"
      />

      {/* Smooth trailing cursor ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[75] -mt-4 -ml-4 h-8 w-8 rounded-full border border-[#D4D4D4]/40 opacity-0 transition-[opacity,border-color,background-color] duration-200"
      />

      {/* Crisp center pointer dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[75] -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-[#EDEDED] opacity-0 transition-opacity duration-200"
      />
    </>
  )
}
