import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('trackback_user')
    return raw ? JSON.parse(raw) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('trackback_token')
    if (!token) {
      setLoading(false)
      return
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user)
        localStorage.setItem('trackback_user', JSON.stringify(res.data.user))
      })
      .catch(() => {
        localStorage.removeItem('trackback_token')
        localStorage.removeItem('trackback_user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  function login(token, user) {
    localStorage.setItem('trackback_token', token)
    localStorage.setItem('trackback_user', JSON.stringify(user))
    setUser(user)
  }

  function logout() {
    localStorage.removeItem('trackback_token')
    localStorage.removeItem('trackback_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
