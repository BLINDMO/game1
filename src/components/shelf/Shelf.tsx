import type { InventoryItem } from '../../lib/types'
import { RARITY_INFO } from '../../data/rarityTables'
import { categoryIcon } from '../../data/items'
import { fmtMoney } from '../../lib/economy'

interface ShelfProps {
  kept: InventoryItem[]
}

export default function Shelf({ kept }: ShelfProps) {
  const sorted = [...kept].sort((a, b) => b.value - a.value)

  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="font-display text-3xl mb-1 tracking-wide">THE SHELF</h1>
      <p className="font-mono text-xs text-ink/60 mb-4">{kept.length} item{kept.length === 1 ? '' : 's'} kept — head to The Flip to sell</p>

      {sorted.length === 0 && (
        <div className="paper-card p-6 text-center">
          <p className="font-body text-sm text-ink/60">Nothing filed yet. File items you pull from a rip to display them here.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {sorted.map((item) => {
          const info = RARITY_INFO[item.rarity]
          return (
            <div key={item.invId} className="paper-card p-3">
              <div className="h-20 flex items-center justify-center bg-kraft/30 text-4xl mb-2">
                {categoryIcon(item.category)}
              </div>
              <p className="font-body text-sm font-medium leading-tight">{item.name}</p>
              <p className="font-mono text-xs mt-1" style={{ color: info.stampColor }}>{item.rarity.toUpperCase()}</p>
              <p className="font-mono text-sm mt-1 font-semibold">{fmtMoney(item.value)}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
