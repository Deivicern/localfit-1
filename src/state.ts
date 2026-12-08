import type { AttrKey, Kit, SetupData } from './types'
import { compatibilityScore } from './lib/scoring'

export interface AppState {
  step: number
  maxStep: number
  setup: SetupData
  presetId: string | null
  kit: Kit | null
  researchText: Record<string, string>
  verified: Record<string, boolean>
  subs: Record<string, number>
  attrs: Record<Exclude<AttrKey, 'compatibility'>, number>
  touched: Record<AttrKey, boolean>
  notes: Record<AttrKey, string>
  positionId: string
  selected: string[]
  /** Fast track: sliders were pre-set to the AI suggestions */
  aiStart?: boolean
}

export type Update = (fn: (s: AppState) => AppState) => void

export const EMPTY_SETUP: SetupData = {
  productName: '',
  description: '',
  homeCountry: '',
  targetCountry: '',
  homePrice: '',
  category: '',
}

export const initialState: AppState = {
  step: 0,
  maxStep: 0,
  setup: EMPTY_SETUP,
  presetId: null,
  kit: null,
  researchText: {},
  verified: {},
  subs: {},
  attrs: { trialability: 5, advantage: 5, complexity: 5, observability: 5 },
  touched: { compatibility: false, trialability: false, advantage: false, complexity: false, observability: false },
  notes: { compatibility: '', trialability: '', advantage: '', complexity: '', observability: '' },
  positionId: 'home',
  selected: [],
}

/** Reset all judgement state for a freshly generated kit. */
export function withKit(s: AppState, kit: Kit): AppState {
  const subs: Record<string, number> = {}
  kit.compatSubs.forEach((c) => (subs[c.id] = 5))
  const researchText: Record<string, string> = {}
  kit.research.forEach((r) => (researchText[r.id] = r.text))
  return {
    ...s,
    kit,
    subs,
    researchText,
    verified: {},
    attrs: { ...initialState.attrs },
    touched: { ...initialState.touched },
    notes: { ...initialState.notes },
    positionId: 'home',
    selected: [],
  }
}

export function scores(s: AppState): Record<AttrKey, number> {
  return { compatibility: compatibilityScore(s.subs), ...s.attrs }
}

/** IDs of all AI drafts the human can verify (Frontier meter). */
export function draftIds(s: AppState): string[] {
  if (!s.kit) return []
  return [...s.kit.research.map((r) => r.id), 'genz']
}

export function frontierPct(s: AppState): number {
  const ids = draftIds(s)
  if (!ids.length) return 0
  return Math.round((ids.filter((i) => s.verified[i]).length / ids.length) * 100)
}

export function judgedCount(s: AppState): number {
  return Object.values(s.touched).filter(Boolean).length
}
