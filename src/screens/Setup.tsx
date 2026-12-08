import type { AppState, Update } from '../state'
import { PRESETS } from '../data/presets'
import type { SetupData } from '../types'
import { Btn, ModelChip } from '../components/ui'

const FIELDS: { key: keyof SetupData; label: string; placeholder: string; long?: boolean }[] = [
  { key: 'productName', label: 'Product / brand', placeholder: 'e.g. Starbucks' },
  { key: 'description', label: 'Short description', placeholder: 'What is it, how is it sold at home?', long: true },
  { key: 'homeCountry', label: 'Home country', placeholder: 'e.g. United States' },
  { key: 'targetCountry', label: 'Target country', placeholder: 'e.g. Australia' },
  { key: 'homePrice', label: 'Home price', placeholder: 'e.g. $3.50' },
  { key: 'category', label: 'Category', placeholder: 'e.g. Coffee / café' },
]

export function Setup({ s, update, onNext }: { s: AppState; update: Update; onNext: () => void }) {
  const ready = s.setup.productName.trim() && s.setup.targetCountry.trim()
  const load = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!
    update((st) => ({ ...st, setup: { ...p.setup }, presetId: p.id }))
  }
  return (
    <div className="space-y-6">
      {/* Problem framing: user + fact */}
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950 p-5 sm:p-8">
        <div className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-amber-400">Pre-launch market-fit test kit</div>
        <h1 className="text-[28px] font-extrabold leading-tight sm:text-5xl">
          Don't launch a product <span className="grad-text">the new country doesn't want.</span>
        </h1>
        <p className="mt-4 text-[17px] text-zinc-300">
          For the <b className="text-zinc-50">expansion manager at a brand about to enter a new country</b>: test cheaply whether your product fits local habits —
          before you open at full scale.
        </p>
        <figure className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4">
          <blockquote className="text-[16px] leading-snug text-rose-50">
            <b>Starbucks entered Australia in 2000</b> and grew fast — but Australians had a strong café culture and found its coffee too sweet and too
            expensive. <b>In 2008 it closed over 70% of its stores.</b>
          </blockquote>
          <figcaption className="mt-2 text-[13px] text-rose-200/80">Source: CNBC, July 2018</figcaption>
        </figure>
        <div className="mt-4 flex flex-wrap gap-2">
          <ModelChip model="frontier" label="Jagged frontier" why="AI is fast at local research but bad at judging fit — LocalFit splits the work: AI drafts, humans decide." />
          <ModelChip model="rogers" label="Rogers · diffusion" why="Compatibility and trialability predict whether locals adopt a new product." />
          <ModelChip model="fourps" label="4Ps · Position" why="Often the product is fine — the position (who it's for, what it means) must change per country." />
          <ModelChip model="houde" label="Houde & Hill prototypes" why="Cheap prototypes test Role, Look & feel or Implementation — test the right question first." />
          <ModelChip model="genz" label="Gen Z early signal" why="Young customers share a verdict online within days — faster than any company report." />
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <div className="mb-2 text-[15px] font-semibold text-zinc-300">Quick start — load a case:</div>
          <div className="grid gap-2 sm:grid-cols-3">
            {PRESETS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => load(p.id)}
                className={`min-h-14 rounded-xl border px-4 py-3 text-left text-[16px] font-semibold transition active:scale-[0.98] ${
                  s.presetId === p.id
                    ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                    : i === 0
                      ? 'border-amber-400/50 bg-amber-500/5 text-zinc-50 hover:bg-amber-500/10'
                      : 'border-white/15 bg-white/5 text-zinc-100 hover:bg-white/10'
                }`}
              >
                {i === 0 ? '▶ Load demo: ' : ''}
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} className={`block ${f.long ? 'sm:col-span-2' : ''}`}>
              <span className="mb-1.5 block text-[15px] font-medium text-zinc-300">{f.label}</span>
              {f.long ? (
                <textarea
                  rows={3}
                  value={s.setup[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => update((st) => ({ ...st, setup: { ...st.setup, [f.key]: e.target.value } }))}
                  className="w-full rounded-xl border border-white/15 bg-zinc-900 px-4 py-3 text-[16px] text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-amber-400"
                />
              ) : (
                <input
                  value={s.setup[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => update((st) => ({ ...st, setup: { ...st.setup, [f.key]: e.target.value } }))}
                  className="min-h-12 w-full rounded-xl border border-white/15 bg-zinc-900 px-4 py-3 text-[16px] text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-amber-400"
                />
              )}
            </label>
          ))}
        </div>
        <Btn onClick={onNext} disabled={!ready} className="w-full sm:w-auto">
          {ready ? 'Run local research →' : 'Enter a product and target country'}
        </Btn>
      </section>
    </div>
  )
}
