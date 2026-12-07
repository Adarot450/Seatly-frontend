import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ToastViewport from '../components/ui/ToastViewport.jsx'
import { ToastContext } from './toastContext.js'

const DURATION_MS = { success: 4000, info: 4000, error: 7000 }

let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (type, message, { title } = {}) => {
      const id = nextId++
      setToasts((current) => [...current, { id, type, title, message }])
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DURATION_MS[type] ?? DURATION_MS.info),
      )
      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => clearTimeout(timer))
  }, [])

  const value = useMemo(
    () => ({
      success: (message, options) => show('success', message, options),
      error: (message, options) => show('error', message, options),
      info: (message, options) => show('info', message, options),
      dismiss,
    }),
    [show, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}
