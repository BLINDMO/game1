import { EPIC_PLUS, LOT_TIER_ODDS, PITY_EPIC_WINDOW, PITY_RARE_WINDOW, RARE_PLUS, RARITY_INFO, RARITY_ORDER } from '../data/rarityTables'
import { generateItem } from '../data/items'
import type { Category, InventoryItem, LotTier, PlayerState, Rarity, RolledItem } from './types'

const SPECIALIZATION_BIAS = 0.55

function weightedPick(weights: Record<Rarity, number>, pool: Rarity[]): Rarity {
  const total = pool.reduce((s, r) => s + weights[r], 0)
  let roll = Math.random() * total
  for (const r of pool) {
    roll -= weights[r]
    if (roll <= 0) return r
  }
  return pool[pool.length - 1]
}

export interface PityState {
  sinceRare: number
  sinceEpic: number
}

export function rollRarity(tier: number, pity: PityState): { rarity: Rarity; pity: PityState } {
  const odds = LOT_TIER_ODDS[Math.min(tier, 5)]
  const nextPity = { ...pity }
  let rarity: Rarity

  const forceEpic = tier >= 3 && nextPity.sinceEpic >= PITY_EPIC_WINDOW
  const forceRare = nextPity.sinceRare >= PITY_RARE_WINDOW

  if (forceEpic) {
    rarity = weightedPick(odds, EPIC_PLUS)
  } else if (forceRare) {
    rarity = weightedPick(odds, RARE_PLUS)
  } else {
    rarity = weightedPick(odds, RARITY_ORDER)
  }

  if (RARE_PLUS.includes(rarity)) nextPity.sinceRare = 0
  else nextPity.sinceRare += 1

  if (EPIC_PLUS.includes(rarity)) nextPity.sinceEpic = 0
  else nextPity.sinceEpic += 1

  return { rarity, pity: nextPity }
}

export function rollLotPrice(lot: LotTier): number {
  return Math.round(lot.priceMin + Math.random() * (lot.priceMax - lot.priceMin))
}

export function rollItemCount(lot: LotTier): number {
  return Math.floor(lot.itemsMin + Math.random() * (lot.itemsMax - lot.itemsMin + 1))
}

export function rollItemValue(rarity: Rarity, unitShare: number): number {
  const { multiplierMin, multiplierMax } = RARITY_INFO[rarity]
  const mult = multiplierMin + Math.random() * (multiplierMax - multiplierMin)
  return Math.max(0.5, Math.round(unitShare * mult * 100) / 100)
}

export function openLot(
  lot: LotTier,
  lotPrice: number,
  initialPity: PityState,
  specialization: Category | null = null,
): { items: RolledItem[]; finalPity: PityState } {
  const count = rollItemCount(lot)
  const unitShare = lotPrice / count
  let pity = initialPity
  const items: RolledItem[] = []
  for (let i = 0; i < count; i++) {
    const rolled = rollRarity(lot.tier, pity)
    pity = rolled.pity
    const categoryHint = specialization && Math.random() < SPECIALIZATION_BIAS ? specialization : undefined
    const generated = generateItem(rolled.rarity, categoryHint)
    const value = rollItemValue(rolled.rarity, unitShare)
    items.push({ ...generated, value })
  }
  return { items, finalPity: pity }
}

export function repXPForRarity(rarity: Rarity): number {
  switch (rarity) {
    case 'Rare': return 5
    case 'Epic': return 20
    case 'Legendary': return 100
    case 'Grail': return 500
    default: return 0
  }
}

const REP_THRESHOLDS = [0, 150, 600, 2000, 6000]
const REP_LABELS = ['I', 'II', 'III', 'IV', 'V']

export function repTier(xp: number): { label: string; index: number; progress: number; next: number | null } {
  let idx = 0
  for (let i = REP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= REP_THRESHOLDS[i]) { idx = i; break }
  }
  const next = idx + 1 < REP_THRESHOLDS.length ? REP_THRESHOLDS[idx + 1] : null
  const cur = REP_THRESHOLDS[idx]
  const progress = next ? (xp - cur) / (next - cur) : 1
  return { label: REP_LABELS[idx], index: idx, progress, next }
}

export function netWorth(player: PlayerState, kept: InventoryItem[]): number {
  return player.cash + kept.reduce((s, i) => s + i.value, 0)
}

export function isLotUnlocked(lot: LotTier, currentNetWorth: number, repIndex: number): boolean {
  if (lot.locked) return false
  return currentNetWorth >= lot.unlockNetWorth && repIndex >= lot.unlockRepIndex
}

export const SPECIALIZATION_UNLOCK_REP_INDEX = 1 // Rep II
export const SCOUTS_UNLOCK_REP_INDEX = 2 // Rep III
export const RESPEC_COST = 200
export const SCOUT_HIRE_COSTS = [150, 400, 900]
export const MAX_SCOUTS = 3

export function fmtMoney(n: number): string {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
