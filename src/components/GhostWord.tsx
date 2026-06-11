import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

type GhostWordProps = {
  word: string
  /** Positioning classes on the absolute wrapper */
  className?: string
  /** Horizontal drift range as the section scrolls past */
  drift?: [string, string]
  outlineClass?: string
}

/**
 * Giant outlined word floating behind a section, scrubbed by scroll —
 * it drifts horizontally tied to scroll progress (parallax storytelling).
 */
export default function GhostWord({
  word,
  className = '',
  drift = ['8%', '-14%'],
  outlineClass = 'text-outline',
}: GhostWordProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const x = useTransform(scrollYProgress, [0, 1], drift)
  const opacity = useTransform(scrollYProgress, [0, 0.35, 0.65, 1], [0, 0.14, 0.14, 0])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute overflow-hidden ${className}`}
    >
      <motion.span
        style={{ x, opacity }}
        className={`ghost-word block text-[clamp(6rem,18vw,16rem)] ${outlineClass}`}
      >
        {word}
      </motion.span>
    </div>
  )
}
