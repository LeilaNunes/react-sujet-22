import { useContext } from 'react'
import type { UserDto } from '../../api/types'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider')
  return context
}

export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}
