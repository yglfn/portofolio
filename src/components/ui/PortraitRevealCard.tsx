import { Camera, Lock, Unlock, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { PORTFOLIO_IDENTITY } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../hooks/usePortfolioPreferences'

export function PortraitRevealCard() {
  const cardRef = useRef<HTMLDivElement>(null)
  const tiltInnerRef = useRef<HTMLDivElement>(null)
  const parallaxInnerRef = useRef<HTMLDivElement>(null)
  const revealLayerRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [portraitAvailable, setPortraitAvailable] = useState(true)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [revealLocked, setRevealLocked] = useState(false)

  const revealLockedRef = useRef(false)
  const { prefersReducedMotion, isDesktopPointer } = usePortfolioPreferences()

  useEffect(() => {
    revealLockedRef.current = revealLocked
  }, [revealLocked])

  useEffect(() => {
    const card = cardRef.current
    const tiltEl = tiltInnerRef.current
    const parallaxEl = parallaxInnerRef.current
    const revealEl = revealLayerRef.current
    if (!card || !tiltEl || !parallaxEl || !revealEl) return

    if (!isDesktopPointer) {
      tiltEl.style.transform = ''
      parallaxEl.style.transform = ''
      if (revealLockedRef.current) {
        revealEl.style.opacity = '1'
        revealEl.style.maskImage = 'none'
        revealEl.style.webkitMaskImage = 'none'
      } else {
        revealEl.style.opacity = '0'
      }
      return
    }

    let rafId = 0
    let hovering = false
    let targetX = 0.5
    let targetY = 0.5
    let currX = 0.5
    let currY = 0.5
    let currRadius = revealLockedRef.current ? 900 : 0
    let currRevealOpacity = revealLockedRef.current ? 1 : 0

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
      targetY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
      hovering = true
    }

    const onPointerEnter = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
        targetY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
        currX = targetX
        currY = targetY
      }
      hovering = true
    }

    const onPointerLeave = () => {
      hovering = false
      targetX = 0.5
      targetY = 0.5
    }

    const tick = () => {
      currX += (targetX - currX) * 0.16
      currY += (targetY - currY) * 0.16

      const locked = revealLockedRef.current
      const targetRadius = locked ? 920 : hovering ? 175 : 0
      const targetOpacity = locked || hovering ? 1 : 0

      currRadius += (targetRadius - currRadius) * 0.16
      currRevealOpacity += (targetOpacity - currRevealOpacity) * 0.18

      if (!prefersReducedMotion) {
        const normX = currX - 0.5
        const normY = currY - 0.5
        const rotateY = hovering ? normX * 8.4 : 0
        const rotateX = hovering ? -normY * 8.4 : 0
        tiltEl.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`

        const shiftX = hovering ? -normX * 10 : 0
        const shiftY = hovering ? -normY * 10 : 0
        parallaxEl.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scale(1.035)`
      } else {
        tiltEl.style.transform = ''
        parallaxEl.style.transform = ''
      }

      const px = `${(currX * 100).toFixed(2)}%`
      const py = `${(currY * 100).toFixed(2)}%`
      const r = currRadius.toFixed(1)
      const mask =
        locked && currRadius > 750
          ? 'none'
          : `radial-gradient(circle ${r}px at ${px} ${py}, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 52%, rgba(0,0,0,0) 100%)`

      revealEl.style.opacity = currRevealOpacity.toFixed(3)
      revealEl.style.maskImage = mask
      revealEl.style.webkitMaskImage = mask

      rafId = requestAnimationFrame(tick)
    }

    card.addEventListener('pointermove', onPointerMove, { passive: true })
    card.addEventListener('pointerenter', onPointerEnter)
    card.addEventListener('pointerleave', onPointerLeave)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      card.removeEventListener('pointermove', onPointerMove)
      card.removeEventListener('pointerenter', onPointerEnter)
      card.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [prefersReducedMotion, isDesktopPointer, portraitAvailable, previewUrl])

  const handlePortraitUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
    setPortraitAvailable(true)
  }

  const activePortraitSrc = previewUrl ?? PORTFOLIO_IDENTITY.portraitPath

  return (
    <div
      ref={cardRef}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) return
        setRevealLocked((prev) => !prev)
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setRevealLocked((prev) => !prev)
        }
      }}
      aria-label="Interactive portrait frame. Hover to reveal color or click to lock reveal."
      className="group relative mx-auto max-w-[395px] cursor-pointer select-none focus:outline-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-5 -z-10 rounded-3xl bg-[radial-gradient(circle_at_50%_45%,rgba(163,163,163,0.14),rgba(115,115,115,0.04)_58%,transparent_76%)] blur-xl"
      />

      <div
        ref={tiltInnerRef}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#8A8A8A]/35 bg-[#0A0A0A] shadow-[0_24px_70px_rgba(0,0,0,0.7)] transition-[border-color] duration-500 will-change-transform group-hover:border-[#D4D4D4]/65"
      >
        <div
          aria-hidden="true"
          className="editorial-dot-grid pointer-events-none absolute inset-0 z-0 opacity-45"
        />

        <div ref={parallaxInnerRef} className="relative h-full w-full will-change-transform">
          {portraitAvailable ? (
            <>
              <img
                src={activePortraitSrc}
                alt="Portrait of Yogi Elfino"
                onError={() => setPortraitAvailable(false)}
                className="h-full w-full object-cover object-center grayscale contrast-[1.24] brightness-[0.88]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(135deg, rgba(245,245,245,0.22) 0px, rgba(245,245,245,0.22) 1px, transparent 1px, transparent 5px)',
                }}
              />
              <div
                ref={revealLayerRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0"
              >
                <img
                  src={activePortraitSrc}
                  alt=""
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </>
          ) : (
            <>
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="h-56 w-56 rounded-full border border-[#525252]/25" />
                  <div className="absolute h-40 w-40 rounded-full border border-dashed border-[#8A8A8A]/35" />
                  <div className="absolute h-24 w-24 rounded-full border border-[#D4D4D4]/20" />
                </div>

                <div className="relative z-10 mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#8A8A8A]/45 bg-[#161616] font-serif text-2xl italic text-[#EDEDED]">
                  YE
                </div>
                <p className="relative z-10 font-serif text-lg text-[#EDEDED]">
                  Owner Portrait Frame
                </p>
                <p className="relative z-10 mt-1.5 max-w-[230px] text-xs leading-relaxed text-[#8E8E8E]">
                  Place Yogi Elfino&apos;s photo at{' '}
                  <code className="font-mono text-[10.5px] text-[#D4D4D4]">
                    public/images/portrait.jpg
                  </code>
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="relative z-20 mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#525252]/65 bg-[#161616] px-3.5 py-1.5 font-mono text-[10px] tracking-wider text-[#FFFFFF] uppercase transition-colors hover:border-[#D4D4D4] hover:bg-[#161616]"
                >
                  <Upload className="h-3 w-3 text-[#D4D4D4]" />
                  Preview Local Photo
                </button>
              </div>

              <div
                ref={revealLayerRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(212,212,212,0.16),rgba(115,115,115,0.06)_60%,transparent)] opacity-0"
              >
                <div className="h-56 w-56 rounded-full border border-[#FFFFFF]/45" />
              </div>
            </>
          )}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(5,5,5,0.65)_0%,transparent_20%,transparent_78%,rgba(5,5,5,0.75)_100%)]"
        />

        <div className="pointer-events-none absolute top-3.5 right-4 left-4 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#D4D4D4] uppercase">
          <span>@YOGI-ELFINO</span>
          <span className="text-[#8E8E8E]">PORTRAIT / 2026</span>
        </div>

        <div className="pointer-events-none absolute right-4 bottom-3.5 left-4 z-10 flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] uppercase">
          <span className="inline-flex items-center gap-1.5 text-[#FFFFFF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4D4D4]" />
            {revealLocked ? 'COLOR REVEAL LOCKED' : 'SKETCH REVEAL ACTIVE'}
          </span>

          <span className="inline-flex items-center gap-1 text-[#8E8E8E]">
            {revealLocked ? (
              <>
                <Lock className="h-2.5 w-2.5 text-[#D4D4D4]" />
                Locked
              </>
            ) : (
              <>
                <Unlock className="h-2.5 w-2.5" />
                Click to lock
              </>
            )}
          </span>
        </div>

        {portraitAvailable && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Test another local portrait photo"
            className="absolute right-4 bottom-10 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#525252]/65 bg-[#050505]/85 px-2.5 py-1 font-mono text-[9.5px] tracking-wider text-[#EDEDED] uppercase opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100"
          >
            <Camera className="h-3 w-3 text-[#D4D4D4]" />
            Swap Photo
          </button>
        )}

        <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-[#D4D4D4]/40" />
        <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r border-[#D4D4D4]/40" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-[#D4D4D4]/40" />
        <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-[#D4D4D4]/40" />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePortraitUpload}
        className="hidden"
        aria-label="Preview local portrait photograph"
      />
    </div>
  )
}
