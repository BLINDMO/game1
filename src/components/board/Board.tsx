import { LOT_TIERS } from '../../data/lotTiers'
import { fmtMoney, isLotUnlocked } from '../../lib/economy'
import type { LotTier } from '../../lib/types'

interface BoardProps {
  cash: number
  currentNetWorth: number
  repIndex: number
  onBuy: (lot: LotTier) => void
}

const rotations = [-1.5, 1, -0.8, 1.8, -1.2, 0.6]

export default function Board({ cash, currentNetWorth, repIndex, onBuy }: BoardProps) {
  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="font-display text-3xl mb-4 tracking-wide">THE BOARD</h1>
      <div className="flex flex-col gap-5">
        {LOT_TIERS.map((lot, i) => {
          const unlocked = isLotUnlocked(lot, currentNetWorth, repIndex)
          const rot = rotations[i % rotations.length]
          return (
            <div
              key={lot.tier}
              style={{ transform: `rotate(${rot}deg)` }}
              className={`paper-card p-4 relative ${!unlocked ? 'opacity-60' : ''}`}
            >
              <div className="absolute -top-2 left-4 w-6 h-3 bg-brass/70 rotate-3" />
              <div className="flex items-baseline justify-between">
                <p className="font-display text-2xl tracking-wide">TIER {lot.tier} — {lot.name.toUpperCase()}</p>
              </div>
              <p className="font-body text-sm text-ink/70 mt-1">{lot.flavor}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="font-mono text-base font-semibold">{fmtMoney(lot.priceMin)}–{fmtMoney(lot.priceMax)}</span>
                {unlocked ? (
                  <button
                    disabled={cash < lot.priceMin}
                    onClick={() => onBuy(lot)}
                    className="bg-till text-bone font-display text-lg tracking-wide px-5 py-2 rounded-sm shadow-stack active:scale-95 transition-transform disabled:opacity-40 disabled:active:scale-100"
                  >
                    BUY
                  </button>
                ) : (
                  <span className="font-mono text-xs text-stamp uppercase tracking-wide">
                    Locked — {lot.unlockLabel}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
