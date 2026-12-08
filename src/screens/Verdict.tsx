import { Copy, RotateCcw } from 'lucide-react'
import type { AppState } from '../state'
import { scores } from '../state'
import type { AttrKey } from '../types'
import { ATTRS } from '../types'
import { Btn, Card, HumanCall, ModelChip, SectionTitle } from '../components/ui'
import { ATTR_LABEL, WEIGHTS, readiness, type Verdict as V } from '../lib/scoring'
import { planTotals } from './Reposition'
import { copyText } from '../lib/clipboard'

const VERDICT: Record<V, { word: string; bar: string; line: string }> = {
  GO: { word: 'Go', bar: '#1F5C46', line: 'The fit looks strong. Launch in phases and keep the kill criteria in place.' },
  ADAPT: { word: 'Adapt', bar: '#C8891C', line: 'Do not launch as it is. Re-position it and run the cheap tests first.' },
  DONT: { word: 'Don’t go yet', bar: '#B4554B', line: 'The product does not fit local habits yet. Test small or rethink the product.' },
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
    <div className="space-y-6">
      <SectionTitle title={`${s.setup.productName} in ${s.setup.targetCountry}`} />

      <HumanCall model="Rogers · Readiness verdict" right={<ModelChip label="Rogers · Readiness" why="Your five Rogers scores, weighted, decide the verdict. Change a slider in step 3 and the verdict changes. The AI suggestions are not used." />}>
        <div className="text-[40px] font-semibold leading-none text-ink">{v.word}</div>
        <div className="mt-3 text-[16px] text-muted">Readiness {r.readiness}/100</div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full" style={{ width: `${r.readiness}%`, background: v.bar }} />
        </div>
        <p className="mt-4 text-[17px] text-ink">{v.line}</p>
        {r.capped && <p className="mt-2 text-[15px] text-muted">Capped at Adapt because Compatibility is {sc.compatibility}/10, below 4.</p>}
        <p className="mt-3 text-[14px] text-muted">This verdict comes only from the scores you set.</p>
      </HumanCall>

      <Card>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[18px] font-semibold">Chosen position</h3>
          <ModelChip label="4Ps · Position" />
        </div>
        <p className="text-[17px] font-medium">{pos?.title}</p>
        <p className="mt-1 text-[15px] text-muted">{pos?.home ? 'No position innovation. Same as the home country.' : `Fixes: ${pos?.fixesGap}`}</p>
      </Card>

      <Card>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[18px] font-semibold">Test plan</h3>
          <ModelChip label="Houde & Hill · Prototypes" />
        </div>
        {t.sel.length ? (
          <>
            <p className="text-[17px] font-medium">€{t.cost.toLocaleString('en')} · about {t.days} days · {t.sel.length} tests</p>
            <ul className="mt-2 space-y-1 text-[15px] text-ink">
              {t.sel.map((p) => (
                <li key={p.id}>{p.name}</li>
              ))}
            </ul>
            {firstTest && (
              <p className="mt-3 border-t border-line pt-3 text-[15px] text-ink">
                Start with <span className="font-medium">{firstTest.name}</span> (€{firstTest.costEur.toLocaleString('en')}). Pass if: {firstTest.metric}.
              </p>
            )}
          </>
        ) : (
          <p className="text-[15px] text-red">No tests selected. The full launch would be the first test.</p>
        )}
      </Card>

      <Card>
        <h3 className="text-[18px] font-semibold">Top 3 risks</h3>
        <p className="mb-3 text-[14px] text-muted">Your three lowest Rogers scores.</p>
        <ol className="space-y-3">
          {risks.map((x, i) => (
            <li key={i} className="flex gap-3 text-[16px] text-ink">
              <span className="text-muted">{i + 1}.</span>
              {x}
            </li>
          ))}
        </ol>
      </Card>

      {s.kit.hindsight && (
        <Card>
          <h3 className="mb-2 text-[18px] font-semibold">Hindsight</h3>
          <p className="text-[16px] leading-relaxed text-ink">{s.kit.hindsight}</p>
        </Card>
      )}

      <details className="rounded-2xl border border-line bg-white p-5">
        <summary className="min-h-8 cursor-pointer text-[16px] font-medium">How is this calculated?</summary>
        <div className="mt-3 space-y-2 text-[15px] text-ink">
          <p>Readiness is the weighted average of your Rogers scores, times 10.</p>
          <ul className="space-y-1 tabular-nums text-muted">
            {ATTRS.map((k) => (
              <li key={k}>
                {ATTR_LABEL[k]}: {sc[k]} × {(WEIGHTS[k] * 100).toFixed(k === 'compatibility' || k === 'trialability' ? 0 : 1)}%
              </li>
            ))}
          </ul>
          <p>70 or more: Go. 45 to 69: Adapt. Below 45: Don’t go yet.</p>
          <p>Rule: Compatibility below 4 caps the verdict at Adapt. Rogers: incompatible products spread slowly, however good they are.</p>
        </div>
      </details>

      <div className="space-y-3">
        <Btn
          className="w-full"
          onClick={async () => {
            const ok = await copyText(planText(s))
            toast(ok ? 'Copied ✓ The test plan is on your clipboard' : 'Copy failed on this browser')
          }}
        >
          <Copy size={18} strokeWidth={1.5} /> Copy test plan
        </Btn>
        <Btn variant="ghost" className="w-full" onClick={onRestart}>
          <RotateCcw size={18} strokeWidth={1.5} /> Start a new test
        </Btn>
      </div>
    </div>
  )
}
