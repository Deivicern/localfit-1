import type { AppState } from '../state'
import { frontierPct, judgedCount } from '../state'

export const STEPS = [
  { label: 'Setup', model: 'The problem' },
  { label: 'Research', model: 'Frontier · AI' },
  { label: 'Fit', model: 'Rogers · Human' },
  { label: 'Re-position & Prototype', model: '4Ps · Houde & Hill' },
  { label: 'Verdict', model: 'Go / Adapt' },
]

export function TopBar({
  s,
  onStep,
  onModels,
}: {
  s: AppState
  onStep: (i: number) => void
  onModels: () => void
}) {
  const pct = frontierPct(s)
  const verdictLocked = judgedCount(s) < 5
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0b0d]/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 pt-3">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="h-7 w-7" />
          <span className="text-xl font-extrabold tracking-tight">
            Local<span className="grad-text">Fit</span>
          </span>
        </div>
        <span className="hidden rounded-full border border-white/15 px-2 py-0.5 text-[12px] text-zinc-400 sm:inline">Demo data · built in</span>
        <div className="ml-auto flex items-center gap-2">
          <div
            className="flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/10 px-3 py-1"
            title="Frontier meter: share of AI drafts a human has verified"
          >
            <span className="text-[12px] font-semibold text-violet-200">
              <span className="hidden sm:inline">Frontier </span>
              {pct}%
            </span>
            <span className="relative h-2 w-12 overflow-hidden rounded-full bg-zinc-800 sm:w-16">
              <span className="absolute inset-y-0 left-0 bg-violet-400 transition-all" style={{ width: `${pct}%` }} />
            </span>
          </div>
          <button
            type="button"
            onClick={onModels}
            className="min-h-10 rounded-full border border-white/15 bg-white/5 px-3 text-[13px] font-semibold text-zinc-100 hover:bg-white/10"
          >
            Models
          </button>
        </div>
      </div>
      <nav aria-label="Steps" className="mx-auto max-w-5xl px-4 pb-3 pt-3">
        <ol className="grid grid-cols-5 gap-1.5">
          {STEPS.map((st, i) => {
            const reachable = i <= s.maxStep && !(i === 4 && verdictLocked)
            const active = i === s.step
            const done = i < s.step
            return (
              <li key={st.label}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onStep(i)}
                  className={`w-full rounded-lg px-1 py-1.5 text-left transition ${active ? 'bg-white/10' : ''} disabled:opacity-40`}
                >
                  <span
                    className={`block h-1.5 rounded-full ${
                      active ? 'bg-gradient-to-r from-amber-500 to-rose-400' : done ? 'bg-amber-500/60' : 'bg-zinc-700'
                    }`}
                  />
                  <span className={`mt-1 block truncate text-[12px] font-semibold sm:text-[13px] ${active ? 'text-zinc-50' : 'text-zinc-400'}`}>
                    {i + 1}. {st.label}
                  </span>
                  <span className="hidden truncate text-[11px] text-zinc-500 sm:block">{st.model}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    </header>
  )
}
