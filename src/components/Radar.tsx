import type { AttrKey } from '../types'
import { ATTRS } from '../types'
import { ATTR_SHORT } from '../lib/scoring'

/** Hand-made SVG radar, 5 Rogers axes. Compatibility & Trialability highlighted. */
export function Radar({ human, ai }: { human: Record<AttrKey, number>; ai: Record<AttrKey, number> }) {
  const W = 400
  const H = 330
  const c = W / 2
  const cy = 172
  const R = 112
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / ATTRS.length
  const pt = (i: number, v: number) => [c + Math.cos(angle(i)) * R * (v / 10), cy + Math.sin(angle(i)) * R * (v / 10)]
  const poly = (vals: Record<AttrKey, number>) => ATTRS.map((k, i) => pt(i, vals[k]).join(',')).join(' ')
  const highlight = (k: AttrKey) => k === 'compatibility' || k === 'trialability'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-[440px]" role="img" aria-label="Rogers radar chart">
      {[2, 4, 6, 8, 10].map((r) => (
        <polygon key={r} points={ATTRS.map((_, i) => pt(i, r).join(',')).join(' ')} fill="none" stroke="#3f3f46" strokeWidth={r === 10 ? 1.5 : 0.75} />
      ))}
      {ATTRS.map((k, i) => {
        const [x, y] = pt(i, 10)
        return <line key={k} x1={c} y1={cy} x2={x} y2={y} stroke={highlight(k) ? '#f59e0b' : '#3f3f46'} strokeWidth={highlight(k) ? 1.5 : 0.75} />
      })}
      <polygon points={poly(ai)} fill="rgba(167,139,250,0.08)" stroke="#a78bfa" strokeWidth={1.5} strokeDasharray="5 4" />
      <polygon points={poly(human)} fill="rgba(245,158,11,0.25)" stroke="#f59e0b" strokeWidth={2.5} style={{ transition: 'all .3s' }} />
      {ATTRS.map((k, i) => {
        const [x, y] = pt(i, human[k])
        return <circle key={k} cx={x} cy={y} r={highlight(k) ? 5 : 3.5} fill="#f59e0b" />
      })}
      {ATTRS.map((k, i) => {
        const [x, y0] = pt(i, 11.4)
        const anchor = Math.abs(x - c) < 10 ? 'middle' : x > c ? 'start' : 'end'
        const y = i === 0 ? y0 - 14 : y0
        return (
          <text
            key={k}
            x={x}
            y={y}
            textAnchor={anchor}
            fontSize={highlight(k) ? 15 : 13}
            fontWeight={highlight(k) ? 700 : 500}
            fill={highlight(k) ? '#fbbf24' : '#a1a1aa'}
          >
            <tspan x={x}>{ATTR_SHORT[k]}</tspan>
            <tspan x={x} dy="1.15em" fontWeight={700} fill={highlight(k) ? '#fde68a' : '#e4e4e7'}>
              {human[k]}/10
            </tspan>
          </text>
        )
      })}
    </svg>
  )
}
