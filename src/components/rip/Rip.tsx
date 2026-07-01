import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Envelope from './Envelope'
import StampReveal from './StampReveal'
import { openLot, fmtMoney, type PityState } from '../../lib/economy'
import type { Category, LotTier, RolledItem } from '../../lib/types'

export interface RipOutcome {
  items: RolledItem[]
  decisions: ('kept' | 'flipped')[]
  finalPity: PityState
  lotPrice: number
}

interface RipProps {
  lot: LotTier
  lotPrice: number
  pity: PityState
  specialization: Category | null
  onFinish: (outcome: RipOutcome) => void
}

export default function Rip({ lot, lotPrice, pity, specialization, onFinish }: RipProps) {
  const rolled = useMemo(() => openLot(lot, lotPrice, pity, specialization), [lot, lotPrice, pity, specialization])
  const [itemIndex, setItemIndex] = useState(0)
  const [phase, setPhase] = useState<'envelope' | 'reveal'>('envelope')
  const [decisions, setDecisions] = useState<('kept' | 'flipped')[]>([])

  const done = itemIndex >= rolled.items.length
  const current = !done ? rolled.items[itemIndex] : null

  function decide(kind: 'kept' | 'flipped') {
    const next = [...decisions, kind]
    setDecisions(next)
    setItemIndex((i) => i + 1)
    setPhase('envelope')
  }

  if (done) {
    const flippedTotal = rolled.items.reduce((s, it, i) => (decisions[i] === 'flipped' ? s + it.value : s), 0)
    const keptCount = decisions.filter((d) => d === 'kept').length
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center"
      >
        <p className="font-display text-3xl mb-2">RIP COMPLETE</p>
        <p className="font-mono text-ink/70 mb-6">{lot.name} — {fmtMoney(lotPrice)} spent</p>
        <div className="paper-card w-full max-w-xs p-5 mb-6">
          <div className="flex justify-between font-mono text-sm mb-2">
            <span>Items pulled</span><span>{rolled.items.length}</span>
          </div>
          <div className="flex justify-between font-mono text-sm mb-2">
            <span>Filed to Shelf</span><span>{keptCount}</span>
          </div>
          <div className="flex justify-between font-mono text-base font-semibold text-till-dark border-t border-ink/15 pt-2 mt-2">
            <span>Cash from flips</span><span>{fmtMoney(flippedTotal)}</span>
          </div>
        </div>
        <button
          onClick={() => onFinish({ items: rolled.items, decisions, finalPity: rolled.finalPity, lotPrice })}
          className="bg-till text-bone font-display text-xl tracking-wide px-10 py-3 rounded-sm shadow-stack active:scale-95 transition-transform"
        >
          DONE
        </button>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-6">
      <p className="font-mono text-xs text-ink/50 mb-4 tracking-wide">
        ITEM {itemIndex + 1} / {rolled.items.length}
      </p>
      <AnimatePresence mode="wait">
        {phase === 'envelope' && current && (
          <motion.div key={`env-${itemIndex}`} exit={{ opacity: 0 }}>
            <Envelope onTorn={() => setPhase('reveal')} />
          </motion.div>
        )}
        {phase === 'reveal' && current && (
          <motion.div key={`rev-${itemIndex}`}>
            <StampReveal item={current} onFile={() => decide('kept')} onFlip={() => decide('flipped')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
