import { useState, type ReactNode } from 'react'
import { Check, Info, X } from 'lucide-react'

export type ModelId = 'frontier' | 'rogers' | 'fourps' | 'houde' | 'genz'

/** Plain bottom sheet used for "Why this matters" explanations. */
export function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#f3ece7]/55 sm:items-center" onClick={onClose}>
      <div
        className="glass fade-in w-full max-w-lg !rounded-b-none p-5 pb-8 sm:!rounded-[24px]"
        style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom))' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={title}
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-[18px] font-semibold text-ink">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="glass-pill grid h-10 w-10 shrink-0 place-items-center text-ink">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div className="text-[16px] leading-relaxed text-ink">{children}</div>
      </div>
    </div>
  )
}

/** Theory label. One neutral style for every model: the text carries the meaning. */
export function ModelChip({ label, why }: { model?: ModelId; label: string; why?: string }) {
  const [open, setOpen] = useState(false)
  const inner = (
    <>
      <span>{label}</span>
      {why && <Info size={14} strokeWidth={1.5} className="text-muted" aria-hidden />}
    </>
  )
  return (
    <>
      {why ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${label}: why this matters`}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-tag px-2.5 py-1 text-left text-[13px] font-medium text-ink"
        >
          {inner}
        </button>
      ) : (
        <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-tag px-2.5 py-1 text-[13px] font-medium text-ink">{inner}</span>
      )}
      {open && why && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          {why}
        </Sheet>
      )}
    </>
  )
}

export function AiDraft({
  children,
  verified,
  onVerify,
  title,
  id,
  extra,
  model = 'Jagged frontier · AI side',
}: {
  children: ReactNode
  verified?: boolean
  onVerify?: (v: boolean) => void
  title?: string
  id?: string
  extra?: ReactNode
  model?: string
}) {
  return (
    <div
      id={id}
      data-model={model}
      className={`rounded-[20px] border p-5 transition-colors ${verified ? 'card border-solid !border-good/40' : 'border-dashed border-dash bg-white/60'}`}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {verified ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-goodbg px-2.5 py-1 text-[13px] font-medium text-good">
            Verified by you <Check size={14} strokeWidth={2} />
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-dashed border-dash bg-white px-2.5 py-1 text-[13px] text-muted">AI draft · unverified</span>
        )}
        {extra && <span className="ml-auto">{extra}</span>}
      </div>
      {title && <h3 className="mb-2 text-[18px] font-semibold text-ink">{title}</h3>}
      {children}
      {onVerify && (
        <label className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-3 text-[15px] select-none">
          <input type="checkbox" checked={!!verified} onChange={(e) => onVerify(e.target.checked)} className="h-5 w-5 accent-[#7a1f3d]" />
          <span className="text-ink">{verified ? 'Verified' : 'I checked this. Mark as verified'}</span>
        </label>
      )}
    </div>
  )
}

export function HumanCall({ children, title, id, right, model = 'Jagged frontier · Human side' }: { children: ReactNode; title?: string; id?: string; right?: ReactNode; model?: string }) {
  return (
    <div id={id} data-model={model} className="card !border-accent/35 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[13px] font-medium text-accent">Your call</span>
        {right}
      </div>
      {title && <h3 className="mb-2 text-[18px] font-semibold text-ink">{title}</h3>}
      {children}
    </div>
  )
}

export function Card({ children, id, className = '', model }: { children: ReactNode; id?: string; className?: string; model?: string }) {
  return (
    <div id={id} data-model={model} className={`card card-lift p-5 ${className}`}>
      {children}
    </div>
  )
}

export function Warning({ model, children }: { model: string; children: ReactNode }) {
  return (
    <div role="status" data-model={`${model} warning`} className="rounded-2xl border border-warnline bg-warnbg px-4 py-3 text-[15px] leading-snug text-ink">
      <span className="font-semibold">{model}.</span> {children}
    </div>
  )
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: ReactNode; sub?: string }) {
  return (
    <div className="mb-2">
      {kicker && <div className="mb-2 text-[14px] text-muted">{kicker}</div>}
      <h2 className="text-[30px] font-semibold leading-[1.1] text-ink lg:text-[40px]">{title}</h2>
      {sub && <p className="mt-3 text-[16px] text-muted">{sub}</p>}
    </div>
  )
}

export function Btn({
  children,
  onClick,
  variant = 'primary',
  disabled,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'dark'
  disabled?: boolean
  className?: string
}) {
  const base = 'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-5 text-[16px] font-medium transition'
  const styles = disabled
    ? 'cursor-not-allowed bg-line text-muted'
    : variant === 'primary'
      ? 'bg-accent text-white hover:bg-accent-hover'
      : variant === 'dark'
        ? 'rounded-full bg-ink text-white hover:bg-black'
        : 'border border-line bg-white text-ink hover:bg-tag'
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  )
}

export function Serif({ children }: { children: ReactNode }) {
  return <span className="serif">{children}</span>
}

const AVATAR_BG = ['#7A1F3D', '#C98A9B', '#D8B48A', '#8A8FA3']
export function Avatar({ text, i = 0, size = 40 }: { text: string; i?: number; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-xl text-[13px] font-semibold text-white"
      style={{ width: size, height: size, background: AVATAR_BG[i % AVATAR_BG.length] }}
      aria-hidden
    >
      {text}
    </span>
  )
}

export function initials(name: string): string {
  const w = name.replace(/[^\p{L}\s-]/gu, ' ').split(/[\s-]+/).filter(Boolean)
  return ((w[0]?.[0] ?? '') + (w[1]?.[0] ?? '')).toUpperCase()
}
