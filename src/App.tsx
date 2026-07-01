import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ensurePlayer, PLAYER_ID } from './lib/db'
import { fmtMoney, netWorth, repXPForRarity, rollLotPrice } from './lib/economy'
import type { InventoryItem, LotTier, PlayerState } from './lib/types'
import Counter from './components/counter/Counter'
import Board from './components/board/Board'
import Shelf from './components/shelf/Shelf'
import Flip from './components/flip/Flip'
import Rip, { type RipOutcome } from './components/rip/Rip'

type Tab = 'counter' | 'board' | 'shelf' | 'flip'

const TABS: { id: Tab; label: string }[] = [
  { id: 'counter', label: 'Counter' },
  { id: 'board', label: 'Board' },
  { id: 'shelf', label: 'Shelf' },
  { id: 'flip', label: 'Flip' },
]

export default function App() {
  const [ready, setReady] = useState(false)
  const [tab, setTab] = useState<Tab>('counter')
  const [activeRip, setActiveRip] = useState<{ lot: LotTier; lotPrice: number } | null>(null)

  useEffect(() => {
    ensurePlayer().then(() => setReady(true))
  }, [])

  const player = useLiveQuery(() => db.player.get(PLAYER_ID), [], undefined) as PlayerState | undefined
  const kept = useLiveQuery(() => db.inventory.where('state').equals('kept').toArray(), [], []) as InventoryItem[]
  const transactions = useLiveQuery(
    () => db.transactions.orderBy('timestamp').reverse().toArray(),
    [],
    [],
  )

  if (!ready || !player) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-display text-2xl text-ink/60">LOADING THE FLIP…</p>
      </div>
    )
  }

  async function handleBuy(lot: LotTier) {
    const lotPrice = rollLotPrice(lot)
    if (!player || player.cash < lotPrice) return
    await db.transaction('rw', db.player, db.transactions, async () => {
      await db.player.update(PLAYER_ID, { cash: player.cash - lotPrice })
      await db.transactions.add({ type: 'buy', amount: -lotPrice, timestamp: Date.now(), label: `Bought ${lot.name}` })
    })
    setActiveRip({ lot, lotPrice })
  }

  async function handleRipFinish(outcome: RipOutcome) {
    if (!player) return
    const flippedTotal = outcome.items.reduce((s, it, i) => (outcome.decisions[i] === 'flipped' ? s + it.value : s), 0)
    const repGain = outcome.items.length + outcome.items.reduce((s, it) => s + repXPForRarity(it.rarity), 0)

    await db.transaction('rw', db.player, db.inventory, db.transactions, async () => {
      const latest = await db.player.get(PLAYER_ID)
      if (!latest) return
      await db.player.update(PLAYER_ID, {
        cash: latest.cash + flippedTotal,
        repXP: latest.repXP + repGain,
        sinceRare: outcome.finalPity.sinceRare,
        sinceEpic: outcome.finalPity.sinceEpic,
        totalOpens: latest.totalOpens + outcome.items.length,
        lastSeenAt: Date.now(),
      })
      for (let i = 0; i < outcome.items.length; i++) {
        const item = outcome.items[i]
        const kind = outcome.decisions[i]
        if (kind === 'kept') {
          const inv: InventoryItem = {
            ...item,
            invId: `${item.id}-inv`,
            acquiredAt: Date.now(),
            state: 'kept',
          }
          await db.inventory.put(inv)
        } else {
          await db.transactions.add({ type: 'flip', amount: item.value, timestamp: Date.now(), label: `Flipped ${item.name}` })
        }
      }
    })
    setActiveRip(null)
    setTab('board')
  }

  async function handleSell(item: InventoryItem, offer: number) {
    await db.transaction('rw', db.player, db.inventory, db.transactions, async () => {
      const latest = await db.player.get(PLAYER_ID)
      if (!latest) return
      await db.player.update(PLAYER_ID, { cash: latest.cash + offer })
      await db.inventory.update(item.invId, { state: 'flipped', flippedAt: Date.now() })
      await db.transactions.add({ type: 'flip', amount: offer, timestamp: Date.now(), label: `Flipped ${item.name}` })
    })
  }

  if (activeRip) {
    return (
      <div className="min-h-screen bg-kraft">
        <Rip lot={activeRip.lot} lotPrice={activeRip.lotPrice} pity={{ sinceRare: player.sinceRare, sinceEpic: player.sinceEpic }} onFinish={handleRipFinish} />
      </div>
    )
  }

  const currentNetWorth = netWorth(player, kept)

  return (
    <div className="min-h-screen bg-kraft pb-20">
      <div className="max-w-md mx-auto">
        {tab === 'counter' && <Counter player={player} kept={kept} transactions={transactions ?? []} />}
        {tab === 'board' && <Board cash={player.cash} currentNetWorth={currentNetWorth} onBuy={handleBuy} />}
        {tab === 'shelf' && <Shelf kept={kept} />}
        {tab === 'flip' && <Flip kept={kept} transactions={transactions ?? []} onSell={handleSell} />}
      </div>

      <nav className="fixed bottom-0 inset-x-0 bg-ink">
        <div className="max-w-md mx-auto flex">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-3 font-display text-lg tracking-wide border-t-4 transition-colors ${
                tab === t.id ? 'border-brass text-brass bg-black/20' : 'border-transparent text-bone/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {player.cash < 5 && tab !== 'board' && (
        <div className="fixed top-0 inset-x-0 bg-stamp text-bone text-center font-mono text-xs py-1">
          Running low — {fmtMoney(player.cash)} left. Head to The Flip or The Shelf.
        </div>
      )}
    </div>
  )
}
