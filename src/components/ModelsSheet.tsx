import { X } from 'lucide-react'
import type { AppState } from '../state'
import { judgedCount } from '../state'
import { ModelChip } from './ui'

export const MODEL_INFO: { name: string; short: string; where: string; step: number; anchor: string; how: string; why: string }[] = [
  {
    name: 'Jagged frontier',
    short: 'Jagged frontier',
    where: 'Step 2, Research',
    step: 1,
    anchor: 'frontier',
    how: 'Dashed cards are AI drafts that need your check. Cards marked "Your call" are human judgements. The verdict uses only your scores.',
    why: 'AI is fast at local desk research, but its quality is uneven: it can sound right and be wrong about local habits. People keep the judgement.',
  },
  {
    name: 'Rogers · Diffusion of innovations',
    short: 'Rogers',
    where: 'Step 3, Fit: bars, sliders and radar',
    step: 2,
    anchor: 'fitbars',
    how: 'Compatibility (35%) and Trialability (25%) drive the readiness score. Compatibility below 4 caps the verdict at Adapt.',
    why: 'Rogers: new products spread faster when they fit local habits (compatibility) and are cheap to try (trialability).',
  },
  {
    name: '4Ps · Tidd & Bessant',
    short: '4Ps',
    where: 'Step 4: Position tile and position options',
    step: 3,
    anchor: 'fourps',
    how: 'Keeping the home-country position shows a warning. The chosen position carries into every prototype and the verdict.',
    why: 'Innovation can change the product, process, position or paradigm. Entering a new country is often a position problem.',
  },
  {
    name: 'Houde & Hill · Prototypes',
    short: 'Houde & Hill',
    where: 'Step 4: triangle and prototype cards',
    step: 3,
    anchor: 'houde',
    how: 'Each prototype sits on the Role, Look and feel, Implementation triangle. Testing only Implementation shows a warning.',
    why: 'Houde and Hill (1997): a prototype tests the role in the customer’s life, the look and feel, or the implementation. Test the role first.',
  },
  {
    name: 'Gen Z signal',
    short: 'Gen Z signal',
    where: 'Step 2 panel, and the Gen Z number on each prototype',
    step: 1,
    anchor: 'genz',
    how: 'Shows which prototype gives a verdict in days instead of months.',
    why: 'Young customers try a new brand first and post a verdict within days, long before company reports notice.',
  },
]

export function ModelsSheet({ open, onClose, s, onGo }: { open: boolean; onClose: () => void; s: AppState; onGo: (step: number, anchor: string) => void }) {
  if (!open) return null
  const reachable = (step: number) => step <= s.maxStep && !!s.kit && !(step === 4 && judgedCount(s) < 5)
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#f3ece7]/55 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <aside
        className="glass fade-in max-h-[88dvh] w-full max-w-lg overflow-y-auto !rounded-b-none p-5 sm:!rounded-[24px]"
        style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}
        onClick={(e) => e.stopPropagation()}
        aria-label="Course models in this app"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[22px] font-semibold">Course models in LocalFit</h2>
          <button type="button" onClick={onClose} className="glass-pill grid h-10 w-10 place-items-center text-ink" aria-label="Close">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <ul className="space-y-3">
          {MODEL_INFO.map((m) => (
            <li key={m.name} className="rounded-[20px] bg-white/85 p-4">
              <ModelChip label={m.name} />
              <p className="mt-2 text-[15px] font-medium text-ink">{m.where}</p>
              <p className="mt-1 text-[15px] text-muted">{m.how}</p>
              {reachable(m.step) ? (
                <button type="button" onClick={() => onGo(m.step, m.anchor)} className="mt-3 min-h-10 rounded-full border border-line bg-white px-4 text-[14px] font-medium text-accent">
                  Show me
                </button>
              ) : (
                <p className="mt-3 text-[14px] text-muted">Available once you reach step {m.step + 1}.</p>
              )}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
