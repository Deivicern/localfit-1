import { X } from 'lucide-react'
import type { AppState } from '../state'
import { judgedCount } from '../state'
import { ModelChip } from './ui'

const MODELS: { name: string; where: string; step: number; anchor: string; how: string }[] = [
  {
    name: 'Jagged frontier',
    where: 'Step 2, Research',
    step: 1,
    anchor: 'frontier',
    how: 'Dashed cards are AI drafts that need your check. Solid black cards are your calls. The verdict uses only your scores.',
  },
  {
    name: 'Rogers · Diffusion of innovations',
    where: 'Step 3, Fit: sliders and radar',
    step: 2,
    anchor: 'radar',
    how: 'Compatibility (35%) and Trialability (25%) drive the readiness score. Compatibility below 4 caps the verdict at Adapt.',
  },
  {
    name: '4Ps · Tidd & Bessant',
    where: 'Step 4: Position tile and position options',
    step: 3,
    anchor: 'fourps',
    how: 'Keeping the home-country position shows a warning. The chosen position carries into every prototype and the verdict.',
  },
  {
    name: 'Houde & Hill · Prototypes',
    where: 'Step 4: triangle and prototype cards',
    step: 3,
    anchor: 'houde',
    how: 'Each prototype sits on the Role, Look and feel, Implementation triangle. Testing only Implementation shows a warning.',
  },
  {
    name: 'Gen Z signal',
    where: 'Step 2 panel, and the Gen Z line on each prototype',
    step: 1,
    anchor: 'genz',
    how: 'Shows which prototype gives a verdict in days instead of months.',
  },
]

export function ModelsSheet({ open, onClose, s, onGo }: { open: boolean; onClose: () => void; s: AppState; onGo: (step: number, anchor: string) => void }) {
  if (!open) return null
  const reachable = (step: number) => step <= s.maxStep && !!s.kit && !(step === 4 && judgedCount(s) < 5)
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <aside className="fade-in h-full w-full max-w-md overflow-y-auto border-l border-line bg-bg p-5" onClick={(e) => e.stopPropagation()} aria-label="Course models in this app">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[22px] font-semibold">Course models in LocalFit</h2>
          <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white text-muted" aria-label="Close">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <ul className="space-y-3">
          {MODELS.map((m) => (
            <li key={m.name} className="rounded-2xl border border-line bg-white p-5">
              <ModelChip label={m.name} />
              <p className="mt-3 text-[15px] font-medium text-ink">{m.where}</p>
              <p className="mt-1 text-[15px] text-muted">{m.how}</p>
              {reachable(m.step) ? (
                <button type="button" onClick={() => onGo(m.step, m.anchor)} className="mt-3 min-h-11 rounded-xl border border-line px-4 text-[15px] font-medium text-accent">
                  Show me
                </button>
              ) : (
                <p className="mt-3 text-[14px] text-faint">Available once you reach step {m.step + 1}.</p>
              )}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
