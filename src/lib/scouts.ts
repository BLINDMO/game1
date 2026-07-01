import { mulberry32 } from './prng'
import { LOT_TIERS } from '../data/lotTiers'
import type { ScoutOffer } from './types'

export const SCOUT_TRAITS = ['Sharp Eye', 'Bargain Hunter', 'Fast Hands', 'Night Owl']

const MIN_ELAPSED_MS = 5 * 60 * 1000
const CAP_ELAPSED_MS = 12 * 60 * 60 * 1000
const OPPORTUNITY_INTERVAL_MS = 40 * 60 * 1000
const HIT_CHANCE = 0.65
const MAX_PENDING_OFFERS = 3
const SCOUT_MAX_TIER = 3

let seq = 0
function nextId() {
  seq += 1
  return `offer-${Date.now()}-${seq}`
}

export function simulateOffers(
  lastSeenAt: number,
  now: number,
  scoutCount: number,
  alreadyPending: number,
): ScoutOffer[] {
  if (scoutCount <= 0) return []
  const elapsed = Math.min(now - lastSeenAt, CAP_ELAPSED_MS)
  if (elapsed < MIN_ELAPSED_MS) return []

  const rand = mulberry32((lastSeenAt ^ (scoutCount * 7919) ^ Math.floor(elapsed)) >>> 0)
  const opportunities = Math.min(Math.floor(elapsed / OPPORTUNITY_INTERVAL_MS) * scoutCount, scoutCount * 6)
  const room = Math.max(0, MAX_PENDING_OFFERS - alreadyPending)
  const offers: ScoutOffer[] = []

  for (let i = 0; i < opportunities && offers.length < room; i++) {
    if (rand() >= HIT_CHANCE) continue
    const tier = 1 + Math.floor(rand() * Math.min(SCOUT_MAX_TIER, LOT_TIERS.length))
    const lot = LOT_TIERS[tier - 1]
    const price = Math.round(lot.priceMin + rand() * (lot.priceMax - lot.priceMin) * 0.85)
    offers.push({
      id: nextId(),
      tier,
      price,
      message: `Found a ${lot.name.toLowerCase()}, buy blind for $${price}?`,
      createdAt: now,
    })
  }
  return offers
}
