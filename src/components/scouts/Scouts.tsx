import type { PlayerState, ScoutOffer } from '../../lib/types'
import { fmtMoney, MAX_SCOUTS, repTier, SCOUT_HIRE_COSTS, SCOUTS_UNLOCK_REP_INDEX } from '../../lib/economy'

interface ScoutsProps {
  player: PlayerState
  onHire: () => void
  onApprove: (offer: ScoutOffer) => void
  onPass: (offer: ScoutOffer) => void
}

export default function Scouts({ player, onHire, onApprove, onPass }: ScoutsProps) {
  const rep = repTier(player.repXP)
  const unlocked = rep.index >= SCOUTS_UNLOCK_REP_INDEX
  const nextCost = SCOUT_HIRE_COSTS[player.scoutCount]

  if (!unlocked) {
    return (
      <div className="px-4 pt-6 pb-4">
        <h1 className="font-display text-3xl mb-4 tracking-wide">SCOUTS</h1>
        <div className="paper-card p-4">
          <p className="font-mono text-sm text-ink/60">Locked — reach Reputation III to hire idle scouts who work deals while you're away.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="font-display text-3xl mb-1 tracking-wide">SCOUTS</h1>
      <p className="font-mono text-xs text-ink/60 mb-4">{player.scoutCount} hired — they text deal offers while you're gone</p>

      {player.pendingOffers.length > 0 && (
        <div className="flex flex-col gap-3 mb-6">
          {player.pendingOffers.map((offer, i) => (
            <div key={offer.id} style={{ transform: `rotate(${i % 2 === 0 ? -1.2 : 1.2}deg)` }} className="paper-card p-3">
              <p className="font-body text-sm mb-2">✉ Scout: "{offer.message}"</p>
              <div className="flex gap-2">
                <button
                  onClick={() => onApprove(offer)}
                  disabled={player.cash < offer.price}
                  className="flex-1 bg-till text-bone font-display text-base tracking-wide py-2 rounded-sm shadow-stack active:scale-95 transition-transform disabled:opacity-40"
                >
                  APPROVE
                </button>
                <button
                  onClick={() => onPass(offer)}
                  className="flex-1 bg-bone border-2 border-ink text-ink font-display text-base tracking-wide py-2 rounded-sm active:scale-95 transition-transform"
                >
                  PASS
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="paper-card divide-y divide-ink/10 mb-4">
        {player.scoutTraits.length === 0 && (
          <p className="p-4 font-mono text-sm text-ink/50">No scouts hired yet.</p>
        )}
        {player.scoutTraits.map((trait, i) => (
          <div key={i} className="px-4 py-3">
            <p className="font-body text-sm font-medium">Scout #{i + 1}</p>
            <p className="font-mono text-xs text-ink/50">{trait}</p>
          </div>
        ))}
      </div>

      {player.scoutCount < MAX_SCOUTS ? (
        <button
          onClick={onHire}
          disabled={player.cash < nextCost}
          className="w-full bg-till text-bone font-display text-lg tracking-wide py-3 rounded-sm shadow-stack active:scale-95 transition-transform disabled:opacity-40"
        >
          HIRE SCOUT — {fmtMoney(nextCost)}
        </button>
      ) : (
        <p className="text-center font-mono text-xs text-ink/50">Max scouts hired.</p>
      )}
    </div>
  )
}
