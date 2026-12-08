import { Copy, RotateCcw } from 'lucide-react'
import type { AppState } from '../state'
import { scores } from '../state'
import type { AttrKey } from '../types'
import { ATTRS } from '../types'
import { Card, ModelChip, Serif } from '../components/ui'
import { Donut, MiniBar, Ring } from '../components/Charts'
import { ATTR_LABEL, HH_LABEL, WEIGHTS, aiCompat, dominant, readiness, type Verdict as V } from '../lib/scoring'
import { planTotals } from './Reposition'
import { copyText } from '../lib/clipboard'
import { HindsightReplay } from '../components/HindsightReplay'
import { Passport } from '../components/Passport'

export const VERDICT: Record<V, { word: string; adj: string; line: string; bar: string }> = {
  GO: { word: 'Go', adj: 'safe', line: 'The fit looks strong. Launch in phases and keep the kill criteria in place.', bar: '#2F6B4F' },
  ADAPT: { word: 'Adapt', adj: 'risky', line: 'Do not launch as it is. Re-position it and run the cheap tests first.', bar: '#B7791F' },
  DONT: { word: 'Don’t go yet', adj: 'premature', line: 'The product does not fit local habits yet. Test small or rethink the product.', bar: '#9B2C2C' },
}

function topRisks(s: AppState): string[] {
  if (!s.kit) return []
  const sc = scores(s)
  return (Object.keys(sc) as AttrKey[])
    .sort((a, b) => sc[a] - sc[b])
    .slice(0, 3)
    .map((k) => `${ATTR_LABEL[k]} (${sc[k]}/10): ${s.kit!.risks[k]}`)
}

export function planText(s: AppState): string {
  const sc = scores(s)
  const r = readiness(sc)
  const pos = s.kit?.positions.find((p) => p.id === s.positionId)
  const t = planTotals(s)
  return [
    `LocalFit test plan: ${s.setup.productName}, ${s.setup.homeCountry || 'home'} to ${s.setup.targetCountry}`,
    `Verdict: ${VERDICT[r.verdict].word}. Readiness ${r.readiness}/100${r.capped ? ' (capped: compatibility below 4)' : ''}`,
    `Rogers scores (human): ${ATTRS.map((k) => `${ATTR_LABEL[k]} ${sc[k]}`).join(', ')}`,
    `Position (4Ps): ${pos?.title ?? '-'}`,
    '',
    `Prototypes (Houde & Hill): total €${t.cost.toLocaleString('en')}, about ${t.days} days in parallel`,
    ...t.sel.map((p, i) => `${i + 1}. ${p.name}: €${p.costEur}, ${p.days} days, with ${p.testWith}\n   Pass: ${p.metric}\n   Kill: ${p.kill}`),
    '',
    'Top risks:',
    ...topRisks(s).map((x) => `- ${x}`),
  ].join('\n')
}

const k = (n: number) => (n >= 1000 ? `€${(n / 1000).toFixed(n % 1000 ? 1 : 0)}k` : `€${n}`)

