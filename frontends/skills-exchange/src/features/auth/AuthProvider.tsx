import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api as defaultApi, type Api } from '../../api'
import type { UserDto } from '../../api/types'
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext'

interface AuthState {
  status: AuthStatus
  user: UserDto | null
  sessionExpired: boolean
}

const LOADING: AuthState = { status: 'loading', user: null, sessionExpired: false }
const ANONYMOUS: AuthState = { status: 'anonymous', user: null, sessionExpired: false }

export interface AuthProviderProps {
  children: ReactNode
  api?: Api
}

export function AuthProvider({ children, api = defaultApi }: AuthProviderProps) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<AuthState>(LOADING)

  useEffect(() => {
    let active = true
    api.auth
      .restore()
      .then((user) => {
        if (active) setState(user ? { status: 'authenticated', user, sessionExpired: false } : ANONYMOUS)
      })
      .catch(() => {
        if (active) setState(ANONYMOUS)
      })
    const stopListening = api.auth.onSessionExpired(() => {
      queryClient.clear()
      setState({ status: 'anonymous', user: null, sessionExpired: true })
    })
    return () => {
      active = false
      stopListening()
    }
  }, [api, queryClient])

  const login = useCallback(
    async (email: string, password: string) => {
      const user = await api.auth.login(email, password)
      setState({ status: 'authenticated', user, sessionExpired: false })
    },
    [api],
  )

  const logout = useCallback(() => {
    api.auth.logout()
    queryClient.clear()
    setState(ANONYMOUS)
  }, [api, queryClient])

  const value = useMemo<AuthContextValue>(() => ({ ...state, login, logout }), [state, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
