import { useState, type ReactNode } from 'react'
import { Check, Info, X } from 'lucide-react'

export type ModelId = 'frontier' | 'rogers' | 'fourps' | 'houde' | 'genz'

/** Plain bottom sheet used for "Why this matters" explanations. */
export function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 sm:items-center" onClick={onClose}>
      <div
        className="fade-in w-full max-w-lg rounded-t-2xl border border-line bg-white p-5 pb-8 sm:rounded-2xl"
        style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom))' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={title}
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-[18px] font-semibold text-ink">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-muted">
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
}: {
  children: ReactNode
  verified?: boolean
  onVerify?: (v: boolean) => void
  title?: string
  id?: string
  extra?: ReactNode
}) {
  return (
    <div id={id} className={`rounded-2xl border bg-white p-5 ${verified ? 'border-solid border-ink' : 'border-dashed border-dash'}`}>
      <div className="mb-2 flex items-center gap-1.5 text-[13px] text-muted">
        {verified ? (
          <>
            <Check size={15} strokeWidth={2} className="text-accent" /> <span className="text-ink">Verified by you</span>
          </>
        ) : (
          'AI draft · unverified'
        )}
        {extra && <span className="ml-auto">{extra}</span>}
      </div>
      {title && <h3 className="mb-2 text-[18px] font-semibold text-ink">{title}</h3>}
      {children}
      {onVerify && (
        <label className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line px-3 text-[15px] select-none">
          <input type="checkbox" checked={!!verified} onChange={(e) => onVerify(e.target.checked)} className="h-5 w-5 accent-[#1f5c46]" />
          <span className="text-ink">{verified ? 'Verified' : 'I checked this. Mark as verified'}</span>
        </label>
      )}
    </div>
  )
}

export function HumanCall({ children, title, id, right }: { children: ReactNode; title?: string; id?: string; right?: ReactNode }) {
  return (
    <div id={id} className="rounded-2xl border border-ink bg-white p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-ink">Your call</span>
        {right}
      </div>
      {title && <h3 className="mb-2 text-[18px] font-semibold text-ink">{title}</h3>}
      {children}
    </div>
  )
}

export function Card({ children, id, className = '' }: { children: ReactNode; id?: string; className?: string }) {
  return (
    <div id={id} className={`rounded-2xl border border-line bg-white p-5 ${className}`}>
      {children}
    </div>
  )
}

export function Warning({ model, children }: { model: string; children: ReactNode }) {
  return (
    <div role="status" className="rounded-xl border border-warnline bg-warnbg px-4 py-3 text-[15px] leading-snug text-ink">
      <span className="font-semibold">{model}.</span> {children}
    </div>
  )
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <div className="mb-2">
      {kicker && <div className="mb-2 text-[14px] text-muted">{kicker}</div>}
      <h2 className="text-[28px] font-semibold leading-[1.15] text-ink sm:text-[32px]">{title}</h2>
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
  variant?: 'primary' | 'ghost'
  disabled?: boolean
  className?: string
}) {
  const base = 'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-5 text-[16px] font-medium transition active:scale-[0.99]'
  const styles = disabled
    ? 'bg-line text-faint'
    : variant === 'primary'
      ? 'bg-accent text-white'
      : 'border border-line bg-white text-ink hover:bg-tag'
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  )
}
