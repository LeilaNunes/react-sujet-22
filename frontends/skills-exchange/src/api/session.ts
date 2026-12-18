import type { Tokens } from './types'

const REFRESH_TOKEN_KEY = 'skills-exchange.refresh-token'

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export interface Session {
  accessToken(): string | null
  refreshToken(): string | null
  expiresWithin(ms: number): boolean
  save(tokens: Tokens): void
  clear(): void
  onExpired(listener: () => void): () => void
  notifyExpired(): void
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

export function createSession(
  storage: StorageLike | null = defaultStorage(),
  now: () => number = Date.now,
): Session {
  let accessToken: string | null = null
  let expiresAt = 0
  let refreshToken: string | null = readRefreshToken()
  const listeners = new Set<() => void>()

  function readRefreshToken(): string | null {
    try {
      return storage?.getItem(REFRESH_TOKEN_KEY) ?? null
    } catch {
      return null
    }
  }

  function persistRefreshToken(value: string | null) {
    try {
      if (value) storage?.setItem(REFRESH_TOKEN_KEY, value)
      else storage?.removeItem(REFRESH_TOKEN_KEY)
    } catch {
      return
    }
  }

  return {
    accessToken: () => accessToken,
    refreshToken: () => refreshToken,
    expiresWithin: (ms) => accessToken === null || expiresAt - now() <= ms,
    save(tokens) {
      accessToken = tokens.accessToken
      refreshToken = tokens.refreshToken
      expiresAt = now() + tokens.expiresIn * 1000
      persistRefreshToken(refreshToken)
    },
    clear() {
      accessToken = null
      refreshToken = null
      expiresAt = 0
      persistRefreshToken(null)
    },
    onExpired(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    notifyExpired() {
      listeners.forEach((listener) => listener())
    },
  }
}

export const session = createSession()
