import type { Rarity } from '../lib/types'

export const RARITY_ORDER: Rarity[] = ['Junk', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Grail']

export const RARITY_INFO: Record<Rarity, { multiplierMin: number; multiplierMax: number; stampColor: string; spotlight: boolean }> = {
  Junk: { multiplierMin: 0.2, multiplierMax: 0.5, stampColor: '#1F2421', spotlight: false },
  Common: { multiplierMin: 0.5, multiplierMax: 1, stampColor: '#1F2421', spotlight: false },
  Uncommon: { multiplierMin: 1, multiplierMax: 2.5, stampColor: '#1E5631', spotlight: false },
  Rare: { multiplierMin: 2.5, multiplierMax: 6, stampColor: '#C6A15B', spotlight: false },
  Epic: { multiplierMin: 6, multiplierMax: 15, stampColor: '#C6A15B', spotlight: true },
  Legendary: { multiplierMin: 15, multiplierMax: 50, stampColor: '#C6A15B', spotlight: true },
  Grail: { multiplierMin: 50, multiplierMax: 500, stampColor: '#B23A2E', spotlight: true },
}

// Odds per lot tier, in percent, summing to 100. Higher tiers shift weight toward rare+.
export const LOT_TIER_ODDS: Record<number, Record<Rarity, number>> = {
  1: { Junk: 45, Common: 30, Uncommon: 15, Rare: 7, Epic: 2.5, Legendary: 0.4, Grail: 0.1 },
  2: { Junk: 38, Common: 30, Uncommon: 18, Rare: 9.5, Epic: 3.5, Legendary: 0.7, Grail: 0.3 },
  3: { Junk: 30, Common: 28, Uncommon: 21, Rare: 13, Epic: 6, Legendary: 1.5, Grail: 0.5 },
  4: { Junk: 22, Common: 25, Uncommon: 24, Rare: 18, Epic: 9, Legendary: 1.7, Grail: 0.3 },
  5: { Junk: 14, Common: 20, Uncommon: 25, Rare: 24, Epic: 13.5, Legendary: 3, Grail: 0.5 },
}

export const RARE_PLUS: Rarity[] = ['Rare', 'Epic', 'Legendary', 'Grail']
export const EPIC_PLUS: Rarity[] = ['Epic', 'Legendary', 'Grail']

export const PITY_RARE_WINDOW = 40
export const PITY_EPIC_WINDOW = 150
