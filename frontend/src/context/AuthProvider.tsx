import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { API_ROUTES } from '../constants/app'
import { api, ApiError } from '../lib/api'
import type { AuthUser } from '../types'
import { AuthContext } from './authContext'

interface AuthProviderProps {
  children: ReactNode
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await api.get<{ user: AuthUser }>(API_ROUTES.auth.me)
        setUser(response.user)
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) {
          console.error(error)
        }
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    void loadUser()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<{ user: AuthUser }>(API_ROUTES.auth.login, {
      email,
      password
    })
    setUser(response.user)
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const response = await api.post<{ user: AuthUser }>(API_ROUTES.auth.register, {
      name,
      email,
      password
    })
    setUser(response.user)
  }, [])

  const logout = useCallback(async () => {
    await api.post(API_ROUTES.auth.logout)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
