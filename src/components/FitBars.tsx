import type { AttrKey } from '../types'
import { ATTRS } from '../types'
import { ATTR_LABEL, WEIGHTS } from '../lib/scoring'
import { ModelChip } from './ui'

/** "Fit by attribute": one horizontal bar per Rogers attribute, AI suggestion as a tick. */
export function FitBars({ human, ai, touched }: { human: Record<AttrKey, number>; ai: Record<AttrKey, number>; touched: Record<AttrKey, boolean> }) {
  return (
    <ul className="space-y-4">
      {ATTRS.map((k) => {
        const main = k === 'compatibility' || k === 'trialability'
        return (
          <li key={k}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <ModelChip label={`Rogers · ${ATTR_LABEL[k]}`} />
              <span className={`text-[15px] font-semibold tabular-nums ${touched[k] ? 'text-ink' : 'text-faint'}`}>
                {touched[k] ? `${human[k]}/10` : 'Not scored'}
              </span>
            </div>
            <div className="relative h-3 rounded-full bg-line">
              <div
                className="grow-x h-full rounded-full transition-[width] duration-300"
                style={{ width: `${human[k] * 10}%`, background: main ? '#7A1F3D' : '#8A8FA3', opacity: touched[k] ? 1 : 0.35 }}
              />
              <span
                className="absolute -top-1 h-5 w-0.5 rounded bg-ink"
                style={{ left: `calc(${ai[k] * 10}% - 1px)` }}
                title={`AI suggests ${ai[k]}`}
                aria-hidden
              />
            </div>
            <div className="mt-1 text-[12px] text-muted">
              Weight {Math.round(WEIGHTS[k] * 100)}% · AI suggests {ai[k]}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
