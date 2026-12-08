import type { AppState, Update } from '../state'
import { AiDraft, Card, HumanCall, ModelChip, SectionTitle } from '../components/ui'
import { Triangle } from '../components/Triangle'
import { HH_LABEL, dominant, genZSpeed } from '../lib/scoring'

const FOUR_PS = [
  { k: 'Product', d: 'Change what you sell' },
  { k: 'Process', d: 'Change how you make or deliver it' },
  { k: 'Position', d: 'Change who it is for and what it means' },
  { k: 'Paradigm', d: 'Change the business model' },
]

export function planTotals(s: AppState) {
  const sel = s.kit?.prototypes.filter((p) => s.selected.includes(p.id)) ?? []
  return {
    sel,
    cost: sel.reduce((a, p) => a + p.costEur, 0),
    days: sel.reduce((a, p) => Math.max(a, p.days), 0),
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
    <div className="space-y-8">
      <SectionTitle
        title="Change the position, then test it small."
        sub="First pick a local position. Then choose cheap prototypes. Each one sits on the Houde & Hill triangle according to what it tests."
      />

      <section id="fourps" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[20px] font-semibold">Types of innovation</h3>
          <ModelChip label="4Ps · Tidd & Bessant" why="Innovation can change the product, the process, the position or the paradigm. Entering a new country is often a position problem: the same product needs a different meaning and customer." />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {FOUR_PS.map((p) => {
            const on = p.k === 'Position'
            return (
              <div key={p.k} className={`rounded-2xl border bg-white p-4 ${on ? 'border-accent' : 'border-line'}`}>
                <div className={`text-[16px] font-semibold ${on ? 'text-accent' : 'text-faint'}`}>{p.k}</div>
                <div className={`text-[14px] leading-snug ${on ? 'text-ink' : 'text-faint'}`}>{p.d}</div>
                {on && <div className="mt-2 text-[13px] text-accent">Focus of this step</div>}
              </div>
            )
          })}
        </div>
        <AiDraft extra={<ModelChip label="4Ps · Position" />}>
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
                  className={`block w-full rounded-xl border p-4 text-left transition ${on ? 'border-accent bg-accent-soft' : 'border-line bg-white'}`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? 'border-accent' : 'border-dash'}`}>
                      {on && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                    </span>
                    <div>
                      <div className="text-[16px] font-semibold text-ink">{p.title}</div>
                      {p.home && <div className="text-[13px] text-muted">Home-country position</div>}
                      <div className="mt-1 text-[15px] text-muted">{p.pitch}</div>
                      <div className={`mt-1 text-[14px] ${p.home ? 'text-red' : 'text-accent'}`}>{p.home ? p.fixesGap : `Fixes: ${p.fixesGap}`}</div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </AiDraft>
      </section>

      <section id="houde" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[20px] font-semibold">Cheap test prototypes</h3>
          <ModelChip label="Houde & Hill · Prototypes" why="Houde and Hill (1997): a prototype tests the Role (does it fit the customer’s life?), the Look and feel, or the Implementation. Test the Role first: it is the cheapest place to be wrong." />
        </div>
        <Card>
          <Triangle protos={kit.prototypes} selected={s.selected} onPick={pick} />
          <p className="text-center text-[14px] text-muted">Tap a dot or tick a card to add it to the test plan.</p>
        </Card>
        <div className="space-y-4">
          {kit.prototypes.map((p, i) => {
            const on = s.selected.includes(p.id)
            const d = dominant(p)
            return (
              <div key={p.id} id={`proto-${p.id}`} className={`rounded-2xl border bg-white p-5 ${on ? 'border-ink' : 'border-dashed border-dash'}`}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] text-muted">{on ? 'Your call · in the test plan' : 'AI draft'}</span>
                  <ModelChip label={`Houde & Hill · ${HH_LABEL[d]}`} />
                </div>
                <h4 className="text-[18px] font-semibold text-ink">
                  <span className="text-muted">{i + 1}.</span> {p.name}
                </h4>
                <p className="mt-1 text-[15px] text-muted">{p.description}</p>
                {pos && !pos.home && <p className="mt-2 text-[14px] text-accent">Tests the position “{pos.title}”</p>}
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[15px]">
                  <div><dt className="text-[13px] text-muted">Cost</dt><dd className="font-semibold">€{p.costEur.toLocaleString('en')}</dd></div>
                  <div><dt className="text-[13px] text-muted">Duration</dt><dd className="font-semibold">{p.days} days</dd></div>
                  <div className="col-span-2"><dt className="text-[13px] text-muted">Test with</dt><dd>{p.testWith}</dd></div>
                  <div className="col-span-2"><dt className="text-[13px] text-muted">Pass metric</dt><dd>{p.metric}</dd></div>
                  <div className="col-span-2"><dt className="text-[13px] text-muted">Kill criterion</dt><dd>{p.kill}</dd></div>
                  <div className="col-span-2"><dt className="text-[13px] text-muted">Gen Z signal</dt><dd>{genZSpeed(p.genZDays)}</dd></div>
                </dl>
                <label className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line px-3 text-[15px] select-none">
                  <input type="checkbox" checked={on} onChange={() => toggle(p.id)} className="h-5 w-5 accent-[#1f5c46]" />
                  Selected for test plan
                </label>
              </div>
            )
          })}
        </div>
      </section>

      <HumanCall id="plan" title="Your test plan">
        {t.sel.length === 0 ? (
          <p className="text-muted">No prototypes selected yet.</p>
        ) : (
          <>
            <ul className="mb-4 space-y-1 text-[15px] text-ink">
              {t.sel.map((p) => (
                <li key={p.id}>{p.name}: €{p.costEur.toLocaleString('en')}, {p.days} days</li>
              ))}
            </ul>
            <div className="grid grid-cols-3 gap-2 border-t border-line pt-4">
              <div><div className="text-[13px] text-muted">Total cost</div><div className="text-[20px] font-semibold">€{t.cost.toLocaleString('en')}</div></div>
              <div><div className="text-[13px] text-muted">Days, in parallel</div><div className="text-[20px] font-semibold">{t.days}</div></div>
              <div><div className="text-[13px] text-muted">Tests</div><div className="text-[20px] font-semibold">{t.sel.length}</div></div>
            </div>
          </>
        )}
      </HumanCall>
    </div>
  )
}
