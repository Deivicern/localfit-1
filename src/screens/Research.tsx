import { useState } from 'react'
import type { AppState, Update } from '../state'
import { AiDraft, Btn, ModelChip, SectionTitle } from '../components/ui'
import { GenZPanel } from '../components/GenZPanel'
import { ATTR_SHORT } from '../lib/scoring'
import { copyText } from '../lib/clipboard'

export function researchPrompt(s: AppState): string {
  const x = s.setup
  return `You are a local market researcher in ${x.targetCountry}. A company from ${x.homeCountry || 'abroad'} wants to launch "${x.productName}" (${x.category || 'consumer product'}${x.homePrice ? `, home price ${x.homePrice}` : ''}) in ${x.targetCountry}.
Description: ${x.description || '-'}

Give short, factual answers (cite sources where possible) on:
1. Local habits: how do people in ${x.targetCountry} already buy and use this category?
2. Competitors: the 3 main local competitors and their prices.
3. Cultural values that affect this category.
4. The typical local price band for this category.
5. Taste / format preferences (size, sweetness, packaging, language).
6. How 5 young local people (18–24) would react on social media — one line each.
Then rate 0–10 (with one reason each): Compatibility, Trialability, Relative advantage, Simplicity, Observability (Rogers' diffusion attributes).
Mark anything you are unsure about as UNVERIFIED.`
}

export function Research({ s, update, toast }: { s: AppState; update: Update; toast: (m: string) => void }) {
  const [editing, setEditing] = useState<string | null>(null)
  if (!s.kit) return null
  const setVerified = (id: string, v: boolean) => update((st) => ({ ...st, verified: { ...st.verified, [id]: v } }))
  const verifiedN = s.kit.research.filter((r) => s.verified[r.id]).length

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="Step 2 · AI does the quick local research"
        title={`What is ${s.setup.targetCountry} like for ${s.setup.productName}?`}
        sub="AI drafts are fast but can be wrong. Read each one, fix it if needed, and tick Verify. Your verified share feeds the Frontier meter."
      />
      <div className="flex flex-wrap gap-2">
        <ModelChip
          model="frontier"
          label="Jagged frontier · AI side"
          why="AI is great at fast desk research, but uneven: it can sound right and be wrong about local habits. Humans check before anything is scored."
        />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-[15px] text-zinc-300">
          <b className="text-zinc-50">{verifiedN}/{s.kit.research.length}</b> research drafts verified. Want fresh research? Run this prompt in any AI chat.
        </div>
        <Btn
          variant="ai"
          onClick={async () => {
            const ok = await copyText(researchPrompt(s))
            toast(ok ? 'Copied ✓ — paste it into any AI chat' : 'Copy failed — select the text manually')
          }}
        >
          📋 Copy AI research prompt
        </Btn>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {s.kit.research.map((r) => (
          <AiDraft key={r.id} title={r.title} icon={r.icon} verified={!!s.verified[r.id]} onVerify={(v) => setVerified(r.id, v)}>
            <div className="mb-2 text-[12px] font-semibold text-emerald-300/90">→ informs Rogers · {ATTR_SHORT[r.informs]}</div>
            {editing === r.id ? (
              <textarea
                autoFocus
                rows={6}
                value={s.researchText[r.id] ?? r.text}
                onChange={(e) => update((st) => ({ ...st, researchText: { ...st.researchText, [r.id]: e.target.value } }))}
                className="w-full rounded-xl border border-violet-400/40 bg-zinc-950 p-3 text-[16px] text-zinc-100 outline-none focus:border-violet-300"
              />
            ) : (
              <p className="text-[16px] leading-relaxed text-zinc-200">{s.researchText[r.id] ?? r.text}</p>
            )}
            <button
              type="button"
              onClick={() => {
                if (editing === r.id) {
                  setEditing(null)
                  setVerified(r.id, true)
                  toast('Edit saved — marked as verified by you')
                } else setEditing(r.id)
              }}
              className="mt-2 min-h-10 rounded-lg px-2 text-[14px] font-semibold text-violet-300 underline-offset-4 hover:underline"
            >
              {editing === r.id ? '✓ Save edit' : '✎ Edit text'}
            </button>
          </AiDraft>
        ))}
      </div>

      <GenZPanel s={s} update={update} />
    </div>
  )
}
