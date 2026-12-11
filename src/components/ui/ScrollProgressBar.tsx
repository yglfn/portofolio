import { motion, useScroll, useSpring } from 'motion/react'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })
  const { prefersReducedMotion } = usePortfolioPreferences()

  if (prefersReducedMotion) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="no-print pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#525252] via-[#D4D4D4] to-[#FFFFFF]"
    />
  )
}
