import type { ReactNode } from 'react'
import { CalendarDays, Copy, FlaskConical, Puzzle, RotateCcw, Timer, Wallet } from 'lucide-react'
import type { AppState } from '../state'
import { scores } from '../state'
import type { AttrKey } from '../types'
import { ATTRS } from '../types'
import { Card, ModelChip, Serif } from '../components/ui'
import { Donut, Odometer, Ring, Sparkline } from '../components/Charts'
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
    `Landfall test plan: ${s.setup.productName}, ${s.setup.homeCountry || 'home'} to ${s.setup.targetCountry}`,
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

  const tiles: { label: string; value: number; fmt: (n: number) => string; chip: string; icon: ReactNode; spark: number[]; model: string; dark?: boolean }[] = [
    { label: 'Compatibility, your score', value: sc.compatibility, fmt: (n) => n.toFixed(1).replace(/\.0$/, ''), chip: diff(sc.compatibility, aiCompat(kit)), icon: <Puzzle size={18} strokeWidth={1.5} />, spark: kit.compatSubs.map((c) => s.subs[c.id] ?? 5), model: 'Rogers · Compatibility' },
    { label: 'Trialability, your score', value: sc.trialability, fmt: (n) => String(Math.round(n)), chip: diff(sc.trialability, kit.suggestions.trialability.score), icon: <FlaskConical size={18} strokeWidth={1.5} />, spark: [kit.suggestions.trialability.score, (kit.suggestions.trialability.score + sc.trialability) / 2, sc.trialability], model: 'Rogers · Trialability' },
    { label: `Test budget · ${t.sel.length} tests`, value: t.cost, fmt: (n) => k(Math.round(n / 100) * 100), chip: t.cost <= 10000 ? 'under €10k' : 'over €10k', icon: <Wallet size={18} strokeWidth={1.5} />, spark: cumulative(schedule.map((p) => p.costEur)), model: 'Houde & Hill · Test budget', dark: true },
    { label: 'Days to a verdict', value: t.days, fmt: (n) => (t.days ? String(Math.round(n)) : '-'), chip: t.signal ? `signal day ${t.signal}` : 'no tests', icon: <Timer size={18} strokeWidth={1.5} />, spark: cumulative(schedule.map((p) => p.genZDays)), model: 'Gen Z signal · Days to verdict' },
  ]

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Row 1: hero + test plan */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <section className="hero p-6 lg:col-span-8 lg:p-8" data-model="Rogers · Readiness verdict (your call)">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <span className="glass-dark inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13px]">
                <span className="h-1.5 w-1.5 rounded-full bg-white" /> Verdict: {v.word} · your call
              </span>
              <h2 className="mt-4 text-[32px] font-semibold leading-[1.08] tracking-[-0.01em] lg:text-[44px]">
                A <span className="verdict-word"><Serif>{v.adj}</Serif></span> launch for {s.setup.targetCountry}
              </h2>
              <p className="mt-3 max-w-lg text-[16px] text-white/85">{v.line}</p>
              {r.capped && <p className="mt-2 text-[14px] text-white/80">Capped at Adapt because Compatibility is {sc.compatibility}/10, below 4.</p>}
              <dl className="mt-5 grid max-w-md grid-cols-3 divide-x divide-white/25">
                {[
                  ['Compatibility', `${sc.compatibility}/10`],
                  ['Test cost', k(t.cost)],
                  ['Signal by day', String(t.signal || '-')],
                ].map(([a, b]) => (
                  <div key={a} className="px-3 first:pl-0">
                    <dd className="text-[22px] font-semibold leading-tight tabular-nums"><Odometer value={b} /></dd>
                    <dt className="text-[12px] text-white/70">{a}</dt>
                  </div>
                ))}
              </dl>
            </div>
            <div className="shrink-0 self-center">
              <Ring value={r.readiness} size={148} />
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={copy} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-ink hover:bg-white/90">
              <Copy size={18} strokeWidth={1.5} /> Copy test plan
            </button>
            <button type="button" onClick={onRestart} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/50 px-5 text-[15px] font-medium text-white hover:bg-white/10">
              <RotateCcw size={18} strokeWidth={1.5} /> Start over
            </button>
          </div>
        </section>

        <Card className="lg:col-span-4" model="Houde & Hill · Test plan">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="text-[40px] font-semibold leading-none tabular-nums text-accent">{String(schedule.length).padStart(2, '0')}</span>
              <div>
                <div className="text-[15px] font-semibold">Test plan</div>
                <div className="text-[13px] text-muted">{schedule.length ? `${t.days} days in parallel` : 'No tests yet'}</div>
              </div>
            </div>
            <span className="chip"><CalendarDays size={18} strokeWidth={1.5} /></span>
          </div>
          {schedule.length ? (
            <ul className="space-y-2">
              {schedule.map((p, i) => (
                <li key={p.id} className="flex gap-3 rounded-[12px] bg-tag/70 p-3">
                  <span className="w-12 shrink-0 pt-0.5 text-[13px] font-medium tabular-nums text-muted">Day {p.genZDays}</span>
                  <span className="min-w-0 flex-1 border-l-2 border-accent pl-3">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[14px] font-semibold leading-snug">{p.name}</span>
                      {i === 0 && <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-white">Next</span>}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-muted">{HH_LABEL[dominant(p)]} · €{p.costEur.toLocaleString('en')}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] text-red">No tests selected. The full launch would be the first test. Go back one step and pick a prototype.</p>
          )}
        </Card>
      </div>

      {/* Row 2: stat tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
        {tiles.map((x) => (
          <StatTile key={x.label} {...x} />
        ))}
      </div>

      {/* Row 3: position, risks, budget */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-8 lg:space-y-6">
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

        <div className="space-y-4 lg:col-span-4 lg:space-y-6">
          {t.sel.length > 0 && (
            <Card model="Houde & Hill · Budget mix">
              <h3 className="text-[18px] font-semibold">Where the test budget goes</h3>
              <p className="mb-4 text-[13px] text-muted">Per prototype, in euros</p>
              <Donut items={t.sel.map((p) => ({ label: p.name, value: p.costEur }))} centre={k(t.cost)} sub="test budget" />
            </Card>
          )}
          {kit.hindsight && (
            <Card>
              <h3 className="mb-2 text-[18px] font-semibold">Hindsight</h3>
              <p className="text-[15px] leading-relaxed text-ink">{kit.hindsight}</p>
            </Card>
          )}
        </div>
      </div>

      {/* Row 4: replay + passport */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {s.presetId === 'starbucks-au' && (
          <div className="lg:col-span-7">
            <HindsightReplay s={s} />
          </div>
        )}
        <div id="passport" className={`scroll-mt-28 ${s.presetId === 'starbucks-au' ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
          <Passport s={s} toast={toast} />
        </div>
      </div>
    </div>
  )
}

const cumulative = (xs: number[]) => {
  let a = 0
  const out = [0, ...xs.map((x) => (a += x))]
  return out.length > 1 ? out : [0, 0]
}

function StatTile({ label, value, fmt, chip, icon, spark, model, dark }: { label: string; value: number; fmt: (n: number) => string; chip: string; icon: ReactNode; spark: number[]; model: string; dark?: boolean }) {
  return (
    <div data-model={model} className={`${dark ? 'hero' : 'card'} flex min-h-[156px] flex-col rounded-[20px] p-4 lg:p-5`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`chip ${dark ? 'chip-dark' : ''}`}>{icon}</span>
        <span className={`max-w-[60%] truncate rounded-full px-2 py-0.5 text-[11px] font-medium ${dark ? 'bg-white/90 text-accent' : 'bg-tag text-muted'}`}>{chip}</span>
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 pt-4">
        <div className="min-w-0">
          <div className="text-[32px] font-semibold leading-none tracking-[-0.02em] tabular-nums lg:text-[36px]"><Odometer value={fmt(value)} /></div>
          <div className={`mt-1.5 text-[12px] leading-tight ${dark ? 'text-white/75' : 'text-muted'}`}>{label}</div>
        </div>
        <span className="hidden min-[400px]:block lg:block">
          <Sparkline points={spark} color={dark ? '#fff' : '#7A1F3D'} w={56} />
        </span>
      </div>
    </div>
  )
}
