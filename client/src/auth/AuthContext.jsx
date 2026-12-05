import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchConfig, fetchCurrentUser, loginUser, logoutUser } from '../api/auth'

const AuthContext = createContext(null)
const fallbackZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeZone, setTimeZone] = useState(fallbackZone)

  // On page load: restore the session (GET /api/auth/me) and read the campus time zone.
  useEffect(() => {
    fetchCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))

    fetchConfig()
      .then((config) => {
        if (config?.campus_time_zone) setTimeZone(config.campus_time_zone)
      })
      .catch(() => {})
  }, [])

  const login = useCallback(async (email, password) => {
    const loggedIn = await loginUser(email, password)
    setUser(loggedIn)
    return loggedIn
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } catch {
      // The session may already be gone; either way we sign out locally.
    }
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, timeZone, login, logout }),
    [user, loading, timeZone, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
