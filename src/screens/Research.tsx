import { useState } from 'react'
import { Copy } from 'lucide-react'
import type { AppState, Update } from '../state'
import { draftIds } from '../state'
import { AiDraft, Btn, Card, ModelChip, SectionTitle } from '../components/ui'
import { GenZPanel } from '../components/GenZPanel'
import { ATTR_SHORT } from '../lib/scoring'
import { copyText } from '../lib/clipboard'

export function researchPrompt(s: AppState): string {
  const x = s.setup
  return `You are a local market researcher in ${x.targetCountry}. A company from ${x.homeCountry || 'abroad'} wants to launch "${x.productName}" (${x.category || 'consumer product'}${x.homePrice ? `, home price ${x.homePrice}` : ''}) in ${x.targetCountry}.
Description: ${x.description || '-'}

Give short, factual answers and name your sources where possible:
1. Local habits: how do people in ${x.targetCountry} already buy and use this category?
2. Competitors: the 3 main local competitors and their prices.
3. Cultural values that affect this category.
4. The typical local price band for this category.
5. Taste and format preferences (size, sweetness, packaging, language).
6. How 5 young local people (18 to 24) would react on social media, one line each.
Then rate 0 to 10, with one reason each: Compatibility, Trialability, Relative advantage, Simplicity, Observability (Rogers' diffusion attributes).
Mark anything you are unsure about as UNVERIFIED.`
}

export function FrontierMeter({ s }: { s: AppState }) {
  const ids = draftIds(s)
  const n = ids.filter((i) => s.verified[i]).length
  return (
    <div id="frontier" data-model="Jagged frontier · Frontier meter">
      <div className="flex items-center justify-between text-[15px]">
        <span className="text-ink">
          {n} of {ids.length} AI drafts verified
        </span>
        <ModelChip label="Jagged frontier" why="AI is fast at local desk research, but its quality is uneven: it can sound right and be wrong about local habits. Every AI draft needs a human check before it counts." />
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(n / ids.length) * 100}%` }} />
      </div>
    </div>
  )
}

export function Research({ s, update, toast }: { s: AppState; update: Update; toast: (m: string) => void }) {
  const [editing, setEditing] = useState<string | null>(null)
  if (!s.kit) return null
  const setVerified = (id: string, v: boolean) => update((st) => ({ ...st, verified: { ...st.verified, [id]: v } }))

  return (
    <div className="space-y-6">
      <SectionTitle
        title={`What is ${s.setup.targetCountry} like for ${s.setup.productName}?`}
        sub="AI drafted this local research. It is fast but can be wrong. Read each card, edit it if needed, and mark it as verified."
      />
      <Card className="lg:grid lg:grid-cols-2 lg:gap-8">
        <FrontierMeter s={s} />
        <div className="mt-4 border-t border-line pt-4 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <p className="mb-3 text-[15px] text-muted">Want fresh research? Copy a ready-made prompt and run it in any AI chat.</p>
          <Btn
            variant="ghost"
            className="w-full"
            onClick={async () => {
              const ok = await copyText(researchPrompt(s))
              toast(ok ? 'Copied ✓ Paste it into any AI chat' : 'Copy failed. Select the text manually.')
            }}
          >
            <Copy size={18} strokeWidth={1.5} /> Copy AI research prompt
          </Btn>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
      <div className="grid content-start gap-4 lg:col-span-8 lg:grid-cols-2 lg:gap-6">
        {s.kit.research.map((r) => (
          <AiDraft key={r.id} model={`Jagged frontier · AI side · informs Rogers ${ATTR_SHORT[r.informs]}`} title={r.title} verified={!!s.verified[r.id]} onVerify={(v) => setVerified(r.id, v)}>
            <div className="mb-3">
              <ModelChip label={`Rogers · ${ATTR_SHORT[r.informs]}`} />
            </div>
            {editing === r.id ? (
              <textarea
                autoFocus
                rows={7}
                value={s.researchText[r.id] ?? r.text}
                onChange={(e) => update((st) => ({ ...st, researchText: { ...st.researchText, [r.id]: e.target.value } }))}
                className="w-full rounded-xl border border-line bg-white p-3 text-[16px] text-ink outline-none focus:border-accent"
              />
            ) : (
              <p className="text-[16px] leading-relaxed text-ink">{s.researchText[r.id] ?? r.text}</p>
            )}
            <button
              type="button"
              onClick={() => {
                if (editing === r.id) {
                  setEditing(null)
                  setVerified(r.id, true)
                  toast('Edit saved and marked as verified')
                } else setEditing(r.id)
              }}
              className="mt-2 min-h-10 text-[15px] font-medium text-accent underline underline-offset-4"
            >
              {editing === r.id ? 'Save edit' : 'Edit text'}
            </button>
          </AiDraft>
        ))}
      </div>

      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-6">
          <GenZPanel s={s} update={update} />
        </div>
      </div>
      </div>
    </div>
  )
}
