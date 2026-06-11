import { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'

const wrap = (min: number, max: number, v: number) => {
  const range = max - min
  return min + (((v - min) % range) + range) % range
}

type MarqueeProps = {
  items: string[]
  /** px-ish speed factor; negative reverses direction */
  baseVelocity?: number
  className?: string
  outlined?: boolean
}

/**
 * Velocity-aware marquee: drifts at a base speed, but scroll velocity
 * feeds back into both its speed AND its skew, and fast scrolling can
 * reverse its direction. Pure physics, no fixed timeline.
 */
export default function Marquee({
  items,
  baseVelocity = 2.2,
  className = '',
  outlined = true,
}: MarqueeProps) {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 380 })
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 4.5], {
    clamp: false,
  })
  // Scroll speed bends the strip — italic shear proportional to velocity
  const skewX = useTransform(smoothVelocity, [-1200, 1200], [-10, 10])

  const x = useTransform(baseX, v => `${wrap(-25, 0, v)}%`)
  const directionFactor = useRef(1)

  useAnimationFrame((_, delta) => {
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000)
    const vf = velocityFactor.get()
    if (vf < 0) directionFactor.current = -1
    else if (vf > 0) directionFactor.current = 1
    moveBy += directionFactor.current * moveBy * Math.abs(vf)
    baseX.set(baseX.get() + moveBy)
  })

  const strip = items.join('  ✦  ')

  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden whitespace-nowrap select-none pointer-events-none ${className}`}
    >
      <motion.div className="flex whitespace-nowrap" style={{ x, skewX }}>
        {[0, 1, 2, 3].map(i => (
          <span
            key={i}
            className={`ghost-word pr-10 text-[clamp(3rem,8vw,7rem)] tracking-tight ${
              outlined ? 'text-outline' : 'text-text-primary'
            }`}
          >
            {strip}&nbsp;&nbsp;✦&nbsp;&nbsp;
          </span>
        ))}
      </motion.div>
    </div>
  )
}
