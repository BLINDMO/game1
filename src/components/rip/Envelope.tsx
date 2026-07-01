import { motion } from 'motion/react'
import { useState } from 'react'

interface EnvelopeProps {
  onTorn: () => void
}

const jagged = 'polygon(0% 0%, 100% 0%, 100% 88%, 96% 92%, 91% 87%, 86% 93%, 81% 88%, 76% 94%, 71% 87%, 66% 92%, 61% 88%, 56% 94%, 51% 87%, 46% 93%, 41% 88%, 36% 94%, 31% 87%, 26% 92%, 21% 88%, 16% 93%, 11% 87%, 6% 92%, 0% 88%)'

export default function Envelope({ onTorn }: EnvelopeProps) {
  const [tearing, setTearing] = useState(false)

  function handleTear() {
    if (tearing) return
    setTearing(true)
    setTimeout(onTorn, 380)
  }

  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0, y: 30 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="relative w-64 h-80 mx-auto"
    >
      <div className="absolute inset-0 rounded-sm bg-kraft-dark shadow-stack-lg" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-24 bg-[#8a6b3a] rotate-45 opacity-70" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-1 bg-[#8a6b3a] rotate-45 opacity-70" />
      <motion.button
        onClick={handleTear}
        animate={tearing ? { y: -340, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.38, ease: 'easeIn' }}
        style={{ clipPath: jagged }}
        className="absolute inset-x-0 top-0 h-[92%] bg-kraft flex items-start justify-center pt-6 cursor-pointer border-0"
        aria-label="Tear open the lot"
      >
        <span className="font-display text-2xl tracking-wide text-ink/70">
          {tearing ? '' : 'TAP TO TEAR'}
        </span>
      </motion.button>
      <div className="absolute inset-x-6 bottom-6 border-t border-dashed border-ink/30" />
    </motion.div>
  )
}
