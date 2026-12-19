import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '../services/api.js'
import { clearToken, getToken, setToken } from '../utils/tokenStorage.js'
import { AuthContext } from './authContext.js'

/**
 * Provides authentication state and actions to the whole app.
 * State: user, token, isAuthenticated, isLoading.
 * Actions: login, register, logout, fetchCurrentUser.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(() => getToken())
  const [isLoading, setIsLoading] = useState(true)

  const logout = useCallback(() => {
    clearToken()
    setTokenState(null)
    setUser(null)
  }, [])

  /**
   * Merge fresh profile fields (e.g. an updated name/email) into the cached
   * user so every consumer - the header, profile page, etc. - stays in sync
   * after a successful profile update.
   */
  const updateUser = useCallback((nextUser) => {
    setUser((current) => (current ? { ...current, ...nextUser } : nextUser))
  }, [])

  /**
   * Restore the session from a stored token. Clears state if the server
   * rejects the token (expired/invalid).
   */
  const fetchCurrentUser = useCallback(async () => {
    const storedToken = getToken()

    if (!storedToken) {
      setUser(null)
      setIsLoading(false)
      return null
    }

    try {
      const { data } = await api.get('/auth/me')
      setUser(data.data.user)
      return data.data.user
    } catch {
      // Token no longer valid - drop the stale authentication state.
      clearToken()
      setTokenState(null)
      setUser(null)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    const { user: loggedInUser, token: newToken } = data.data

    setToken(newToken)
    setTokenState(newToken)
    setUser(loggedInUser)

    return loggedInUser
  }, [])

  const register = useCallback(async (userData) => {
    const { data } = await api.post('/auth/register', userData)
    const { user: newUser, token: newToken } = data.data

    setToken(newToken)
    setTokenState(newToken)
    setUser(newUser)

    return newUser
  }, [])

  // Initialise once on mount. The ref guard prevents a duplicate /auth/me
  // request when React StrictMode re-runs effects in development.
  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current) {
      return
    }

    initializedRef.current = true
    fetchCurrentUser()
  }, [fetchCurrentUser])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      register,
      logout,
      updateUser,
      fetchCurrentUser,
    }),
    [
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      updateUser,
      fetchCurrentUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
