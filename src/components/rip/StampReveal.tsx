import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import type { RolledItem } from '../../lib/types'
import { RARITY_INFO } from '../../data/rarityTables'
import { categoryIcon } from '../../data/items'
import { fmtMoney } from '../../lib/economy'
import { useReducedMotion } from '../../lib/useReducedMotion'

interface StampRevealProps {
  item: RolledItem
  onFile: () => void
  onFlip: () => void
}

export default function StampReveal({ item, onFile, onFlip }: StampRevealProps) {
  const [stamped, setStamped] = useState(false)
  const reduced = useReducedMotion()
  const info = RARITY_INFO[item.rarity]
  const spotlight = info.spotlight && !reduced
  const fired = useRef(false)

  useEffect(() => {
    const delay = reduced ? 0 : item.rarity === 'Rare' ? 500 : 250
    const t = setTimeout(() => setStamped(true), delay)
    return () => clearTimeout(t)
  }, [item.id, reduced])

  useEffect(() => {
    if (!stamped || fired.current) return
    fired.current = true
    if ((item.rarity === 'Legendary' || item.rarity === 'Grail') && !reduced) {
      confetti({
        particleCount: item.rarity === 'Grail' ? 160 : 100,
        spread: 80,
        origin: { y: 0.45 },
        colors: ['#C6A15B', '#F1EAD9', '#1F2421'],
      })
      if (navigator.vibrate) navigator.vibrate(item.rarity === 'Grail' ? [40, 60, 40, 60, 120] : [40, 60, 80])
    }
  }, [stamped, item.rarity, reduced])

  const dim = (item.rarity === 'Rare' || spotlight) && stamped

  return (
    <div className="relative flex flex-col items-center">
      {dim && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: spotlight ? 0.82 : 0.35 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 bg-black -z-10"
        />
      )}
      <motion.div
        initial={reduced ? false : { y: 60, opacity: 0, rotate: -6 }}
        animate={{
          y: 0,
          opacity: 1,
          rotate: -2,
          scale: spotlight && stamped ? 1.08 : 1,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className="relative w-64 bg-bone p-4 pb-8 shadow-stack-lg"
        data-testid="polaroid"
      >
        <div className="relative h-40 flex items-center justify-center bg-kraft/30 text-7xl overflow-hidden">
          {categoryIcon(item.category)}
          {spotlight && stamped && (
            <div className="absolute inset-0 foil-shimmer animate-shimmer pointer-events-none" />
          )}
        </div>
        <div className="mt-3 text-center">
          <p className="font-display text-xl leading-none">{item.name}</p>
          <p className="font-body text-xs text-ink/60 mt-1">{item.category}</p>
        </div>

        {stamped && (
          <motion.div
            initial={{ scale: 3, opacity: 0, rotate: -18 }}
            animate={{ scale: 1, opacity: 1, rotate: -12 }}
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 14 }}
            className={`absolute top-2 right-[-8px] border-4 rounded px-3 py-1 font-display text-lg tracking-widest select-none ${
              item.rarity === 'Junk' || item.rarity === 'Common' ? 'animate-shake' : ''
            }`}
            style={{ color: info.stampColor, borderColor: info.stampColor }}
          >
            {item.rarity.toUpperCase()}
          </motion.div>
        )}
      </motion.div>

      {stamped && (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.15 }}
          className="mt-5 w-full max-w-xs"
        >
          <p className="text-center font-mono text-sm text-ink/70 mb-1">{item.flavor}</p>
          <p className="text-center font-mono text-2xl font-semibold text-till-dark mb-4">{fmtMoney(item.value)}</p>
          <div className="flex gap-3">
            <button
              onClick={onFlip}
              className="flex-1 bg-till text-bone font-display text-lg tracking-wide py-3 rounded-sm shadow-stack active:scale-95 transition-transform"
            >
              FLIP — {fmtMoney(item.value)}
            </button>
            <button
              onClick={onFile}
              className="flex-1 bg-bone border-2 border-ink text-ink font-display text-lg tracking-wide py-3 rounded-sm shadow-stack active:scale-95 transition-transform"
            >
              FILE IT
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
