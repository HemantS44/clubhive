import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchConfig, fetchCurrentUser, loginUser, logoutUser, signupUser } from '../api/auth'

const AuthContext = createContext(null)
const fallbackZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeZone, setTimeZone] = useState(fallbackZone)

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

  const signup = useCallback(async (name, email, password) => {
    const created = await signupUser(name, email, password)
    setUser(created)
    return created
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } catch {
    }
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, timeZone, login, signup, logout }),
    [user, loading, timeZone, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
