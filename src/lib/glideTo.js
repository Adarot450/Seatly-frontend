import { animate } from 'motion/react'

// An eased scroll that gives way as soon as the visitor scrolls themselves. Instant with reduced motion.
export function glideTo(top) {
  const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' })
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    jump(top)
    return () => {}
  }
  const controls = animate(window.scrollY, top, { duration: 0.9, ease: [0.65, 0, 0.35, 1], onUpdate: jump })
  const stop = () => controls.stop()
  window.addEventListener('wheel', stop, { once: true, passive: true })
  window.addEventListener('touchstart', stop, { once: true, passive: true })
  return stop
}
