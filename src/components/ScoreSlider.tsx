export function ScoreSlider({
  label,
  value,
  ai,
  aiReason,
  touched,
  onChange,
  small,
}: {
  label: string
  value: number
  ai: number
  aiReason: string
  touched: boolean
  onChange: (v: number) => void
  small?: boolean
}) {
  const pos = (v: number) => `calc(14px + (100% - 28px) * ${v / 10})`
  const gap = Math.abs(value - ai)
  return (
    <div className={small ? 'py-1' : 'py-2'}>
      <div className="flex items-start justify-between gap-3">
        <span className={`${small ? 'text-[15px]' : 'text-[16px]'} font-medium text-zinc-100`}>{label}</span>
        <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[16px] font-bold tabular-nums ${touched ? 'bg-amber-500/20 text-amber-200' : 'bg-zinc-800 text-zinc-500'}`}>
          {touched ? `${value}/10` : 'not judged'}
        </span>
      </div>
      <div className="relative">
        {/* AI ghost marker */}
        <div className="pointer-events-none absolute top-[6px] z-0 flex -translate-x-1/2 flex-col items-center" style={{ left: pos(ai) }}>
          <span className="h-8 w-8 rounded-full border-2 border-dashed border-violet-300/80 bg-violet-500/20" />
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="lf-range relative z-10"
          style={{ ['--fill' as string]: `${value * 10}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]">
        <span className="text-violet-300">
          🤖 AI suggests <b>{ai}</b>: <span className="text-violet-200/80">{aiReason}</span>
        </span>
        {!touched || value !== ai ? (
          <button
            type="button"
            onClick={() => onChange(ai)}
            className="min-h-9 rounded-lg border border-violet-400/40 px-2.5 text-[13px] font-semibold text-violet-200 hover:bg-violet-500/15"
          >
            Agree with AI ({ai})
          </button>
        ) : null}
        {touched && gap >= 4 && <span className="text-amber-300">⚠ far from AI — note why below</span>}
      </div>
    </div>
  )
}
