import { useEffect, useState } from 'react'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Counts from 0 up to `target` with an ease-out curve; jumps straight there when motion is reduced.
export function useCountUp(target, duration = 900) {
  const [reduced] = useState(prefersReducedMotion)
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (reduced) return undefined
    let frame
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      setValue(target * (1 - (1 - progress) ** 3))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, reduced])

  return reduced ? target : value
}

// Chart series draw in once on first load, then update in place when their data changes.
export function useEntranceAnimation() {
  const [isAnimationActive, setIsAnimationActive] = useState(() => !prefersReducedMotion())
  return { isAnimationActive, onAnimationEnd: () => setIsAnimationActive(false) }
}
