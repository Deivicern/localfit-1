import type { AttrKey } from '../types'
import { ATTRS } from '../types'
import { ATTR_SHORT } from '../lib/scoring'

/** Hand-made SVG radar, 5 Rogers axes. Compatibility and Trialability are emphasised. */
export function Radar({ human, ai }: { human: Record<AttrKey, number>; ai: Record<AttrKey, number> }) {
  const W = 400
  const H = 330
  const c = W / 2
  const cy = 172
  const R = 112
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / ATTRS.length
  const pt = (i: number, v: number) => [c + Math.cos(angle(i)) * R * (v / 10), cy + Math.sin(angle(i)) * R * (v / 10)]
  const poly = (vals: Record<AttrKey, number>) => ATTRS.map((k, i) => pt(i, vals[k]).join(',')).join(' ')
  const main = (k: AttrKey) => k === 'compatibility' || k === 'trialability'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-[420px]" role="img" aria-label="Rogers adoption radar">
      {[2, 4, 6, 8, 10].map((r) => (
        <polygon key={r} points={ATTRS.map((_, i) => pt(i, r).join(',')).join(' ')} fill="none" stroke="#E8DFDA" strokeWidth={1} />
      ))}
      {ATTRS.map((k, i) => {
        const [x, y] = pt(i, 10)
        return <line key={k} x1={c} y1={cy} x2={x} y2={y} stroke={main(k) ? '#D9CFCA' : '#E8DFDA'} strokeWidth={1} />
      })}
      <polygon points={poly(ai)} fill="none" stroke="#A89D98" strokeWidth={1.25} strokeDasharray="4 4" />
      <polygon points={poly(human)} fill="rgba(122,31,61,0.15)" stroke="#7A1F3D" strokeWidth={2} className="radar-in" style={{ transition: 'all .3s' }} />
      {ATTRS.map((k, i) => {
        const [x, y] = pt(i, human[k])
        return <circle key={k} cx={x} cy={y} r={main(k) ? 4.5 : 3} fill="#7A1F3D" />
      })}
      {ATTRS.map((k, i) => {
        const [x, y0] = pt(i, 11.4)
        const anchor = Math.abs(x - c) < 10 ? 'middle' : x > c ? 'start' : 'end'
        const y = i === 0 ? y0 - 14 : y0
        return (
          <text key={k} x={x} y={y} textAnchor={anchor} fontSize={13} fontWeight={main(k) ? 600 : 400} fill={main(k) ? '#1A1416' : '#7A6E6A'}>
            <tspan x={x}>{ATTR_SHORT[k]}</tspan>
            <tspan x={x} dy="1.2em" fill="#7A6E6A">
              {human[k]}/10
            </tspan>
          </text>
        )
      })}
    </svg>
  )
}
