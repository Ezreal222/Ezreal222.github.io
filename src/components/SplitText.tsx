import { motion, type Variants } from 'framer-motion'
import { useMemo } from 'react'

type SplitTextProps = {
  text: string
  className?: string
  /** Extra classes on each character */
  charClassName?: string
  /** Base delay before the first char */
  delay?: number
  /** Per-char stagger base; jitter is added on top */
  stagger?: number
  /** Animate on mount instead of on scroll into view */
  immediate?: boolean
}

/**
 * Splits text into characters and reveals them with a NON-uniform
 * stagger: each char's delay carries deterministic jitter, and chars
 * rise with rotation through an overflow-hidden clip. Words never break.
 */
export default function SplitText({
  text,
  className = '',
  charClassName = '',
  delay = 0,
  stagger = 0.032,
  immediate = false,
}: SplitTextProps) {
  const words = useMemo(() => text.split(' '), [text])

  const charVariants: Variants = {
    hidden: { y: '115%', rotate: 7, opacity: 0 },
    visible: (i: number) => ({
      y: '0%',
      rotate: 0,
      opacity: 1,
      transition: {
        // Non-linear stagger: base ramp + deterministic pseudo-random jitter
        delay: delay + i * stagger + ((i * 7) % 5) * 0.018 + ((i * 13) % 3) * 0.012,
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  }

  let charIndex = 0

  return (
    <motion.span
      className={className}
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : { whileInView: 'visible', viewport: { once: true, amount: 0.5 } })}
      aria-label={text}
      role="text"
    >
      {words.map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
          {Array.from(word).map(char => {
            const i = charIndex++
            return (
              <span key={i} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  custom={i}
                  variants={charVariants}
                  className={`inline-block will-change-transform ${charClassName}`}
                >
                  {char}
                </motion.span>
              </span>
            )
          })}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  )
}
