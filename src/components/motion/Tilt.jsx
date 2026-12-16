import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

const spring = { type: 'spring', stiffness: 220, damping: 22 }
const flat = { rotateX: 0, rotateY: 0 }

// Leans toward a mouse pointer and lifts a little. Touch and reduced motion stay flat.
function Tilt({ children, className = '', max = 7 }) {
  const reduced = useReducedMotion()
  const [lean, setLean] = useState(flat)

  const move = (event) => {
    if (reduced || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    setLean({ rotateX: -2 * max * y, rotateY: 2 * max * x })
  }

  return (
    <motion.div
      onPointerMove={move}
      onPointerLeave={() => setLean(flat)}
      whileHover={{ y: -8 }}
      initial={{ ...flat, transformPerspective: 900 }}
      animate={{ ...lean, transformPerspective: 900 }}
      transition={spring}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default Tilt
