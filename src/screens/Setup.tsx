import { ScanBarcode } from 'lucide-react'
import type { AppState, Update } from '../state'
import { PRESETS } from '../data/presets'
import type { SetupData } from '../types'
import { Avatar, Btn, Card, ModelChip, initials } from '../components/ui'

const FIELDS: { key: keyof SetupData; label: string; placeholder: string; long?: boolean }[] = [
  { key: 'productName', label: 'Product or brand', placeholder: 'Starbucks' },
  { key: 'description', label: 'Short description', placeholder: 'What it is and how it sells at home', long: true },
  { key: 'homeCountry', label: 'Home country', placeholder: 'United States' },
  { key: 'targetCountry', label: 'Target country', placeholder: 'Australia' },
  { key: 'homePrice', label: 'Home price', placeholder: '$3.50' },
  { key: 'category', label: 'Category', placeholder: 'Coffee and café' },
]

const inputCls =
  'w-full rounded-xl border border-line bg-white px-4 py-3 text-[16px] text-ink outline-none placeholder:text-faint focus:border-accent'

export function Setup({ s, update, onNext, onScan }: { s: AppState; update: Update; onNext: () => void; onScan: () => void }) {
  const ready = !!(s.setup.productName.trim() && s.setup.targetCountry.trim())
  const load = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!
    update((st) => ({ ...st, setup: { ...p.setup }, presetId: p.id }))
  }
  const AV = ['SB', 'ŠB', 'PB']
  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <section className="hero p-6 lg:col-span-7 lg:p-8">
          <p className="text-[14px] text-white/75">Pre-launch market-fit test kit</p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] lg:text-[48px]">
            Test before you <span className="serif">open</span>.
          </h1>
          <p className="mt-4 max-w-md text-[17px] text-white/85">
            For expansion managers entering a new country. Check whether your product fits local habits, cheaply, before a full launch.
          </p>
          <button
            type="button"
            onClick={onScan}
            data-model="Jagged frontier · AI side: fast local research"
            className="mt-6 flex min-h-[60px] w-full items-center gap-3 rounded-full bg-white px-3 pr-6 text-left text-ink shadow-[0_8px_24px_rgba(0,0,0,0.18)] hover:bg-white/95 sm:w-auto"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-white"><ScanBarcode size={20} strokeWidth={1.5} /></span>
            <span>
              <span className="block text-[17px] font-semibold leading-tight">Scan a product</span>
              <span className="block text-[13px] text-muted">Point the camera at a barcode. LocalFit does the rest.</span>
            </span>
          </button>
          <div className="mt-5 flex flex-wrap gap-2">
            {['AI drafts research', 'You judge the fit', 'Cheap tests', 'Clear verdict'].map((t) => (
              <span key={t} className="glass-dark rounded-full px-3 py-1.5 text-[13px]">{t}</span>
            ))}
          </div>
        </section>
        <Card className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="text-[13px] text-muted">The evidence</div>
            <div className="mt-2 text-[56px] font-semibold leading-none tabular-nums text-accent">70%</div>
            <p className="mt-3 text-[17px] text-ink">of Starbucks’ Australian stores closed in 2008, eight years after entry.</p>
            <p className="mt-2 text-[15px] text-muted">
              Australians already had a strong café culture and found the coffee too sweet and too expensive. Nobody tested the fit before the full launch.
            </p>
          </div>
          <p className="mt-4 text-[13px] text-muted">Source: CNBC, July 2018</p>
        </Card>
      </div>

      <Card>
        <h2 className="text-[18px] font-semibold">Pick a case</h2>
        <p className="mt-1 text-[14px] text-muted">Each case loads hand-written local research. Or describe your own product below.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {PRESETS.map((p, i) => {
            const on = s.presetId === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => load(p.id)}
                className={`flex min-h-[72px] items-center gap-3 rounded-2xl border bg-white p-3 text-left transition hover:border-accent/50 ${on ? 'border-accent ring-2 ring-accent/15' : 'border-line'}`}
              >
                <Avatar text={AV[i] ?? initials(p.label)} i={i} />
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium leading-snug text-ink">{i === 0 && !on ? 'Try the Starbucks Australia case' : p.label}</span>
                  <span className="block text-[13px] text-muted">{on ? 'Loaded. Press Continue' : i === 0 ? 'Main demo' : 'Quick case'}</span>
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      <section className="space-y-3">
        <h2 className="text-[18px] font-semibold">How LocalFit works</h2>
        <ol className="grid gap-2 text-[15px] text-ink md:grid-cols-4">
          {[
            'AI drafts the local research. You verify it.',
            'You score the fit on Rogers’ five adoption attributes.',
            'You pick a new local position and cheap prototypes.',
            'You get a Go, Adapt or Don’t go yet verdict and a test plan.',
          ].map((t, i) => (
            <li key={i} className="card p-4"><span className="text-[13px] text-muted">Step {i + 2}</span><br />{t}</li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2 pt-1">
          <ModelChip label="Jagged frontier" why="AI is fast at desk research but uneven at judging local fit. LocalFit lets AI draft and makes the human decide." />
          <ModelChip label="Rogers · Diffusion" why="Rogers: products spread when they fit local habits (compatibility) and are cheap to try (trialability)." />
          <ModelChip label="4Ps · Position" why="Tidd and Bessant: innovation can change the product, process, position or paradigm. Entering a new country is often a position problem." />
          <ModelChip label="Houde & Hill · Prototypes" why="A prototype tests the role in the customer’s life, the look and feel, or the implementation. Test the role first." />
          <ModelChip label="Gen Z signal" why="Young customers try a new brand first and post a verdict within days, long before company reports notice." />
        </div>
      </section>

      <Card id="own">
      <h2 className="mb-4 text-[18px] font-semibold">Your own product</h2>
      <section className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} className={`block ${f.long ? 'md:col-span-2' : ''}`}>
              <span className="mb-1.5 block text-[15px] font-medium text-ink">{f.label}</span>
              {f.long ? (
                <textarea
                  rows={3}
                  value={s.setup[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => update((st) => ({ ...st, setup: { ...st.setup, [f.key]: e.target.value } }))}
                  className={inputCls}
                />
              ) : (
                <input
                  value={s.setup[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => update((st) => ({ ...st, setup: { ...st.setup, [f.key]: e.target.value } }))}
                  className={`min-h-12 ${inputCls}`}
                />
              )}
            </label>
          ))}
        </div>
        <div>
          <Btn onClick={onNext} disabled={!ready} className="w-full">
            Continue
          </Btn>
          {!ready && <p className="mt-2 text-[14px] text-muted">Add a product and target country.</p>}
        </div>
      </section>
      </Card>
    </div>
  )
}
