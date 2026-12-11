import { useEffect, useState } from 'react'

export interface DevicePreferences {
  prefersReducedMotion: boolean
  isDesktopPointer: boolean
  isMobileViewport: boolean
}

export function usePortfolioPreferences(): DevicePreferences {
  const [prefs, setPrefs] = useState<DevicePreferences>(() => {
    if (typeof window === 'undefined') {
      return {
        prefersReducedMotion: false,
        isDesktopPointer: true,
        isMobileViewport: false,
      }
    }
    return {
      prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      isDesktopPointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
      isMobileViewport: window.innerWidth < 768,
    }
  })

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

    const update = () => {
      setPrefs({
        prefersReducedMotion: motionQuery.matches,
        isDesktopPointer: pointerQuery.matches,
        isMobileViewport: window.innerWidth < 768,
      })
    }

    update()
    motionQuery.addEventListener('change', update)
    pointerQuery.addEventListener('change', update)
    window.addEventListener('resize', update, { passive: true })

    return () => {
      motionQuery.removeEventListener('change', update)
      pointerQuery.removeEventListener('change', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return prefs
}
