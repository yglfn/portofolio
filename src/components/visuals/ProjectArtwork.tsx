import { useState } from 'react'
import type { ProjectItem } from '../../data/portfolio'

interface ProjectArtworkProps {
  project: ProjectItem
}

/**
 * Renders an optional real project screenshot if placed under public/images/projects/,
 * falling back cleanly to a bespoke architectural system diagram tailored to each project.
 */
export function ProjectArtwork({ project }: ProjectArtworkProps) {
  const [imageLoaded, setImageLoaded] = useState(true)

  if (imageLoaded) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0B0D11]">
        <img
          src={project.imageSrc}
          alt={project.imageAlt}
          loading="lazy"
          onError={() => setImageLoaded(false)}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent"
        />
      </div>
    )
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0A0A0A] p-5 sm:p-7">
      <div aria-hidden="true" className="editorial-dot-grid absolute inset-0 opacity-45" />

      {project.visualTheme === 'aedo' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.16em] text-[#D4D4D4] uppercase">
            <span>SYS // HOSPITALITY OPS</span>
            <span>LARAVEL · REACT · MYSQL</span>
          </div>

          {/* Architectural room & reservation matrix preview */}
          <div className="my-auto grid grid-cols-12 gap-3 py-4">
            <div className="col-span-7 rounded-xl border border-white/10 bg-[#0B0B0B]/90 p-3.5">
              <div className="mb-2.5 flex items-center justify-between font-mono text-[9.5px] text-[#8E8E8E]">
                <span>ROOM MATRIX</span>
                <span className="text-[#D4D4D4]">LIVE SYNC</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {['101', '102', '103', '104', '201', '202', '203', '204'].map((room, i) => (
                  <div
                    key={room}
                    className={`rounded-md border px-2 py-2 font-mono text-[10px] transition-colors ${
                      i === 1 || i === 5
                        ? 'border-[#D4D4D4]/45 bg-[#D4D4D4]/15 text-[#EDEDED] animate-pulse'
                        : i === 3
                          ? 'border-white/15 bg-white/[0.04] text-[#8E8E8E]'
                          : 'border-white/8 bg-[#0A0A0A] text-[#8A8A8A]'
                    }`}
                  >
                    {room}
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-5 flex flex-col justify-between gap-2.5">
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B]/90 p-3">
                <p className="font-mono text-[9px] tracking-wider text-[#8E8E8E] uppercase">
                  Booking Engine
                </p>
                <p className="mt-1 font-serif text-base text-[#EDEDED]">
                  Check-In &amp; Folio
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B]/90 p-3">
                <p className="font-mono text-[9px] tracking-wider text-[#8E8E8E] uppercase">
                  Housekeeping
                </p>
                <p className="mt-1 font-serif text-base text-[#EDEDED]">
                  Room Readiness
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
            <span>RESERVATIONS · PAYMENTS · OPS</span>
            <span>ARCHITECTURE PREVIEW</span>
          </div>
        </div>
      )}

      {project.visualTheme === 'vision' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.16em] text-[#D4D4D4] uppercase">
            <span>CV // SURFACE INFERENCE</span>
            <span>PYTHON · YOLO</span>
          </div>

          {/* Computer Vision Detection Bounding Box Visualization */}
          <div className="relative my-auto h-48 overflow-hidden rounded-xl border border-white/10 bg-[#07080B] sm:h-56">
            <svg viewBox="0 0 420 220" className="h-full w-full" aria-hidden="true">
              {/* Road perspective lanes */}
              <path
                d="M110 220 L185 35 M310 220 L235 35"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1.2"
              />
              <path
                d="M210 220 L210 40"
                stroke="rgba(255,255,255,0.16)"
                strokeDasharray="8 8"
                strokeWidth="1.2"
              />
              {/* Simulated road crack vector path */}
              <path
                d="M148 158 L162 146 L176 150 L189 135"
                fill="none"
                stroke="rgba(212, 212, 212,0.75)"
                strokeWidth="1.8"
              />
              <path
                d="M238 112 L252 104 L268 114 L274 99"
                fill="none"
                stroke="rgba(242,242,245,0.55)"
                strokeWidth="1.5"
              />
              {/* Bounding Box 1 */}
              <rect
                x="136"
                y="124"
                width="68"
                height="46"
                fill="rgba(212, 212, 212,0.09)"
                stroke="#D4D4D4"
                strokeWidth="1.3"
              />
              <rect x="136" y="110" width="68" height="14" fill="#D4D4D4" />
              <text x="140" y="120" fill="#050505" fontSize="8" fontFamily="monospace" fontWeight="600">
                CRACK_DET
              </text>

              {/* Animated horizontal CV scan line */}
              <line
                x1="0"
                y1="0"
                x2="420"
                y2="0"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1.2"
              >
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="0 20"
                  to="0 205"
                  dur="3.6s"
                  repeatCount="indefinite"
                />
              </line>

              {/* Bounding Box 2 */}
              <rect
                x="228"
                y="90"
                width="58"
                height="34"
                fill="rgba(255,255,255,0.04)"
                stroke="rgba(242,242,245,0.65)"
                strokeDasharray="3 2"
                strokeWidth="1.1"
              />
              <text x="232" y="85" fill="#8E8E8E" fontSize="7.5" fontFamily="monospace">
                DEFECT_ROI
              </text>
            </svg>
          </div>

          <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
            <span>DATASET CURATION · GENERALIZATION</span>
            <span>RESEARCH PIPELINE</span>
          </div>
        </div>
      )}

      {project.visualTheme === 'robotics' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.16em] text-[#D4D4D4] uppercase">
            <span>HW // EMBEDDED CONTROL</span>
            <span>ARDUINO · SENSORS · ACTUATION</span>
          </div>

          {/* Hardware Bus & Kinematic Schematic */}
          <div className="relative my-auto h-48 overflow-hidden rounded-xl border border-white/10 bg-[#07080B] p-4 sm:h-56">
            <svg viewBox="0 0 420 200" className="h-full w-full" aria-hidden="true">
              {/* Central MCU node */}
              <rect
                x="160"
                y="68"
                width="100"
                height="64"
                rx="6"
                fill="#0B0B0B"
                stroke="#D4D4D4"
                strokeOpacity="0.65"
                strokeWidth="1.3"
              />
              <text x="210" y="96" textAnchor="middle" fill="#EDEDED" fontSize="10" fontFamily="monospace">
                MCU CORE
              </text>
              <text x="210" y="112" textAnchor="middle" fill="#D4D4D4" fontSize="8" fontFamily="monospace">
                CONTROL LOOP
              </text>

              {/* Left sensor inputs */}
              <line x1="86" y1="54" x2="160" y2="86" stroke="rgba(255,255,255,0.22)" strokeWidth="1.1" />
              <line x1="86" y1="146" x2="160" y2="114" stroke="rgba(255,255,255,0.22)" strokeWidth="1.1" />
              <circle r="2.2" fill="#EDEDED">
                <animateMotion dur="2.4s" repeatCount="indefinite" path="M86 54 L160 86" />
              </circle>
              <circle r="2.2" fill="#D4D4D4">
                <animateMotion dur="2.8s" repeatCount="indefinite" path="M86 146 L160 114" />
              </circle>
              <rect x="24" y="38" width="62" height="30" rx="4" fill="#0E1014" stroke="rgba(255,255,255,0.18)" />
              <text x="55" y="56" textAnchor="middle" fill="#8E8E8E" fontSize="8" fontFamily="monospace">
                SENSORS
              </text>
              <rect x="24" y="132" width="62" height="30" rx="4" fill="#0E1014" stroke="rgba(255,255,255,0.18)" />
              <text x="55" y="150" textAnchor="middle" fill="#8E8E8E" fontSize="8" fontFamily="monospace">
                TELEMETRY
              </text>

              {/* Right actuator outputs */}
              <line x1="260" y1="86" x2="334" y2="54" stroke="rgba(212, 212, 212,0.45)" strokeWidth="1.1" />
              <line x1="260" y1="114" x2="334" y2="146" stroke="rgba(212, 212, 212,0.45)" strokeWidth="1.1" />
              <rect x="334" y="38" width="64" height="30" rx="4" fill="#0E1014" stroke="rgba(212, 212, 212,0.4)" />
              <text x="366" y="56" textAnchor="middle" fill="#EDEDED" fontSize="8" fontFamily="monospace">
                ACTUATORS
              </text>
              <rect x="334" y="132" width="64" height="30" rx="4" fill="#0E1014" stroke="rgba(212, 212, 212,0.4)" />
              <text x="366" y="150" textAnchor="middle" fill="#EDEDED" fontSize="8" fontFamily="monospace">
                MECHANISM
              </text>
            </svg>
          </div>

          <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
            <span>FIRMWARE · KINEMATICS · AUTOMATION</span>
            <span>HARDWARE SCHEMATIC</span>
          </div>
        </div>
      )}
    </div>
  )
}
