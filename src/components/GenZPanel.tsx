import type { AppState, Update } from '../state'
import { AiDraft, Avatar, ModelChip } from './ui'

const MOOD: Record<number, string> = { [-2]: 'Negative', [-1]: 'Doubtful', 0: 'Neutral', 1: 'Positive', 2: 'Excited' }

export function GenZPanel({ s, update }: { s: AppState; update: Update }) {
  if (!s.kit) return null
  const avg = s.kit.personas.reduce((a, p) => a + p.sentiment, 0) / s.kit.personas.length
  const mood = avg <= -0.5 ? 'mostly negative' : avg < 0.5 ? 'mixed' : 'mostly positive'
  const fastest = [...s.kit.prototypes].sort((a, b) => a.genZDays - b.genZDays).slice(0, 2)
  return (
    <section id="genz" className="space-y-3 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[20px] font-semibold">Gen Z early signal</h3>
        <ModelChip label="Gen Z signal" why="Young customers try a new brand first and share their verdict online within days, long before company reports notice. This panel helps you pick which test to run first." />
      </div>
      <AiDraft model="Gen Z early signal (simulated)" verified={!!s.verified.genz} onVerify={(v) => update((st) => ({ ...st, verified: { ...st.verified, genz: v } }))}>
        <p className="mb-4 text-[15px] text-muted">
          Simulation, not real data. Five imagined young people in {s.setup.targetCountry}. Use it only to choose which prototype to run.
        </p>
        <ul className="divide-y divide-line">
          {s.kit.personas.map((p) => (
            <li key={p.name} className="flex gap-3 py-3">
              <Avatar text={p.name.slice(0, 2).toUpperCase()} i={p.name.length} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[14px]">
                  <span className="font-medium text-ink">@{p.name.toLowerCase()}_{p.age}</span>
                  <span className="truncate text-muted">{p.city} · {p.platform}</span>
                  <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[12px] text-muted">
                    <span className={`h-2 w-2 rounded-full ${p.sentiment > 0 ? 'bg-good' : p.sentiment < 0 ? 'bg-red' : 'bg-amber'}`} />
                    {MOOD[p.sentiment]}
                  </span>
                </div>
                <p className="mt-0.5 text-[15px] leading-snug text-ink">“{p.post}”</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-line pt-3 text-[15px] text-ink">
          Signal is {mood}. Fastest verdict:{' '}
          {fastest.map((f, i) => (
            <span key={f.id}>
              {i > 0 && ' or '}
              <span className="font-medium">{f.name}</span> (about {f.genZDays} day{f.genZDays > 1 ? 's' : ''})
            </span>
          ))}
          . Run these before anything that takes months.
        </p>
      </AiDraft>
    </section>
  )
}
