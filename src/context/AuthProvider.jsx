import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { AuthContext } from './authContext.js'

const STORAGE_KEY = 'seatly.auth'

function isExpired(session) {
  return !session?.expiresAt || new Date(session.expiresAt).getTime() <= Date.now()
}

function readStoredSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return session?.token && !isExpired(session) ? session : null
  } catch {
    return null
  }
}

function writeStoredSession(session) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {}
}

export function AuthProvider({ children }) {
  const [restoredSession] = useState(readStoredSession)
  const [session, setSession] = useState(restoredSession)

  const applySession = useCallback((next) => {
    writeStoredSession(next)
    setSession(next)
  }, [])

  const logout = useCallback(() => applySession(null), [applySession])

  const expireSession = useCallback((rejectedToken) => {
    setSession((current) => {
      if (current?.token !== rejectedToken) return current
      writeStoredSession(null)
      return null
    })
  }, [])

  const restoredToken = restoredSession?.token
  useEffect(() => {
    if (!restoredToken) return undefined
    const controller = new AbortController()
    const updateIfCurrent = (makeNext) =>
      setSession((current) => {
        if (current?.token !== restoredToken) return current
        const next = makeNext(current)
        writeStoredSession(next)
        return next
      })

    apiRequest('/auth/profile', { token: restoredToken, signal: controller.signal })
      .then((user) => updateIfCurrent((current) => ({ ...current, user })))
      .catch((error) => {
        if (error.status === 401) expireSession(restoredToken)
      })
    return () => controller.abort()
  }, [restoredToken, expireSession])

  const login = useCallback(
    async (credentials) => {
      const result = await apiRequest('/auth/login', { method: 'POST', body: credentials })
      applySession(result)
      return result.user
    },
    [applySession],
  )

  const register = useCallback(
    async (account) => {
      const result = await apiRequest('/auth/register', { method: 'POST', body: account })
      applySession(result)
      return result.user
    },
    [applySession],
  )

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session),
      login,
      register,
      logout,
      expireSession,
    }),
    [session, login, register, logout, expireSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
