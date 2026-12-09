import { motion } from 'motion/react'

const spring = { type: 'spring', stiffness: 120, damping: 18 }

// Rises in the first time it scrolls into view. `delay` staggers siblings.
function Reveal({ as = 'div', delay = 0, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px' }}
      transition={{ ...spring, delay }}
      {...props}
    />
  )
}

export default Reveal
