import type { AppState } from '../state'
import { judgedCount } from '../state'

export const STEPS = [
  { label: 'Setup', model: 'The problem' },
  { label: 'Research', model: 'Jagged frontier: AI drafts' },
  { label: 'Fit', model: 'Rogers: your judgement' },
  { label: 'Re-position and prototype', model: '4Ps and Houde & Hill' },
  { label: 'Verdict', model: 'Go, Adapt or Don’t go yet' },
]

export function TopBar({ s, onStep, onModels }: { s: AppState; onStep: (i: number) => void; onModels: () => void }) {
  const verdictLocked = judgedCount(s) < 5
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 pt-3">
        <span className="flex items-center gap-2 text-[18px] font-semibold text-ink">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
          LocalFit
        </span>
        <button
          type="button"
          onClick={onModels}
          className="ml-auto min-h-10 rounded-xl border border-line bg-white px-3 text-[14px] font-medium text-ink"
        >
          Course models
        </button>
      </div>
      <nav aria-label="Steps" className="mx-auto max-w-3xl px-5 pb-3 pt-2">
        <div className="mb-2 text-[14px] text-muted">
          Step {s.step + 1} of 5 · <span className="text-ink">{STEPS[s.step].label}</span>
        </div>
        <ol className="grid grid-cols-5 gap-1.5">
          {STEPS.map((st, i) => {
            const reachable = i <= s.maxStep && !(i === 4 && verdictLocked)
            return (
              <li key={st.label}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onStep(i)}
                  aria-label={`Step ${i + 1}: ${st.label}`}
                  aria-current={i === s.step ? 'step' : undefined}
                  className="block w-full py-2"
                >
                  <span className={`block h-1 rounded-full ${i <= s.step ? 'bg-accent' : reachable ? 'bg-dash' : 'bg-line'}`} />
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    </header>
  )
}
