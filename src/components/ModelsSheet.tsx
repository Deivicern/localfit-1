import type { AppState } from '../state'
import { judgedCount } from '../state'
import { ModelChip, type ModelId } from './ui'

const MODELS: { id: ModelId; name: string; where: string; step: number; anchor: string; how: string }[] = [
  {
    id: 'frontier',
    name: 'Jagged frontier',
    where: 'Step 2 Research + Frontier meter (top bar)',
    step: 1,
    anchor: 'root',
    how: 'Violet dashed = AI DRAFT (needs Verify). Orange solid = HUMAN CALL. The verdict is computed only from human scores.',
  },
  {
    id: 'rogers',
    name: "Rogers' diffusion attributes",
    where: 'Step 3 Fit: sliders + radar → Step 5 readiness',
    step: 2,
    anchor: 'compat',
    how: 'Compatibility (35%) and Trialability (25%) drive the readiness score; Compatibility < 4 caps the verdict at ADAPT.',
  },
  {
    id: 'fourps',
    name: '4Ps of innovation (Tidd & Bessant)',
    where: 'Step 4: Position tile + position options',
    step: 3,
    anchor: 'fourps',
    how: 'Keeping the home position triggers a warning; the chosen position appears on every prototype and in the verdict.',
  },
  {
    id: 'houde',
    name: 'Houde & Hill (1997) prototypes',
    where: 'Step 4: triangle + prototype cards',
    step: 3,
    anchor: 'houde',
    how: 'Each prototype sits on the Role / Look & feel / Implementation triangle. Testing only Implementation triggers a warning.',
  },
  {
    id: 'genz',
    name: 'Gen Z early signal',
    where: 'Step 2: simulated panel + ⚡ tag on each prototype',
    step: 1,
    anchor: 'genz',
    how: 'Shows which prototype gives a verdict in days instead of months.',
  },
]

export function ModelsSheet({ open, onClose, s, onGo }: { open: boolean; onClose: () => void; s: AppState; onGo: (step: number, anchor: string) => void }) {
  if (!open) return null
  const reachable = (step: number) => step <= s.maxStep && !!s.kit && !(step === 4 && judgedCount(s) < 5)
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onClick={onClose}>
      <aside
        className="fade-in h-full w-full max-w-md overflow-y-auto border-l border-white/10 bg-zinc-950 p-5"
        onClick={(e) => e.stopPropagation()}
        aria-label="Course models in this app"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Course models in LocalFit</h2>
          <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-xl" aria-label="Close">
            ✕
          </button>
        </div>
        <ul className="space-y-3">
          {MODELS.map((m) => (
            <li key={m.id} className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
              <ModelChip model={m.id} label={m.name} />
              <p className="mt-2 text-[15px] font-semibold text-zinc-100">Where: {m.where}</p>
              <p className="mt-1 text-[15px] text-zinc-400">{m.how}</p>
              {reachable(m.step) ? (
                <button
                  type="button"
                  onClick={() => onGo(m.step, m.anchor)}
                  className="mt-3 min-h-11 rounded-xl border border-amber-400/50 px-4 text-[15px] font-semibold text-amber-200 hover:bg-amber-500/10"
                >
                  Go there →
                </button>
              ) : (
                <p className="mt-3 text-[14px] text-zinc-500">🔒 Unlocks when you reach step {m.step + 1}.</p>
              )}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
