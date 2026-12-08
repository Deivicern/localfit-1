import type { AttrKey, Kit, Prototype } from '../types'

export const WEIGHTS: Record<AttrKey, number> = {
  compatibility: 0.35,
  trialability: 0.25,
  advantage: 0.4 / 3,
  complexity: 0.4 / 3,
  observability: 0.4 / 3,
}

export const ATTR_LABEL: Record<AttrKey, string> = {
  compatibility: 'Compatibility',
  trialability: 'Trialability',
  advantage: 'Relative advantage',
  complexity: 'Simplicity (low complexity)',
  observability: 'Observability',
}

export const ATTR_SHORT: Record<AttrKey, string> = {
  compatibility: 'Compatibility',
  trialability: 'Trialability',
  advantage: 'Advantage',
  complexity: 'Simplicity',
  observability: 'Observability',
}

export type Verdict = 'GO' | 'ADAPT' | 'DONT'

export interface ScoreResult {
  readiness: number
  verdict: Verdict
  capped: boolean
}

export function compatibilityScore(subs: Record<string, number>): number {
  const v = Object.values(subs)
  if (!v.length) return 5
  return Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10
}

export function readiness(scores: Record<AttrKey, number>): ScoreResult {
  const sum = (Object.keys(WEIGHTS) as AttrKey[]).reduce((acc, k) => acc + scores[k] * WEIGHTS[k], 0)
  const r = Math.round(sum * 10)
  let verdict: Verdict = r >= 70 ? 'GO' : r >= 45 ? 'ADAPT' : 'DONT'
  let capped = false
  if (scores.compatibility < 4 && verdict === 'GO') {
    verdict = 'ADAPT'
    capped = true
  }
  return { readiness: r, verdict, capped }
}

export function aiCompat(kit: Kit): number {
  const v = kit.compatSubs.map((s) => s.ai.score)
  return Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10
}

/** Dominant Houde & Hill dimension of a prototype. */
export function dominant(p: Prototype): 'role' | 'look' | 'impl' {
  if (p.role >= p.look && p.role >= p.impl) return 'role'
  if (p.look >= p.impl) return 'look'
  return 'impl'
}

export const HH_LABEL = { role: 'Role', look: 'Look & feel', impl: 'Implementation' } as const

export function genZSpeed(days: number): string {
  if (days <= 3) return `Gen Z verdict in ~${days} day${days > 1 ? 's' : ''}`
  if (days <= 14) return `Gen Z verdict in ~${days} days`
  return `Gen Z verdict in ~${Math.round(days / 30)} months`
}
