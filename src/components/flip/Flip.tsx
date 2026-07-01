import { useMemo } from 'react'
import type { InventoryItem, Transaction } from '../../lib/types'
import { categoryIcon } from '../../data/items'
import { fmtMoney } from '../../lib/economy'

interface FlipProps {
  kept: InventoryItem[]
  transactions: Transaction[]
  onSell: (item: InventoryItem, offer: number) => void
}

export default function Flip({ kept, transactions, onSell }: FlipProps) {
  const offers = useMemo(() => {
    const m = new Map<string, number>()
    for (const item of kept) {
      const wobble = 0.92 + Math.random() * 0.16
      m.set(item.invId, Math.round(item.value * wobble * 100) / 100)
    }
    return m
  }, [kept])

  const sales = transactions.filter((t) => t.type === 'flip').slice(0, 10)

  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="font-display text-3xl mb-1 tracking-wide">THE FLIP</h1>
      <p className="font-mono text-xs text-ink/60 mb-4">Live-ish offers on what's still on your shelf</p>

      <div className="flex flex-col gap-2 mb-6">
        {kept.length === 0 && (
          <p className="paper-card p-4 font-body text-sm text-ink/60">Nothing to sell right now — file something from a rip first.</p>
        )}
        {kept.map((item) => (
          <div key={item.invId} className="paper-card p-3 flex items-center gap-3">
            <div className="w-12 h-12 flex items-center justify-center bg-kraft/30 text-2xl shrink-0">
              {categoryIcon(item.category)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-body text-sm font-medium truncate">{item.name}</p>
              <p className="font-mono text-xs text-ink/50">{item.rarity}</p>
            </div>
            <button
              onClick={() => onSell(item, offers.get(item.invId) ?? item.value)}
              className="bg-till text-bone font-display text-base tracking-wide px-4 py-2 rounded-sm shadow-stack active:scale-95 transition-transform shrink-0"
            >
              {fmtMoney(offers.get(item.invId) ?? item.value)}
            </button>
          </div>
        ))}
      </div>

      <p className="font-display text-xl mb-2 tracking-wide">RECENT SALES</p>
      <div className="paper-card divide-y divide-ink/10">
        {sales.length === 0 && <p className="p-4 font-mono text-sm text-ink/50">No sales yet.</p>}
        {sales.map((t) => (
          <div key={t.id} className="flex items-center justify-between px-4 py-2.5">
            <span className="font-body text-sm">{t.label}</span>
            <span className="font-mono text-sm text-till-dark">+{fmtMoney(t.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
