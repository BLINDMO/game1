import type { PlayerState } from '../../lib/types'
import { repTier, RESPEC_COST, SPECIALIZATION_UNLOCK_REP_INDEX } from '../../lib/economy'
import { SPECIALIZATIONS } from '../../data/specializations'
import { categoryIcon } from '../../data/items'

interface ReputationProps {
  player: PlayerState
  onChoose: (category: PlayerState['specialization']) => void
  onRespec: () => void
}

const MILESTONES = [
  { label: 'I', desc: 'Thrift Grab Bags — where every hustler starts.' },
  { label: 'II', desc: 'Pick a specialization. Estate Sale Lots come into view.' },
  { label: 'III', desc: 'Hire idle scouts. Storage Unit Auctions unlock.' },
  { label: 'IV', desc: 'Private Collector Sell-offs — invite only.' },
  { label: 'V', desc: 'Warehouse Liquidation. The grail chase, endgame.' },
]

export default function Reputation({ player, onChoose, onRespec }: ReputationProps) {
  const rep = repTier(player.repXP)
  const canPick = rep.index >= SPECIALIZATION_UNLOCK_REP_INDEX

  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="font-display text-3xl mb-1 tracking-wide">REPUTATION</h1>
      <p className="font-mono text-xs text-ink/60 mb-4">Tier {rep.label} · {player.repXP} XP{rep.next ? ` · ${rep.next - player.repXP} to next` : ' · max tier'}</p>

      <div className="paper-card divide-y divide-ink/10 mb-6">
        {MILESTONES.map((m, i) => (
          <div key={m.label} className={`flex gap-3 px-4 py-3 ${i <= rep.index ? '' : 'opacity-50'}`}>
            <span className="font-display text-xl w-8 shrink-0" style={{ color: i <= rep.index ? '#C6A15B' : '#1F2421' }}>{m.label}</span>
            <span className="font-body text-sm">{m.desc}</span>
          </div>
        ))}
      </div>

      <p className="font-display text-xl mb-2 tracking-wide">SPECIALIZATION</p>
      {!canPick && (
        <div className="paper-card p-4">
          <p className="font-mono text-sm text-ink/60">Locked — reach Reputation II to pick a specialty.</p>
        </div>
      )}

      {canPick && !player.specialization && (
        <div className="grid grid-cols-2 gap-3">
          {SPECIALIZATIONS.map((s) => (
            <button
              key={s.category}
              onClick={() => onChoose(s.category)}
              className="paper-card p-3 text-left active:scale-95 transition-transform"
            >
              <div className="text-3xl mb-1">{categoryIcon(s.category)}</div>
              <p className="font-body text-sm font-semibold leading-tight">{s.category}</p>
            </button>
          ))}
        </div>
      )}

      {canPick && player.specialization && (
        <div className="paper-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-4xl">{categoryIcon(player.specialization)}</div>
            <div>
              <p className="font-display text-xl tracking-wide">{player.specialization.toUpperCase()}</p>
              <p className="font-mono text-xs text-ink/50">Your rolls lean this way now</p>
            </div>
          </div>
          <p className="font-body text-sm text-ink/70 mb-3">
            {SPECIALIZATIONS.find((s) => s.category === player.specialization)?.blurb}
          </p>
          <button
            onClick={onRespec}
            disabled={player.cash < RESPEC_COST}
            className="w-full bg-bone border-2 border-stamp text-stamp font-display text-lg tracking-wide py-2 rounded-sm active:scale-95 transition-transform disabled:opacity-40"
          >
            RESPEC — ${RESPEC_COST}
          </button>
        </div>
      )}
    </div>
  )
}
