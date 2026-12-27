import { createContext, useContext, useEffect, useState } from 'react'
import { getCurrentAdmin, loginAdmin, logoutAdmin, detectBackend, getBackendMode } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('detecting')

  useEffect(() => {
    let active = true
    ;(async () => {
      const m = await detectBackend()
      const current = await getCurrentAdmin()
      if (active) {
        setMode(m)
        setUser(current)
        setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  const signIn = async (email, password) => {
    const u = await loginAdmin(email, password)
    setMode(getBackendMode())
    setUser(u)
    return u
  }

  const signOut = () => {
    logoutAdmin()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, mode, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
