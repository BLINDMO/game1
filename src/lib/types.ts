export type Rarity = 'Junk' | 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Grail'

export type Category =
  | 'Vintage Electronics'
  | 'Jewelry & Watches'
  | 'Sneakers & Streetwear'
  | 'Toys & Comics'
  | 'Antiques & Furniture'
  | 'Sports Memorabilia'

export interface RolledItem {
  id: string
  name: string
  category: Category
  rarity: Rarity
  flavor: string
  value: number
  isGrail: boolean
}

export interface InventoryItem extends RolledItem {
  invId: string
  acquiredAt: number
  state: 'kept' | 'flipped'
  flippedAt?: number
}

export interface Transaction {
  id?: number
  type: 'buy' | 'flip' | 'scout' | 'respec'
  amount: number
  timestamp: number
  label: string
}

export interface ScoutOffer {
  id: string
  tier: number
  price: number
  message: string
  createdAt: number
}

export interface PlayerState {
  id: number
  cash: number
  repXP: number
  lastSeenAt: number
  sinceRare: number
  sinceEpic: number
  totalOpens: number
  specialization: Category | null
  scoutCount: number
  scoutTraits: string[]
  pendingOffers: ScoutOffer[]
}

export interface LotTier {
  tier: number
  name: string
  priceMin: number
  priceMax: number
  unlockNetWorth: number
  unlockRepIndex: number
  unlockLabel: string
  flavor: string
  itemsMin: number
  itemsMax: number
  locked?: boolean
}
