import { useState } from 'react'
import { ScanEye, Rocket, Telescope, Gauge, Shapes, Flag, BookOpen } from 'lucide-react'
import { PRESETS } from '../data/presets'
import type { AppState } from '../state'
import { draftIds, judgedCount } from '../state'
import { Sheet, Avatar, initials } from './ui'
import { MODEL_INFO } from './ModelsSheet'

export const STEPS = [
  { label: 'Setup', model: 'The problem', Icon: Rocket },
  { label: 'Research', model: 'Jagged frontier: AI drafts', Icon: Telescope },
  { label: 'Fit', model: 'Rogers: your judgement', Icon: Gauge },
  { label: 'Re-position and prototype', model: '4Ps and Houde & Hill', Icon: Shapes },
  { label: 'Verdict', model: 'Go, Adapt or Don’t go yet', Icon: Flag },
]

const AV = ['SB', 'ŠB', 'PB']
export function CaseAvatar({ s, size = 36 }: { s: AppState; size?: number }) {
  const i = PRESETS.findIndex((p) => p.id === s.presetId)
  return <Avatar text={i >= 0 ? AV[i] : initials(s.setup.productName || 'New case') || 'LF'} i={i >= 0 ? i : 3} size={size} />
}

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" fill="#7A1F3D" />
      <circle cx="16" cy="14" r="3.6" fill="#fff" />
      <path d="M7 20.5h18" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span data-wordmark className={`tracking-[-0.05em] ${className}`}>
      Land<span className="serif tracking-normal">fall</span>
    </span>
  )
}

const reachableFn = (s: AppState) => (i: number) => i <= s.maxStep && !(i === 4 && judgedCount(s) < 5)

export function LensToggle({ on, onToggle, className = '' }: { on: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      className={`glass-pill inline-flex min-h-9 items-center gap-1.5 px-3 text-[13px] font-medium ${on ? '!bg-accent !text-white !border-accent' : 'text-ink'} ${className}`}
    >
      <ScanEye size={16} strokeWidth={1.75} /> Model lens
    </button>
  )
}

/** Mobile and tablet: glass top bar with the step segments. */
export function TopBar({ s, onStep, onModels, lens, onLens }: { s: AppState; onStep: (i: number) => void; onModels: () => void; lens: boolean; onLens: () => void }) {
  const reachable = reachableFn(s)
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 lg:hidden">
      <div className="glass px-4 pb-2 pt-3">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-[17px] font-semibold text-ink">
            <Mark /> <Wordmark className="text-[20px]" />
          </span>
          <span className="ml-auto flex items-center gap-2">
            <LensToggle on={lens} onToggle={onLens} />
            <button type="button" onClick={onModels} className="glass-pill min-h-9 px-3 text-[13px] font-medium text-ink">
              Models
            </button>
          </span>
        </div>
        <div className="mt-1 text-[13px] text-ink">
          Step {s.step + 1} of 5 · {STEPS[s.step].label}
        </div>
        <ol className="mt-2 grid grid-cols-5 gap-1.5" aria-label="Steps">
          {STEPS.map((st, i) => (
            <li key={st.label}>
              <button
                type="button"
                disabled={!reachable(i)}
                onClick={() => onStep(i)}
                aria-label={`Step ${i + 1}: ${st.label}`}
                aria-current={i === s.step ? 'step' : undefined}
                className="block w-full py-2"
              >
                <span className={`block h-1 rounded-full ${i <= s.step ? 'bg-accent' : reachable(i) ? 'bg-rose' : 'bg-ink/15'}`} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </header>
  )
}

/** Desktop: floating glass sidebar. */
export function Sidebar({ s, onStep }: { s: AppState; onStep: (i: number) => void }) {
  const reachable = reachableFn(s)
  const [info, setInfo] = useState<number | null>(null)
  const ids = draftIds(s)
  const verified = ids.filter((i) => s.verified[i]).length
  return (
    <aside className="glass sidebar-glass fixed bottom-4 left-4 top-4 z-30 hidden w-[260px] flex-col p-4 lg:flex">
      <div className="flex items-center gap-2 px-2 pt-1 text-[18px] font-semibold">
        <Mark /> <Wordmark className="text-[20px]" />
      </div>
      <nav className="mt-6" aria-label="Steps">
        <div className="px-2 pb-2 text-[13px] text-muted">Steps</div>
        <ol className="relative space-y-1">
          <span
            className="glass-pill absolute left-0 right-0 h-11 transition-transform duration-[420ms] ease-[cubic-bezier(0.34,1.45,0.64,1)]"
            style={{ transform: `translateY(${s.step * 48}px)` }}
            aria-hidden
          />
          {STEPS.map((st, i) => (
            <li key={st.label}>
              <button
                type="button"
                disabled={!reachable(i)}
                onClick={() => onStep(i)}
                aria-current={i === s.step ? 'step' : undefined}
                className="relative flex h-11 w-full items-center gap-3 rounded-full px-3 text-left text-[15px] text-ink disabled:text-ink/40"
              >
                <st.Icon size={18} strokeWidth={1.5} className={i === s.step ? 'text-accent' : ''} />
                <span className="min-w-0 flex-1 truncate">{st.label}</span>
                <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-semibold tabular-nums ${i === s.step ? 'bg-accent text-white' : 'bg-white/70 text-muted'}`}>
                  {i + 1}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <div className="mt-6">
        <div className="px-2 pb-2 text-[13px] text-muted">Course models</div>
        <ul className="space-y-0.5">
          {MODEL_INFO.slice(0, 4).map((m, i) => (
            <li key={m.name}>
              <button type="button" onClick={() => setInfo(i)} className="flex h-10 w-full items-center gap-3 rounded-full px-3 text-left text-[14px] text-ink hover:bg-white/50">
                <BookOpen size={16} strokeWidth={1.5} className="text-muted" />
                <span className="truncate">{m.short}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto px-2">
        <div className="flex justify-between text-[13px] text-ink">
          <span>Frontier</span>
          <span>
            {ids.length ? `${verified}/${ids.length} verified` : 'not started'}
          </span>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: ids.length ? `${(verified / ids.length) * 100}%` : '0%' }} />
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-white/60 pt-4">
          <CaseAvatar s={s} />
          <div className="min-w-0">
            <div className="truncate text-[14px] font-semibold">{s.setup.productName || 'New case'}</div>
            <div className="truncate text-[12px] text-muted">{s.setup.targetCountry ? `${s.setup.homeCountry || 'Home'} → ${s.setup.targetCountry}` : 'Pick a case to start'}</div>
          </div>
        </div>
      </div>
      {info !== null && (
        <Sheet title={MODEL_INFO[info].name} onClose={() => setInfo(null)}>
          <p>{MODEL_INFO[info].why}</p>
          <p className="mt-2 text-muted">Where: {MODEL_INFO[info].where}</p>
        </Sheet>
      )}
    </aside>
  )
}
