import { MotionConfig } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Navbar } from './components/layout/Navbar'
import { Preloader } from './components/layout/Preloader'
import { ContactSection } from './components/sections/ContactSection'
import { CredentialsSection } from './components/sections/CredentialsSection'
import { ExperienceSection } from './components/sections/ExperienceSection'
import { GallerySection } from './components/sections/GallerySection'
import { HeroSection } from './components/sections/HeroSection'
import { HighlightsSection } from './components/sections/HighlightsSection'
import { ResumeModal } from './components/sections/ResumeModal'
import { TechStackSection } from './components/sections/TechStackSection'
import { WorkSection } from './components/sections/WorkSection'
import { AmbientCursor } from './components/ui/AmbientCursor'
import { ScrollProgressBar } from './components/ui/ScrollProgressBar'

const OBSERVED_SECTION_IDS = [
  'home',
  'work',
  'tech-stack',
  'experience',
  'highlights',
  'gallery',
  'credentials',
  'contact',
]

export function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [resumeOpen, setResumeOpen] = useState(false)
  const [introComplete, setIntroComplete] = useState(false)

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
  }, [])

  useEffect(() => {
    if (!introComplete) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [introComplete])

  useEffect(() => {
    const sections = OBSERVED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    )

    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.1, 0.3, 0.6],
      }
    )

    for (const section of sections) {
      observer.observe(section)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050505] text-[#EDEDED]">
        {!introComplete && <Preloader onComplete={handleIntroComplete} />}

        {/* Skip to content link for keyboard accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#EDEDED] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#050505]"
        >
          Skip to main content
        </a>

        {/* Global Subtle Editorial Grain */}
        <div aria-hidden="true" className="grain-overlay pointer-events-none fixed inset-0 z-30" />

        <AmbientCursor />
        <ScrollProgressBar />

        <Navbar
          activeSection={activeSection}
          onOpenResume={() => setResumeOpen(true)}
        />

        <main id="main-content" aria-hidden={!introComplete}>
          <HeroSection introReady={introComplete} />
          <WorkSection />
          <TechStackSection />
          <ExperienceSection />
          <HighlightsSection onOpenResume={() => setResumeOpen(true)} />
          <GallerySection />
          <CredentialsSection />
        </main>

        <ContactSection onOpenResume={() => setResumeOpen(true)} />

        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      </div>
    </MotionConfig>
  )
}

export default App
