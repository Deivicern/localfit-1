import type { AppState, Update } from '../state'
import { AiDraft, ModelChip } from './ui'

export function GenZPanel({ s, update }: { s: AppState; update: Update }) {
  if (!s.kit) return null
  const avg = s.kit.personas.reduce((a, p) => a + p.sentiment, 0) / s.kit.personas.length
  const mood = avg <= -0.5 ? 'Mostly negative' : avg < 0.5 ? 'Mixed' : 'Mostly positive'
  const fastest = [...s.kit.prototypes].sort((a, b) => a.genZDays - b.genZDays).slice(0, 2)
  return (
    <section id="genz" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-xl font-bold">Gen Z early-signal panel</h3>
        <ModelChip
          model="genz"
          label="Gen Z early signal"
          why="Young customers try a new brand first and post a verdict within days — long before company reports notice."
        />
      </div>
      <AiDraft verified={!!s.verified.genz} onVerify={(v) => update((st) => ({ ...st, verified: { ...st.verified, genz: v } }))}>
        <p className="mb-3 rounded-lg bg-black/30 px-3 py-2 text-[14px] text-violet-200">
          ⚗️ <b>Simulation, not real data.</b> 5 imagined young locals in {s.setup.targetCountry}. Use it only to choose <i>which</i> prototype to run.
        </p>
        <ul className="space-y-2.5">
          {s.kit.personas.map((p) => (
            <li key={p.name} className="rounded-xl border border-white/10 bg-zinc-950/70 p-3">
              <div className="flex items-center gap-2 text-[14px]">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-400 font-bold text-zinc-950">
                  {p.name[0]}
                </span>
                <b className="text-zinc-100">@{p.name.toLowerCase()}_{p.age}</b>
                <span className="text-zinc-500">· {p.city} · {p.platform}</span>
                <span className="ml-auto text-2xl" aria-label="sentiment">{p.emoji}</span>
              </div>
              <p className="mt-1.5 text-[16px] leading-snug text-zinc-200">{p.post}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 rounded-lg border border-lime-400/30 bg-lime-500/10 px-3 py-2 text-[15px] text-lime-100">
          <b>Signal: {mood}</b> ({avg >= 0 ? '+' : ''}{avg.toFixed(1)} on −2…+2). Fastest verdict: run{' '}
          {fastest.map((f, i) => (
            <span key={f.id}>
              {i > 0 && ' or '}
              <b>{f.name}</b> (~{f.genZDays}d)
            </span>
          ))}{' '}
          before anything that takes months.
        </div>
      </AiDraft>
    </section>
  )
}
