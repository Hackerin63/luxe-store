import { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

// ── helpers ────────────────────────────────────────────────────────────────────
const API = '/api'

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('luxe_token')
  const res = await fetch(API + path, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  // Re-hydrate session on mount
  useEffect(() => {
    const token = localStorage.getItem('luxe_token')
    if (!token) { setLoading(false); return }

    apiFetch('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => localStorage.removeItem('luxe_token'))
      .finally(() => setLoading(false))
  }, [])

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      localStorage.setItem('luxe_token', data.token)
      setUser(data.user)
      toast.success(`Welcome back, ${data.user.name}!`)
      return { ok: true }
    } catch (err) {
      toast.error(err.message || 'Login failed')
      return { ok: false }
    }
  }

  // ── Register ───────────────────────────────────────────────────────────────
  const register = async (name, email, password) => {
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      })
      localStorage.setItem('luxe_token', data.token)
      setUser(data.user)
      toast.success('Account created!')
      return { ok: true }
    } catch (err) {
      toast.error(err.message || 'Registration failed')
      return { ok: false }
    }
  }

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('luxe_token')
    setUser(null)
    toast('Logged out', { icon: '👋' })
  }

  // ── Update profile ─────────────────────────────────────────────────────────
  const updateProfile = async (body) => {
    try {
      const data = await apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(body) })
      setUser(data.user)
      toast.success('Profile updated')
      return { ok: true }
    } catch (err) {
      toast.error(err.message)
      return { ok: false }
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
export { apiFetch }
