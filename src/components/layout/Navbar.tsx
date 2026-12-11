import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { NAV_ITEMS, PORTFOLIO_IDENTITY, type NavItem } from '../../data/portfolio'

interface NavbarProps {
  activeSection: string
  onOpenResume: () => void
}

function getPadangTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return '--:--'
  }
}

export function Navbar({ activeSection, onOpenResume }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [localTime, setLocalTime] = useState<string>(getPadangTime)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    const timer = window.setInterval(() => {
      setLocalTime(getPadangTime())
    }, 30_000)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearInterval(timer)
    }
  }, [])

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    event.preventDefault()
    setMobileOpen(false)
    if (item.action === 'resume') {
      onOpenResume()
      return
    }
    const target = document.getElementById(item.id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <header
      className={`no-print fixed top-0 right-0 left-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#050505]/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
        {/* Left Quiet Editorial Identity */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, NAV_ITEMS[0])}
          className="inline-flex items-center gap-3 text-xs tracking-[0.16em] text-[#EDEDED] uppercase transition-colors hover:text-[#FFFFFF]"
        >
          <span className="font-medium">{PORTFOLIO_IDENTITY.name}</span>
          <span className="hidden text-[#525252] xl:inline">/</span>
          <span className="hidden font-sans text-[11px] tracking-[0.12em] text-[#8E8E8E] xl:inline">
            {localTime} WIB
          </span>
        </a>

        {/* Desktop Compact Horizontal Editorial Navigation (No Pill Boxes) */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            const isSayHi = item.id === 'contact'

            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`group relative py-1 text-[12px] tracking-[0.04em] transition-colors duration-200 ${
                  isSayHi
                    ? 'text-[#FFFFFF] hover:text-[#EDEDED]'
                    : isActive
                      ? 'text-[#EDEDED]'
                      : 'text-[#8E8E8E] hover:text-[#EDEDED]'
                }`}
              >
                <span>{item.label}</span>

                {isActive && !isSayHi ? (
                  <motion.span
                    layoutId="activeNavUnderline"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    className="absolute right-0 -bottom-0.5 left-0 h-px bg-[#D4D4D4]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-0.5 left-0 h-px origin-left scale-x-0 bg-[#8A8A8A] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                )}
              </a>
            )
          })}
        </nav>

        {/* Mobile Header Controls */}
        <div className="flex items-center gap-4 lg:hidden">
          <span className="hidden font-sans text-[11px] tracking-[0.14em] text-[#8E8E8E] uppercase sm:inline">
            {localTime} WIB
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-8 w-8 items-center justify-center border border-white/12 text-[#EDEDED] transition-colors hover:border-[#D4D4D4]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-white/[0.08] bg-[#050505]/96 px-5 py-6 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto max-w-7xl">
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3 text-[11px] tracking-[0.18em] text-[#8E8E8E] uppercase">
                <span>Index</span>
                <span>Padang · {localTime} WIB</span>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      className={`flex items-baseline justify-between border-b border-white/[0.05] py-3 text-sm transition-colors ${
                        isActive ? 'text-[#FFFFFF]' : 'text-[#8E8E8E] hover:text-[#EDEDED]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[10px] text-[#525252]">
                        0{idx + 1}
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
