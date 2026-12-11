import { Download, Printer, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import {
  CREDENTIALS,
  EXPERIENCES,
  HIGHLIGHTS,
  PORTFOLIO_IDENTITY,
  PROJECTS,
  TECH_STACK,
} from '../../data/portfolio'

interface ResumeModalProps {
  open: boolean
  onClose: () => void
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/14 bg-[#0A0A0A] p-6 sm:p-10"
          >
            {/* Header Bar */}
            <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#D4D4D4] uppercase">
                  Curriculum Vitae // Summary Sheet
                </p>
                <h2 id="resume-modal-title" className="mt-1 font-serif text-3xl text-[#EDEDED]">
                  {PORTFOLIO_IDENTITY.name}
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                {PORTFOLIO_IDENTITY.resumePath && (
                  <a
                    href={PORTFOLIO_IDENTITY.resumePath}
                    download
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EDEDED] px-4 py-2 text-xs font-semibold text-[#050505] hover:bg-[#FFFFFF]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-[#EDEDED] hover:border-[#D4D4D4]/60"
                >
                  <Printer className="h-3.5 w-3.5 text-[#D4D4D4]" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#8E8E8E] hover:text-[#EDEDED]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Structured CV Body */}
            <div className="space-y-8 text-sm">
              <div className="border-b border-white/8 pb-6">
                <p className="font-mono text-[11px] text-[#D4D4D4]">
                  {PORTFOLIO_IDENTITY.locationFull} · {PORTFOLIO_IDENTITY.roles.join(' · ')}
                </p>
                <p className="mt-3 leading-relaxed text-[#C7CCD6]">
                  {PORTFOLIO_IDENTITY.shortIntro}
                </p>
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="mb-4 font-mono text-[10.5px] tracking-[0.18em] text-[#D4D4D4] uppercase">
                    Experience &amp; Leadership
                  </h3>
                  <div className="space-y-4">
                    {EXPERIENCES.map((exp) => (
                      <div key={exp.id} className="border-l border-white/12 pl-4">
                        <p className="font-medium text-[#EDEDED]">{exp.role}</p>
                        <p className="text-xs text-[#8E8E8E]">{exp.organization}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#7E8594]">
                          {exp.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 font-mono text-[10.5px] tracking-[0.18em] text-[#D4D4D4] uppercase">
                    Selected Work &amp; Highlights
                  </h3>
                  <div className="space-y-4">
                    {PROJECTS.map((proj) => (
                      <div key={proj.id} className="border-l border-white/12 pl-4">
                        <p className="font-medium text-[#EDEDED]">{proj.title}</p>
                        <p className="font-mono text-[10.5px] text-[#D4D4D4]">
                          {proj.stack.join(' · ')}
                        </p>
                      </div>
                    ))}
                    <div className="pt-2">
                      {HIGHLIGHTS.map((h) => (
                        <p key={h.id} className="mt-1.5 text-xs text-[#8E8E8E]">
                          • {h.title}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-8 border-t border-white/8 pt-6 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 font-mono text-[10.5px] tracking-[0.18em] text-[#D4D4D4] uppercase">
                    Technical Capabilities
                  </h3>
                  <div className="space-y-2 text-xs text-[#C7CCD6]">
                    {TECH_STACK.map((cat) => (
                      <p key={cat.id}>
                        <span className="font-medium text-[#EDEDED]">{cat.title}:</span>{' '}
                        {cat.items.map((i) => i.name).join(', ')}
                      </p>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-mono text-[10.5px] tracking-[0.18em] text-[#D4D4D4] uppercase">
                    Credentials
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#C7CCD6]">
                    {CREDENTIALS.map((c) => (
                      <li key={c.id}>
                        • {c.title} — <span className="text-[#8E8E8E]">{c.issuer}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
