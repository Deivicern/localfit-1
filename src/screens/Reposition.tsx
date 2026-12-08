import type { AppState, Update } from '../state'
import { AiDraft, HumanCall, ModelChip, SectionTitle } from '../components/ui'
import { Triangle } from '../components/Triangle'
import { HH_LABEL, dominant, genZSpeed } from '../lib/scoring'

const FOUR_PS = [
  { k: 'Product', d: 'Change what you sell' },
  { k: 'Process', d: 'Change how you make / deliver it' },
  { k: 'Position', d: 'Change who it is for & what it means' },
  { k: 'Paradigm', d: 'Change the business model' },
]

export function planTotals(s: AppState) {
  const sel = s.kit?.prototypes.filter((p) => s.selected.includes(p.id)) ?? []
  return {
    sel,
    cost: sel.reduce((a, p) => a + p.costEur, 0),
    days: sel.reduce((a, p) => Math.max(a, p.days), 0),
    seqDays: sel.reduce((a, p) => a + p.days, 0),
  }
}

export function Reposition({ s, update }: { s: AppState; update: Update }) {
  if (!s.kit) return null
  const kit = s.kit
  const pos = kit.positions.find((p) => p.id === s.positionId)
  const toggle = (id: string) =>
    update((st) => ({ ...st, selected: st.selected.includes(id) ? st.selected.filter((x) => x !== id) : [...st.selected, id] }))
  const pick = (id: string) => {
    toggle(id)
    const el = document.getElementById(`proto-${id}`)
    if (el) {
      el.classList.remove('flash')
      void el.offsetWidth
      el.classList.add('flash')
    }
  }
  const t = planTotals(s)

  return (
    <div className="space-y-6">
      <SectionTitle
        kicker="Step 4 · Re-position, then prototype cheaply"
        title="Change the position, then test it small."
        sub="Pick a local position (4Ps). Then choose cheap prototypes — each one placed on the Houde & Hill triangle by what it tests."
      />

      {/* 4Ps */}
      <section id="fourps" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-xl font-bold">Types of innovation</h3>
          <ModelChip model="fourps" label="4Ps · Tidd & Bessant" why="Innovation can change the product, process, position or paradigm. Entering a new country is mostly a POSITION problem." />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {FOUR_PS.map((p) => {
            const on = p.k === 'Position'
            return (
              <div
                key={p.k}
                className={`rounded-xl border p-3 ${on ? 'border-sky-400 bg-sky-500/15 ring-2 ring-sky-400/40' : 'border-white/10 bg-zinc-900/60 opacity-60'}`}
              >
                <div className={`text-[17px] font-bold ${on ? 'text-sky-100' : 'text-zinc-300'}`}>{p.k}{on && ' ★'}</div>
                <div className="text-[13px] leading-snug text-zinc-400">{p.d}</div>
              </div>
            )
          })}
        </div>
        <AiDraft>
          <p className="mb-3 text-[15px] text-zinc-300">AI proposes positions for {s.setup.targetCountry}. <b className="text-amber-200">You choose</b> one — it feeds into the prototypes below.</p>
          <div className="space-y-2" role="radiogroup" aria-label="Choose a position">
            {kit.positions.map((p) => {
              const on = s.positionId === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => update((st) => ({ ...st, positionId: p.id }))}
                  className={`block w-full rounded-xl border-2 p-3 text-left transition ${
                    on ? 'border-solid border-amber-500 bg-amber-500/10' : 'border-dashed border-white/15 bg-black/20 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-amber-400' : 'border-zinc-500'}`}>
                      {on && <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />}
                    </span>
                    <div>
                      <div className="text-[16px] font-semibold text-zinc-50">
                        {p.title} {p.home && <span className="ml-1 rounded bg-zinc-700 px-1.5 py-0.5 text-[11px] uppercase text-zinc-300">home position</span>}
                      </div>
                      <div className="text-[15px] text-zinc-400">{p.pitch}</div>
                      <div className={`mt-1 text-[14px] font-medium ${p.home ? 'text-rose-300' : 'text-emerald-300'}`}>
                        {p.home ? '✗ ' : '✓ Fixes: '}
                        {p.fixesGap}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </AiDraft>
      </section>

      {/* Houde & Hill */}
      <section id="houde" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-xl font-bold">Cheap test prototypes</h3>
          <ModelChip model="houde" label="Houde & Hill · What do prototypes prototype?" why="A prototype tests Role (does it fit their life?), Look & feel, or Implementation. Test Role first — it's cheapest to be wrong there." />
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-3">
          <Triangle protos={kit.prototypes} selected={s.selected} onPick={pick} />
          <p className="text-center text-[14px] text-zinc-400">Tap a dot or a card to add it to your test plan. Filled = selected.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {kit.prototypes.map((p, i) => {
            const on = s.selected.includes(p.id)
            const d = dominant(p)
            return (
              <div
                key={p.id}
                id={`proto-${p.id}`}
                className={`rounded-2xl border-2 p-4 transition ${on ? 'border-solid border-amber-500 bg-amber-500/[0.06]' : 'border-dashed border-violet-400/45 bg-violet-500/[0.03]'}`}
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[12px] font-bold uppercase tracking-wider">
                  <span className={on ? 'text-amber-300' : 'text-violet-300'}>{on ? '👤 Selected by you' : '🤖 AI draft'}</span>
                  <span className="rounded-full border border-pink-400/40 bg-pink-500/10 px-2 py-0.5 text-pink-200 normal-case tracking-normal">
                    Houde & Hill · {HH_LABEL[d]}
                  </span>
                </div>
                <h4 className="text-[17px] font-bold text-zinc-50">
                  <span className="mr-1.5 inline-grid h-6 w-6 place-items-center rounded-full bg-zinc-800 text-[13px]">{i + 1}</span>
                  {p.name}
                </h4>
                <p className="mt-1 text-[15px] text-zinc-300">{p.description}</p>
                {pos && !pos.home && <p className="mt-1 text-[14px] text-sky-200">Tests position: “{pos.title}”</p>}
                <dl className="mt-3 grid grid-cols-2 gap-2 text-[14px]">
                  <div className="rounded-lg bg-black/30 p-2"><dt className="text-zinc-500">Cost</dt><dd className="font-bold text-zinc-100">€{p.costEur.toLocaleString('en')}</dd></div>
                  <div className="rounded-lg bg-black/30 p-2"><dt className="text-zinc-500">Duration</dt><dd className="font-bold text-zinc-100">{p.days} days</dd></div>
                  <div className="col-span-2 rounded-lg bg-black/30 p-2"><dt className="text-zinc-500">Test with</dt><dd className="text-zinc-100">{p.testWith}</dd></div>
                  <div className="col-span-2 rounded-lg bg-emerald-500/10 p-2"><dt className="text-emerald-300">Pass metric (the ONE number)</dt><dd className="text-zinc-100">{p.metric}</dd></div>
                  <div className="col-span-2 rounded-lg bg-rose-500/10 p-2"><dt className="text-rose-300">Kill criterion</dt><dd className="text-zinc-100">{p.kill}</dd></div>
                </dl>
                <div className="mt-2 inline-flex rounded-full border border-lime-400/40 bg-lime-500/10 px-2.5 py-1 text-[13px] font-semibold text-lime-200">
                  ⚡ {genZSpeed(p.genZDays)}
                </div>
                <label className="mt-3 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-amber-500/40 bg-black/30 px-3 text-[16px] select-none">
                  <input type="checkbox" checked={on} onChange={() => toggle(p.id)} className="h-6 w-6 accent-amber-500" />
                  Selected for test plan
                </label>
              </div>
            )
          })}
        </div>
      </section>

      <HumanCall id="plan" title="Your test plan">
        {t.sel.length === 0 ? (
          <p className="text-zinc-400">No prototypes selected yet.</p>
        ) : (
          <>
            <ul className="mb-3 space-y-1 text-[15px] text-zinc-200">
              {t.sel.map((p) => (
                <li key={p.id}>• {p.name} — €{p.costEur.toLocaleString('en')}, {p.days}d</li>
              ))}
            </ul>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-black/40 p-3"><div className="text-[12px] text-zinc-400">Total cost</div><div className="text-xl font-extrabold">€{t.cost.toLocaleString('en')}</div></div>
              <div className="rounded-xl bg-black/40 p-3"><div className="text-[12px] text-zinc-400">Days (parallel)</div><div className="text-xl font-extrabold">{t.days}</div></div>
              <div className="rounded-xl bg-black/40 p-3"><div className="text-[12px] text-zinc-400">Tests</div><div className="text-xl font-extrabold">{t.sel.length}</div></div>
            </div>
          </>
        )}
      </HumanCall>
    </div>
  )
}
