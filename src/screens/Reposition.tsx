import type { AppState, Update } from '../state'
import { AiDraft, Avatar, Card, HumanCall, ModelChip, SectionTitle, Serif, initials } from '../components/ui'
import { Triangle } from '../components/Triangle'
import { HH_LABEL, dominant } from '../lib/scoring'

const FOUR_PS = [
  { k: 'Product', d: 'What you sell' },
  { k: 'Process', d: 'How you make it' },
  { k: 'Position', d: 'Who it is for' },
  { k: 'Paradigm', d: 'Business model' },
]

export function planTotals(s: AppState) {
  const sel = s.kit?.prototypes.filter((p) => s.selected.includes(p.id)) ?? []
  return {
    sel,
    cost: sel.reduce((a, p) => a + p.costEur, 0),
    days: sel.reduce((a, p) => Math.max(a, p.days), 0),
    signal: sel.length ? Math.min(...sel.map((p) => p.genZDays)) : 0,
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
        title={<>Change the position, then test it <Serif>small</Serif>.</>}
        sub="First pick a local position. Then choose cheap prototypes. Each one sits on the Houde & Hill triangle according to what it tests."
      />

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <section id="fourps" className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[20px] font-semibold">Types of innovation</h3>
            <ModelChip label="4Ps · Tidd & Bessant" why="Innovation can change the product, the process, the position or the paradigm. Entering a new country is often a position problem: the same product needs a different meaning and customer." />
          </div>
          <div className="grid grid-cols-4 gap-2" data-model="4Ps · Tidd & Bessant">
            {FOUR_PS.map((p) => {
              const on = p.k === 'Position'
              return (
                <div key={p.k} className={`card p-3 ${on ? '!border-2 !border-accent' : 'opacity-60'}`}>
                  <div className={`text-[14px] font-semibold ${on ? 'text-accent' : 'text-ink'}`}>{p.k}</div>
                  <div className="text-[12px] leading-snug text-muted">{p.d}</div>
                </div>
              )
            })}
          </div>
          <AiDraft model="4Ps · Position innovation" extra={<ModelChip label="4Ps · Position" />}>
            <p className="mb-3 text-[15px] text-muted">AI proposes positions for {s.setup.targetCountry}. You choose one. It carries into the prototypes and the verdict.</p>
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
                    className={`block w-full rounded-2xl border p-4 text-left ${on ? 'border-accent bg-accent-soft' : 'border-line bg-white'}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? 'border-accent' : 'border-dash'}`}>
                        {on && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                      </span>
                      <div>
                        <div className="text-[16px] font-semibold text-ink">{p.title}</div>
                        {p.home && <div className="text-[13px] text-muted">Home-country position</div>}
                        <div className="mt-1 text-[15px] text-muted">{p.pitch}</div>
                        <div className={`mt-1 text-[14px] ${p.home ? 'text-red' : 'text-good'}`}>{p.home ? p.fixesGap : `Fixes: ${p.fixesGap}`}</div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </AiDraft>
        </section>

        <div id="houde" className="space-y-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[20px] font-semibold">What each test tests</h3>
            <ModelChip label="Houde & Hill · Prototypes" why="Houde and Hill (1997): a prototype tests the Role (does it fit the customer’s life?), the Look and feel, or the Implementation. Test the Role first: it is the cheapest place to be wrong." />
          </div>
          <Card model="Houde & Hill · Triangle" className="lg:sticky lg:top-20">
            <Triangle protos={kit.prototypes} selected={s.selected} onPick={pick} />
            <p className="text-center text-[14px] text-muted">Tap a dot or a card to add it to the test plan.</p>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4">
              <div><div className="text-[13px] text-muted">Test budget</div><div className="text-[22px] font-semibold tabular-nums">€{t.cost.toLocaleString('en')}</div></div>
              <div><div className="text-[13px] text-muted">Days</div><div className="text-[22px] font-semibold tabular-nums">{t.days}</div></div>
              <div><div className="text-[13px] text-muted">Tests</div><div className="text-[22px] font-semibold tabular-nums">{t.sel.length}</div></div>
            </div>
          </Card>
        </div>
      </div>

      <section className="space-y-4">
        <h3 className="text-[20px] font-semibold">Cheap test prototypes</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {kit.prototypes.map((p, i) => {
            const on = s.selected.includes(p.id)
            const d = dominant(p)
            return (
              <div
                key={p.id}
                id={`proto-${p.id}`}
                data-model={`Houde & Hill · ${HH_LABEL[d]}`}
                className={`flex flex-col rounded-[20px] border p-5 ${on ? 'card card-lift !border-accent/50' : 'border-dashed border-dash bg-white/60'}`}
              >
                <div className="flex items-start gap-3">
                  <Avatar text={initials(p.name)} i={i} />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[16px] font-semibold leading-snug text-ink">{p.name}</h4>
                    <div className="mt-0.5 text-[13px] text-muted">{on ? 'Your call' : 'AI draft'} · {p.testWith}</div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium ${on ? 'bg-accent text-white' : 'bg-tag text-muted'}`}>
                    {on ? 'Selected' : 'Optional'}
                  </span>
                </div>
                <div className="mt-3"><ModelChip label={`Houde & Hill · ${HH_LABEL[d]}`} /></div>
                <p className="mt-3 text-[15px] text-muted">{p.description}</p>
                {pos && !pos.home && <p className="mt-2 text-[14px] text-accent">Tests the position “{pos.title}”</p>}
                <dl className="mt-3 space-y-2 text-[14px]">
                  <div><dt className="text-[12px] text-muted">Pass metric</dt><dd>{p.metric}</dd></div>
                  <div><dt className="text-[12px] text-muted">Kill criterion</dt><dd>{p.kill}</dd></div>
                </dl>
                <div className="mt-auto pt-4">
                  <div className="grid grid-cols-3 gap-2 border-t border-line pt-3 text-[13px]">
                    <div><div className="text-muted">Cost</div><div className="text-[16px] font-semibold tabular-nums">€{p.costEur.toLocaleString('en')}</div></div>
                    <div><div className="text-muted">Days</div><div className="text-[16px] font-semibold tabular-nums">{p.days}</div></div>
                    <div><div className="text-muted">Gen Z signal</div><div className="text-[16px] font-semibold tabular-nums">{p.genZDays}d</div></div>
                  </div>
                  <label className="mt-3 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-3 text-[15px] select-none">
                    <input type="checkbox" checked={on} onChange={() => toggle(p.id)} className="h-5 w-5 accent-[#7a1f3d]" />
                    Selected for test plan
                  </label>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <HumanCall id="plan" model="Jagged frontier · Human side · test plan" title="Your test plan">
        {t.sel.length === 0 ? (
          <p className="text-muted">No prototypes selected yet.</p>
        ) : (
          <ul className="space-y-1 text-[15px] text-ink">
            {t.sel.map((p) => (
              <li key={p.id}>{p.name}: €{p.costEur.toLocaleString('en')}, {p.days} days</li>
            ))}
            <li className="pt-2 font-semibold">Total €{t.cost.toLocaleString('en')}, about {t.days} days in parallel</li>
          </ul>
        )}
      </HumanCall>
    </div>
  )
}
