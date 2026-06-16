import { createContext, useContext, useEffect, useState } from 'react'
import api, { tokenStore } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount, restore the session from a stored token.
  useEffect(() => {
    const token = tokenStore.get()
    if (!token) {
      setLoading(false)
      return
    }
    api
      .get('/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const { data } = await api.post('/login', { email, password, device_name: 'web' })
    tokenStore.set(data.token)
    setUser(data.user)
    return data.user
  }

  async function logout() {
    try {
      await api.post('/logout')
    } catch {
      /* ignore network errors on logout */
    }
    tokenStore.clear()
    setUser(null)
  }

  const role = user?.role_slug || user?.role?.slug

  const value = {
    user,
    role,
    loading,
    login,
    logout,
    isAdmin: role === 'admin',
    isManager: role === 'project_manager',
    isEmployee: role === 'employee',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
