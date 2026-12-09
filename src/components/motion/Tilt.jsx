import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

const spring = { stiffness: 220, damping: 22 }

// Leans toward a mouse pointer and lifts a little. Touch and reduced motion stay flat.
function Tilt({ children, className = '', max = 7 }) {
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [max, -max]), spring)
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-max, max]), spring)

  const move = (event) => {
    if (reduced || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - box.left) / box.width - 0.5)
    y.set((event.clientY - box.top) / box.height - 0.5)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      onPointerMove={move}
      onPointerLeave={leave}
      whileHover={{ y: -8 }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default Tilt
