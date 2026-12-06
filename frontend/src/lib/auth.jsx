import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from '@/lib/api'

const AuthContext = createContext(null)

// Keeps track of the logged in user for the whole app
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))

  // If we already have a token from a previous visit, load the user it belongs to
  useEffect(() => {
    if (!getToken()) return
    api('/me')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  // `data` is the {token, user} response from /api/login or /api/register
  function login(data) {
    setToken(data.token)
    setUser(data.user)
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  return <AuthContext value={{ user, setUser, loading, login, logout }}>{children}</AuthContext>
}

export function useAuth() {
  return useContext(AuthContext)
}
