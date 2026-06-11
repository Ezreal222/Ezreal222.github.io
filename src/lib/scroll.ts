import type Lenis from 'lenis'

let lenis: Lenis | null = null

export function setLenis(instance: Lenis | null) {
  lenis = instance
}

/** Programmatic scroll that respects Lenis inertia. Falls back to native. */
export function scrollToId(id: string, offset = -72) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) {
    lenis.scrollTo(target, {
      offset,
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })
  } else {
    target.scrollIntoView({ behavior: 'smooth' })
  }
}
