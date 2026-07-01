import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ensurePlayer, PLAYER_ID } from './lib/db'
import { fmtMoney, netWorth, openLot, repTier, repXPForRarity, rollLotPrice, MAX_SCOUTS, RESPEC_COST, SCOUT_HIRE_COSTS } from './lib/economy'
import { simulateOffers, SCOUT_TRAITS } from './lib/scouts'
import { LOT_TIERS } from './data/lotTiers'
import type { Category, InventoryItem, LotTier, PlayerState, ScoutOffer } from './lib/types'
import Counter from './components/counter/Counter'
import Board from './components/board/Board'
import Shelf from './components/shelf/Shelf'
import Flip from './components/flip/Flip'
import Reputation from './components/reputation/Reputation'
import Scouts from './components/scouts/Scouts'
import Rip, { type RipOutcome } from './components/rip/Rip'

type Tab = 'counter' | 'board' | 'shelf' | 'flip' | 'rep' | 'scouts'

const TABS: { id: Tab; label: string }[] = [
  { id: 'counter', label: 'Counter' },
  { id: 'board', label: 'Board' },
  { id: 'shelf', label: 'Shelf' },
  { id: 'flip', label: 'Flip' },
  { id: 'rep', label: 'Rep' },
  { id: 'scouts', label: 'Scouts' },
]

async function checkForScoutOffers() {
  const latest = await db.player.get(PLAYER_ID)
  if (!latest) return
  const now = Date.now()
  const offers = simulateOffers(latest.lastSeenAt, now, latest.scoutCount, latest.pendingOffers.length)
  await db.player.update(PLAYER_ID, {
    lastSeenAt: now,
    pendingOffers: offers.length ? [...latest.pendingOffers, ...offers].slice(0, 3) : latest.pendingOffers,
  })
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [tab, setTab] = useState<Tab>('counter')
  const [activeRip, setActiveRip] = useState<{ lot: LotTier; lotPrice: number } | null>(null)

  useEffect(() => {
    ensurePlayer()
      .then(() => checkForScoutOffers())
      .then(() => setReady(true))

    function onVisibility() {
      if (document.visibilityState === 'visible') {
        checkForScoutOffers()
      } else {
        db.player.get(PLAYER_ID).then((p) => p && db.player.update(PLAYER_ID, { lastSeenAt: Date.now() }))
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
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

  async function handleChooseSpecialization(category: Category | null) {
    await db.player.update(PLAYER_ID, { specialization: category })
  }

  async function handleRespec() {
    const latest = await db.player.get(PLAYER_ID)
    if (!latest || latest.cash < RESPEC_COST) return
    await db.transaction('rw', db.player, db.transactions, async () => {
      await db.player.update(PLAYER_ID, { cash: latest.cash - RESPEC_COST, specialization: null })
      await db.transactions.add({ type: 'respec', amount: -RESPEC_COST, timestamp: Date.now(), label: 'Respec specialization' })
    })
  }

  async function handleHireScout() {
    const latest = await db.player.get(PLAYER_ID)
    if (!latest || latest.scoutCount >= MAX_SCOUTS) return
    const cost = SCOUT_HIRE_COSTS[latest.scoutCount]
    if (latest.cash < cost) return
    const trait = SCOUT_TRAITS[Math.floor(Math.random() * SCOUT_TRAITS.length)]
    await db.transaction('rw', db.player, db.transactions, async () => {
      await db.player.update(PLAYER_ID, {
        cash: latest.cash - cost,
        scoutCount: latest.scoutCount + 1,
        scoutTraits: [...latest.scoutTraits, trait],
      })
      await db.transactions.add({ type: 'scout', amount: -cost, timestamp: Date.now(), label: `Hired scout (${trait})` })
    })
  }

  async function handleApproveOffer(offer: ScoutOffer) {
    const latest = await db.player.get(PLAYER_ID)
    if (!latest || latest.cash < offer.price) return
    const lot = LOT_TIERS[offer.tier - 1]
    const rolled = openLot(lot, offer.price, { sinceRare: latest.sinceRare, sinceEpic: latest.sinceEpic }, latest.specialization)
    const repGain = rolled.items.length + rolled.items.reduce((s, it) => s + repXPForRarity(it.rarity), 0)

    await db.transaction('rw', db.player, db.inventory, db.transactions, async () => {
      await db.player.update(PLAYER_ID, {
        cash: latest.cash - offer.price,
        repXP: latest.repXP + repGain,
        sinceRare: rolled.finalPity.sinceRare,
        sinceEpic: rolled.finalPity.sinceEpic,
        totalOpens: latest.totalOpens + rolled.items.length,
        pendingOffers: latest.pendingOffers.filter((o) => o.id !== offer.id),
      })
      await db.transactions.add({ type: 'buy', amount: -offer.price, timestamp: Date.now(), label: `Scout deal: ${lot.name}` })
      for (const item of rolled.items) {
        const inv: InventoryItem = { ...item, invId: `${item.id}-inv`, acquiredAt: Date.now(), state: 'kept' }
        await db.inventory.put(inv)
      }
    })
  }

  async function handlePassOffer(offer: ScoutOffer) {
    const latest = await db.player.get(PLAYER_ID)
    if (!latest) return
    await db.player.update(PLAYER_ID, { pendingOffers: latest.pendingOffers.filter((o) => o.id !== offer.id) })
  }

  if (activeRip) {
    return (
      <div className="min-h-screen bg-kraft">
        <Rip
          lot={activeRip.lot}
          lotPrice={activeRip.lotPrice}
          pity={{ sinceRare: player.sinceRare, sinceEpic: player.sinceEpic }}
          specialization={player.specialization}
          onFinish={handleRipFinish}
        />
      </div>
    )
  }

  const currentNetWorth = netWorth(player, kept)
  const repIndex = repTier(player.repXP).index

  return (
    <div className="min-h-screen bg-kraft pb-20">
      <div className="max-w-md mx-auto">
        {tab === 'counter' && (
          <Counter player={player} kept={kept} transactions={transactions ?? []} onApprove={handleApproveOffer} onPass={handlePassOffer} />
        )}
        {tab === 'board' && <Board cash={player.cash} currentNetWorth={currentNetWorth} repIndex={repIndex} onBuy={handleBuy} />}
        {tab === 'shelf' && <Shelf kept={kept} />}
        {tab === 'flip' && <Flip kept={kept} transactions={transactions ?? []} onSell={handleSell} />}
        {tab === 'rep' && <Reputation player={player} onChoose={handleChooseSpecialization} onRespec={handleRespec} />}
        {tab === 'scouts' && <Scouts player={player} onHire={handleHireScout} onApprove={handleApproveOffer} onPass={handlePassOffer} />}
      </div>

      <nav className="fixed bottom-0 inset-x-0 bg-ink">
        <div className="max-w-md mx-auto flex">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 font-display text-sm tracking-wide border-t-4 transition-colors ${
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
