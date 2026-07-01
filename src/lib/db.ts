import Dexie, { type Table } from 'dexie'
import type { InventoryItem, PlayerState, Transaction } from './types'

export class FlipDB extends Dexie {
  player!: Table<PlayerState, number>
  inventory!: Table<InventoryItem, string>
  transactions!: Table<Transaction, number>

  constructor() {
    super('the-flip-db')
    this.version(1).stores({
      player: 'id',
      inventory: 'invId, state, rarity, category, acquiredAt',
      transactions: '++id, type, timestamp',
    })
  }
}

export const db = new FlipDB()

export const PLAYER_ID = 1

export async function ensurePlayer(): Promise<PlayerState> {
  const existing = await db.player.get(PLAYER_ID)
  if (existing) {
    // backfill fields added after initial release so older local saves don't crash
    if (existing.specialization === undefined || existing.scoutCount === undefined || existing.pendingOffers === undefined) {
      const patched: PlayerState = {
        ...existing,
        specialization: existing.specialization ?? null,
        scoutCount: existing.scoutCount ?? 0,
        scoutTraits: existing.scoutTraits ?? [],
        pendingOffers: existing.pendingOffers ?? [],
      }
      await db.player.put(patched)
      return patched
    }
    return existing
  }
  const fresh: PlayerState = {
    id: PLAYER_ID,
    cash: 20,
    repXP: 0,
    lastSeenAt: Date.now(),
    sinceRare: 0,
    sinceEpic: 0,
    totalOpens: 0,
    specialization: null,
    scoutCount: 0,
    scoutTraits: [],
    pendingOffers: [],
  }
  await db.player.put(fresh)
  return fresh
}
