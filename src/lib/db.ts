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
  if (existing) return existing
  const fresh: PlayerState = {
    id: PLAYER_ID,
    cash: 20,
    repXP: 0,
    lastSeenAt: Date.now(),
    sinceRare: 0,
    sinceEpic: 0,
    totalOpens: 0,
  }
  await db.player.put(fresh)
  return fresh
}
