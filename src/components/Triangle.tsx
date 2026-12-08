import type { Prototype } from '../types'

const V = { role: [200, 52], look: [52, 290], impl: [348, 290] } as const

export function place(p: Prototype): [number, number] {
  const t = p.role + p.look + p.impl || 1
  const x = (p.role * V.role[0] + p.look * V.look[0] + p.impl * V.impl[0]) / t
  const y = (p.role * V.role[1] + p.look * V.look[1] + p.impl * V.impl[1]) / t
  return [x, y]
}

/** Houde & Hill (1997) "What do prototypes prototype?" triangle, hand-made SVG. */
export function Triangle({ protos, selected, onPick }: { protos: Prototype[]; selected: string[]; onPick: (id: string) => void }) {
  return (
    <svg viewBox="0 0 400 340" className="mx-auto block w-full max-w-[420px]" role="img" aria-label="Houde and Hill triangle">
      <polygon points={`${V.role} ${V.look} ${V.impl}`} fill="rgba(122,31,61,0.05)" stroke="#D9CFCA" strokeWidth={1.5} />
      <text x={V.role[0]} y={V.role[1] - 24} textAnchor="middle" fontSize={14} fontWeight={600} fill="#1A1416">Role</text>
      <text x={V.role[0]} y={V.role[1] - 8} textAnchor="middle" fontSize={13} fill="#7A6E6A">what it does in their life</text>
      <text x={V.look[0] - 8} y={V.look[1] + 24} textAnchor="start" fontSize={14} fontWeight={600} fill="#1A1416">Look and feel</text>
      <text x={V.look[0] - 8} y={V.look[1] + 40} textAnchor="start" fontSize={13} fill="#7A6E6A">taste, design</text>
      <text x={V.impl[0] + 8} y={V.impl[1] + 24} textAnchor="end" fontSize={14} fontWeight={600} fill="#1A1416">Implementation</text>
      <text x={V.impl[0] + 8} y={V.impl[1] + 40} textAnchor="end" fontSize={13} fill="#7A6E6A">can we run it?</text>
      {protos.map((p, i) => {
        const [x, y] = place(p)
        const on = selected.includes(p.id)
        return (
          <g key={p.id} onClick={() => onPick(p.id)} style={{ cursor: 'pointer' }} role="button" aria-label={`Prototype ${i + 1}: ${p.name}`}>
            <circle cx={x} cy={y} r={22} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={14}
              fill={on ? '#7A1F3D' : '#FFFFFF'}
              stroke={on ? '#7A1F3D' : '#A89D98'}
              strokeWidth={1.5}
              strokeDasharray={on ? undefined : '3 3'}
              style={{ transition: 'all .2s' }}
            />
            <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill={on ? '#FFFFFF' : '#1A1416'}>
              {i + 1}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
