import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

/**
 * Custom cursor: a precise dot + a spring-lagged ring.
 * The ring trails the dot with real physics (mass/stiffness/damping),
 * scales up over interactive elements, and inverts colors via
 * mix-blend-difference. Desktop-only; respects reduced motion.
 */
export default function Cursor() {
  // Decided once at mount — desktop pointer + motion allowed
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [hovering, setHovering] = useState(false)
  const [pressed, setPressed] = useState(false)

  const mx = useMotionValue(-100)
  const my = useMotionValue(-100)
  // Ring lags behind with spring physics — the "non-linear" follow
  const rx = useSpring(mx, { stiffness: 250, damping: 22, mass: 0.45 })
  const ry = useSpring(my, { stiffness: 250, damping: 22, mass: 0.45 })

  useEffect(() => {
    if (!enabled) return

    document.documentElement.classList.add('has-custom-cursor')

    const onMove = (e: MouseEvent) => {
      mx.set(e.clientX)
      my.set(e.clientY)
    }
    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      setHovering(Boolean(t.closest('a, button, [data-cursor="hover"]')))
    }
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
    }
  }, [enabled, mx, my])

  if (!enabled) return null

  return (
    <>
      {/* Exact-follow dot */}
      <motion.div
        aria-hidden="true"
        className="fixed left-0 top-0 z-[120] pointer-events-none"
        style={{ x: mx, y: my }}
      >
        <div className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal" />
      </motion.div>

      {/* Spring-lagged ring */}
      <motion.div
        aria-hidden="true"
        className="fixed left-0 top-0 z-[119] pointer-events-none mix-blend-difference"
        style={{ x: rx, y: ry }}
      >
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-white/0"
          animate={{
            width: hovering ? 56 : 32,
            height: hovering ? 56 : 32,
            scale: pressed ? 0.75 : 1,
            backgroundColor: hovering ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0)',
          }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        />
      </motion.div>
    </>
  )
}