export function Verdict({ s, toast, onRestart }: { s: AppState; toast: (m: string) => void; onRestart: () => void }) {
  if (!s.kit) return null
  const kit = s.kit
  const sc = scores(s)
  const r = readiness(sc)
  const v = VERDICT[r.verdict]
  const pos = kit.positions.find((p) => p.id === s.positionId)
  const t = planTotals(s)
  const risks = topRisks(s)
  const schedule = [...t.sel].sort((a, b) => a.genZDays - b.genZDays)
  const copy = async () => {
    const ok = await copyText(planText(s))
    toast(ok ? 'Copied ✓ The test plan is on your clipboard' : 'Copy failed on this browser')
  }
  const diff = (a: number, b: number) => {
    const d = Math.round((a - b) * 10) / 10
    return d === 0 ? 'same as AI' : `${d > 0 ? '+' : ''}${d} vs AI`
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Hero */}
      <section className="hero p-6 lg:p-8" data-model="Rogers · Readiness verdict (your call)">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <span className="glass-dark inline-flex rounded-full px-3 py-1 text-[13px]">Verdict: {v.word} · your call</span>
            <h2 className="mt-4 text-[32px] font-semibold leading-[1.08] lg:text-[44px]">
              A <Serif>{v.adj}</Serif> launch for {s.setup.targetCountry}
            </h2>
            <p className="mt-3 max-w-lg text-[16px] text-white/85">{v.line}</p>
            {r.capped && <p className="mt-2 text-[14px] text-white/80">Capped at Adapt because Compatibility is {sc.compatibility}/10, below 4.</p>}
            <div className="mt-5 flex flex-wrap gap-2 text-[14px]">
              <span className="glass-dark rounded-full px-3 py-1.5 tabular-nums">Compatibility {sc.compatibility}/10</span>
              <span className="glass-dark rounded-full px-3 py-1.5 tabular-nums">Test cost {k(t.cost)}</span>
              <span className="glass-dark rounded-full px-3 py-1.5 tabular-nums">Days to signal {t.signal || '-'}</span>
            </div>
          </div>
          <div className="shrink-0 self-center">
            <Ring value={r.readiness} />
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={copy} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-ink hover:bg-white/90">
            <Copy size={17} strokeWidth={1.5} /> Copy test plan
          </button>
          <button type="button" onClick={onRestart} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/60 px-5 text-[15px] font-medium text-white hover:bg-white/10">
            <RotateCcw size={17} strokeWidth={1.5} /> Start over
          </button>
        </div>
      </section>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Card className="!p-4" model="Rogers · Compatibility">
          <div className="text-[13px] text-muted">Compatibility</div>
          <div className="my-1 text-[36px] font-semibold leading-none tabular-nums">{sc.compatibility}</div>
          <MiniBar value={sc.compatibility} />
          <span className="mt-2 inline-block rounded-full bg-tag px-2 py-0.5 text-[12px] text-muted">{diff(sc.compatibility, aiCompat(kit))}</span>
        </Card>
        <Card className="!p-4" model="Rogers · Trialability">
          <div className="text-[13px] text-muted">Trialability</div>
          <div className="my-1 text-[36px] font-semibold leading-none tabular-nums">{sc.trialability}</div>
          <MiniBar value={sc.trialability} />
          <span className="mt-2 inline-block rounded-full bg-tag px-2 py-0.5 text-[12px] text-muted">{diff(sc.trialability, kit.suggestions.trialability.score)}</span>
        </Card>
        <Card className="!p-4" model="Houde & Hill · Test budget">
          <div className="text-[13px] text-muted">Test budget</div>
          <div className="my-1 text-[36px] font-semibold leading-none tabular-nums">{k(t.cost)}</div>
          <MiniBar value={t.cost} max={15000} color="#C98A9B" />
          <span className="mt-2 inline-block rounded-full bg-tag px-2 py-0.5 text-[12px] text-muted">{t.sel.length} tests</span>
        </Card>
        <Card className="!p-4" model="Gen Z signal · Days to verdict">
          <div className="text-[13px] text-muted">Days to verdict</div>
          <div className="my-1 text-[36px] font-semibold leading-none tabular-nums">{t.days || '-'}</div>
          <MiniBar value={t.days} max={30} color="#D8B48A" />
          <span className="mt-2 inline-block rounded-full bg-tag px-2 py-0.5 text-[12px] text-muted">first signal day {t.signal || '-'}</span>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-7 lg:space-y-6">
          <Card model="4Ps · Position">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[18px] font-semibold">Chosen position</h3>
              <ModelChip label="4Ps · Position" />
            </div>
            <p className="text-[17px] font-medium">{pos?.title}</p>
            <p className="mt-1 text-[15px] text-muted">{pos?.home ? 'No position innovation. Same as the home country.' : `Fixes: ${pos?.fixesGap}`}</p>
          </Card>

          <Card model="Rogers · Top risks">
            <h3 className="text-[18px] font-semibold">Top 3 risks</h3>
            <p className="mb-3 text-[14px] text-muted">Your three lowest Rogers scores.</p>
            <ol className="space-y-3">
              {risks.map((x, i) => (
                <li key={i} className="flex gap-3 text-[15px] text-ink">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent">{i + 1}</span>
                  {x}
                </li>
              ))}
            </ol>
          </Card>

          <details className="card p-5">
            <summary className="min-h-8 cursor-pointer text-[16px] font-medium">How is this calculated?</summary>
            <div className="mt-3 space-y-2 text-[15px] text-ink">
              <p>Readiness is the weighted average of your Rogers scores, times 10.</p>
              <ul className="space-y-1 tabular-nums text-muted">
                {ATTRS.map((a) => (
                  <li key={a}>
                    {ATTR_LABEL[a]}: {sc[a]} × {(WEIGHTS[a] * 100).toFixed(a === 'compatibility' || a === 'trialability' ? 0 : 1)}%
                  </li>
                ))}
              </ul>
              <p>70 or more: Go. 45 to 69: Adapt. Below 45: Don’t go yet.</p>
              <p>Rule: Compatibility below 4 caps the verdict at Adapt. Rogers: incompatible products spread slowly, however good they are.</p>
            </div>
          </details>
        </div>

        <div className="space-y-4 lg:col-span-5 lg:space-y-6">
          <Card model="Houde & Hill · Test plan">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[18px] font-semibold">Test plan</h3>
              <ModelChip label="Houde & Hill · Prototypes" />
            </div>
            {schedule.length ? (
              <ul className="space-y-3">
                {schedule.map((p) => (
                  <li key={p.id} className="border-l-2 border-accent pl-3">
                    <div className="text-[13px] text-muted">Day {p.genZDays} · first signal</div>
                    <div className="text-[15px] font-medium">{p.name}</div>
                    <div className="text-[13px] text-muted">{HH_LABEL[dominant(p)]} · €{p.costEur.toLocaleString('en')} · pass if {p.metric}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[15px] text-red">No tests selected. The full launch would be the first test.</p>
            )}
          </Card>

          {t.sel.length > 0 && (
            <Card>
              <h3 className="mb-3 text-[18px] font-semibold">{kit.hindsight ? 'Hindsight' : 'Where the test budget goes'}</h3>
              {kit.hindsight && <p className="mb-4 text-[15px] leading-relaxed text-ink">{kit.hindsight}</p>}
              <Donut items={t.sel.map((p) => ({ label: p.name, value: p.costEur }))} centre={k(t.cost)} sub="test budget" />
            </Card>
          )}
          {t.sel.length === 0 && kit.hindsight && (
            <Card>
              <h3 className="mb-2 text-[18px] font-semibold">Hindsight</h3>
              <p className="text-[15px] leading-relaxed text-ink">{kit.hindsight}</p>
            </Card>
          )}
        </div>
      </div>

      <HindsightReplay s={s} />
      <Passport s={s} toast={toast} />
    </div>
  )
}
