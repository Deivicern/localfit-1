import type { AppState } from '../state'
import { scores } from '../state'
import type { AttrKey } from '../types'
import { ATTRS } from '../types'
import { Btn, HumanCall, ModelChip, SectionTitle } from '../components/ui'
import { ATTR_LABEL, WEIGHTS, readiness, type Verdict as V } from '../lib/scoring'
import { planTotals } from './Reposition'
import { copyText } from '../lib/clipboard'

const VERDICT: Record<V, { label: string; cls: string; line: string }> = {
  GO: { label: 'GO', cls: 'from-emerald-500 to-teal-400', line: 'Fit looks strong. Launch in phases and keep the kill criteria live.' },
  ADAPT: { label: 'ADAPT', cls: 'from-amber-500 to-rose-400', line: 'Do not launch as-is. Re-position and run the cheap tests first.' },
  DONT: { label: "DON'T GO YET", cls: 'from-rose-600 to-red-500', line: 'The product does not fit local habits yet. Test small or rethink the product.' },
}

export function planText(s: AppState): string {
  const sc = scores(s)
  const r = readiness(sc)
  const pos = s.kit?.positions.find((p) => p.id === s.positionId)
  const t = planTotals(s)
  const lines = [
    `LocalFit test plan — ${s.setup.productName}: ${s.setup.homeCountry || 'home'} → ${s.setup.targetCountry}`,
    `Verdict: ${VERDICT[r.verdict].label} · readiness ${r.readiness}/100${r.capped ? ' (capped: compatibility < 4)' : ''}`,
    `Rogers scores (human): ${ATTRS.map((k) => `${ATTR_LABEL[k]} ${sc[k]}`).join(', ')}`,
    `Position (4Ps): ${pos?.title ?? '-'}`,
    '',
    `Prototypes (Houde & Hill) — total €${t.cost.toLocaleString('en')}, ~${t.days} days in parallel:`,
    ...t.sel.map((p, i) => `${i + 1}. ${p.name} — €${p.costEur}, ${p.days}d, with ${p.testWith}\n   PASS: ${p.metric}\n   KILL: ${p.kill}`),
    '',
    'Top risks:',
    ...topRisks(s).map((x) => `- ${x}`),
  ]
  return lines.join('\n')
}

function topRisks(s: AppState): string[] {
  if (!s.kit) return []
  const sc = scores(s)
  return (Object.keys(sc) as AttrKey[])
    .sort((a, b) => sc[a] - sc[b])
    .slice(0, 3)
    .map((k) => `${ATTR_LABEL[k]} (${sc[k]}/10): ${s.kit!.risks[k]}`)
}

export function Verdict({ s, toast, onRestart }: { s: AppState; toast: (m: string) => void; onRestart: () => void }) {
  if (!s.kit) return null
  const sc = scores(s)
  const r = readiness(sc)
  const v = VERDICT[r.verdict]
  const pos = s.kit.positions.find((p) => p.id === s.positionId)
  const t = planTotals(s)
  const risks = topRisks(s)
  const firstTest = [...t.sel].sort((a, b) => a.costEur - b.costEur)[0]

  return (
    <div className="space-y-5">
      <SectionTitle kicker="Step 5 · Verdict" title={`${s.setup.productName} → ${s.setup.targetCountry}`} />

      <HumanCall right={<ModelChip model="rogers" label="Rogers → readiness" why="Your 5 Rogers scores, weighted, decide the verdict. Change a slider and the verdict changes." />}>
        <div className={`rounded-2xl bg-gradient-to-br ${v.cls} p-6 text-zinc-950`}>
          <div className="text-[14px] font-bold uppercase tracking-widest opacity-80">Verdict</div>
          <div className="text-5xl font-black leading-none sm:text-6xl">{v.label}</div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-extrabold tabular-nums">{r.readiness}</span>
            <span className="pb-1 text-lg font-semibold opacity-80">/100 readiness</span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-black/20">
            <div className="h-full rounded-full bg-zinc-950/80" style={{ width: `${r.readiness}%` }} />
          </div>
          <p className="mt-3 text-[17px] font-semibold">{v.line}</p>
          {r.capped && <p className="mt-1 text-[15px] font-semibold">Capped at ADAPT: Compatibility {sc.compatibility}/10 is below 4.</p>}
        </div>
        <p className="mt-3 text-[14px] text-zinc-400">This verdict is your call: it is computed only from the scores you set, not from the AI suggestions.</p>
      </HumanCall>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">Chosen position</h3>
            <ModelChip model="fourps" label="4Ps · Position" />
          </div>
          <p className={`text-[17px] font-semibold ${pos?.home ? 'text-rose-300' : 'text-sky-100'}`}>{pos?.title}</p>
          <p className="text-[15px] text-zinc-400">{pos?.home ? 'No position innovation — same as the home country.' : `Fixes: ${pos?.fixesGap}`}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">Test plan</h3>
            <ModelChip model="houde" label="Houde & Hill" />
          </div>
          {t.sel.length ? (
            <>
              <p className="text-[17px] font-semibold">€{t.cost.toLocaleString('en')} · ~{t.days} days · {t.sel.length} tests</p>
              <ul className="mt-1 text-[15px] text-zinc-300">
                {t.sel.map((p) => (
                  <li key={p.id}>• {p.name}</li>
                ))}
              </ul>
              {firstTest && <p className="mt-2 text-[15px] text-amber-200">Start with: <b>{firstTest.name}</b> (€{firstTest.costEur.toLocaleString('en')}). Pass if: {firstTest.metric}.</p>}
            </>
          ) : (
            <p className="text-[15px] text-rose-300">No tests selected — you'd be testing at full scale.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold">Top 3 risks</h3>
          <span className="text-[13px] text-zinc-500">(your 3 lowest Rogers scores)</span>
        </div>
        <ol className="space-y-2">
          {risks.map((x, i) => (
            <li key={i} className="flex gap-3 text-[16px] text-zinc-200">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-rose-500/20 font-bold text-rose-200">{i + 1}</span>
              {x}
            </li>
          ))}
        </ol>
      </div>

      {s.kit.hindsight && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 p-4">
          <h3 className="mb-1 text-lg font-semibold text-rose-100">🔁 Hindsight</h3>
          <p className="text-[16px] leading-relaxed text-rose-50">{s.kit.hindsight}</p>
        </div>
      )}

      <details className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
        <summary className="min-h-10 cursor-pointer text-[16px] font-semibold">How is this calculated?</summary>
        <div className="mt-2 space-y-1 text-[15px] text-zinc-300">
          <p>Readiness = weighted average of your Rogers scores × 10:</p>
          <ul className="font-mono text-[14px]">
            {ATTRS.map((k) => (
              <li key={k}>
                {ATTR_LABEL[k]}: {sc[k]} × {(WEIGHTS[k] * 100).toFixed(k === 'compatibility' || k === 'trialability' ? 0 : 1)}%
              </li>
            ))}
          </ul>
          <p>≥ 70 → GO · 45–69 → ADAPT · &lt; 45 → DON'T GO YET.</p>
          <p>Rule: Compatibility &lt; 4 caps the verdict at ADAPT (Rogers: incompatible products spread slowly however good they are).</p>
        </div>
      </details>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Btn
          className="flex-1"
          onClick={async () => {
            const ok = await copyText(planText(s))
            toast(ok ? 'Copied ✓ — test plan is on your clipboard' : 'Copy failed on this browser')
          }}
        >
          📋 Copy test plan
        </Btn>
        <Btn variant="ghost" className="flex-1" onClick={onRestart}>
          ↺ Start a new test
        </Btn>
      </div>
    </div>
  )
}
