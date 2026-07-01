import type { InventoryItem, PlayerState, ScoutOffer, Transaction } from '../../lib/types'
import { fmtMoney, netWorth, repTier } from '../../lib/economy'

interface CounterProps {
  player: PlayerState
  kept: InventoryItem[]
  transactions: Transaction[]
  onApprove: (offer: ScoutOffer) => void
  onPass: (offer: ScoutOffer) => void
}

export default function Counter({ player, kept, transactions, onApprove, onPass }: CounterProps) {
  const nw = netWorth(player, kept)
  const rep = repTier(player.repXP)
  const recent = transactions.slice(0, 8)

  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="font-display text-3xl mb-4 tracking-wide">THE COUNTER</h1>

      <div className="paper-card p-4">
        <LedgerRow label="CASH ON HAND" value={fmtMoney(player.cash)} />
        <LedgerRow label="NET WORTH" value={fmtMoney(nw)} emphasize />
        <div className="flex items-center justify-between py-2">
          <span className="font-mono text-sm text-ink/70">REPUTATION</span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm">{rep.label}</span>
            <div className="w-20 h-2 bg-ink/10 rounded-full overflow-hidden">
              <div className="h-full bg-brass" style={{ width: `${Math.round(rep.progress * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>

      {player.pendingOffers.length > 0 && (
        <div className="mt-6 flex flex-col gap-3">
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

      <p className="font-display text-xl mt-6 mb-2 tracking-wide">RECENT LEDGER</p>
      <div className="paper-card divide-y divide-ink/10">
        {recent.length === 0 && (
          <p className="p-4 font-mono text-sm text-ink/50">No activity yet — go buy a lot on The Board.</p>
        )}
        {recent.map((t) => (
          <div key={t.id} className="flex items-center justify-between px-4 py-2.5">
            <span className="font-body text-sm">{t.label}</span>
            <span className={`font-mono text-sm ${t.amount >= 0 ? 'text-till-dark' : 'text-stamp'}`}>
              {t.amount >= 0 ? '+' : ''}{fmtMoney(t.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function LedgerRow({ label, value, emphasize }: { label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-ink/10 last:border-0">
      <span className="font-mono text-sm text-ink/70">{label}</span>
      <span className={`font-mono ${emphasize ? 'text-lg font-semibold text-till-dark' : 'text-base'}`}>{value}</span>
    </div>
  )
}
