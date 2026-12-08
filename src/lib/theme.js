// Light or dark theme. Until someone picks one with the toggle, the site follows the system setting.
// index.html applies the same rule before the first paint, so pages never flash the wrong theme.
const STORAGE_KEY = 'seatly:theme'
const listeners = new Set()

const systemQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

function storedTheme() {
  const value = localStorage.getItem(STORAGE_KEY)
  return value === 'light' || value === 'dark' ? value : null
}

export function currentTheme() {
  return storedTheme() ?? (systemQuery().matches ? 'dark' : 'light')
}

function apply() {
  document.documentElement.dataset.theme = currentTheme()
  listeners.forEach((listener) => listener())
}

// With an `origin` element, the new theme spreads across the page in a circle that starts there.
// Browsers without view transitions, and people who prefer reduced motion, get an instant switch.
export function setTheme(theme, origin) {
  const change = () => {
    localStorage.setItem(STORAGE_KEY, theme)
    apply()
  }
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!origin || !document.startViewTransition || reduceMotion) {
    change()
    return
  }

  const box = origin.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const root = document.documentElement
  root.dataset.themeSwitching = ''

  const transition = document.startViewTransition(change)
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    // The browser may skip the animation (hidden tab, quick second click); the theme still changes.
    .catch(() => {})
  transition.finished.finally(() => delete root.dataset.themeSwitching)
}

export function subscribeToTheme(listener) {
  const query = systemQuery()
  const onSystemChange = () => {
    if (!storedTheme()) apply()
  }
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) apply()
  }
  listeners.add(listener)
  query.addEventListener('change', onSystemChange)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    query.removeEventListener('change', onSystemChange)
    window.removeEventListener('storage', onStorage)
  }
}
