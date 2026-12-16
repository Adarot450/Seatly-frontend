import { useSyncExternalStore } from 'react'
import { currentTheme, setTheme, subscribeToTheme } from '../../lib/theme.js'
import Icon from './Icon.jsx'

const getServerSnapshot = () => 'light'

// The icon shows the theme you'd switch to: a moon by day, a sun by night.
function ThemeToggle({ className = '' }) {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, getServerSnapshot)
  const isDark = theme === 'dark'
  const iconMotion = 'absolute transition-[rotate,scale,opacity] duration-300 ease-out motion-reduce:transition-none'

  return (
    <button
      type="button"
      onClick={(event) => setTheme(isDark ? 'light' : 'dark', event.currentTarget)}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className={`relative inline-flex size-10 pointer-coarse:size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-outline-variant text-espresso transition-colors duration-[120ms] hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${className}`}
    >
      <Icon name="dark_mode" className={`${iconMotion} text-[20px] ${isDark ? '-rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
      <Icon name="light_mode" className={`${iconMotion} text-[20px] ${isDark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-50 opacity-0'}`} />
    </button>
  )
}

export default ThemeToggle
