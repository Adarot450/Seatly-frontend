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

export function setTheme(theme) {
  localStorage.setItem(STORAGE_KEY, theme)
  apply()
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
