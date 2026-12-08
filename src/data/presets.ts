import type { Kit, Preset, SetupData } from '../types'
import { starbucksAustralia } from './starbucksAustralia'
import { templateKit } from './template'

export const PRESETS: Preset[] = [starbucksAustralia]

/** Use the hand-written preset if the setup still matches it, else the template generator. */
export function kitFor(setup: SetupData): { kit: Kit; presetId: string | null } {
  const norm = (x: string) => x.trim().toLowerCase()
  const p = PRESETS.find(
    (x) => norm(x.setup.productName) === norm(setup.productName) && norm(x.setup.targetCountry) === norm(setup.targetCountry),
  )
  return p ? { kit: p.kit, presetId: p.id } : { kit: templateKit(setup), presetId: null }
}
