import { describe, expect, it, vi } from 'vitest'
import { createSession } from './session'

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
}

const tokens = { accessToken: 'access-1', refreshToken: 'refresh-1', expiresIn: 900 }

describe('session', () => {
  it('ne persiste que le jeton de rafraîchissement, jamais le jeton d’accès', () => {
    const storage = memoryStorage()
    const session = createSession(storage)
    session.save(tokens)

    expect(session.accessToken()).toBe('access-1')
    expect([...storage.data.values()]).toEqual(['refresh-1'])
  })

  it('restaure le jeton de rafraîchissement au démarrage mais pas le jeton d’accès', () => {
    const storage = memoryStorage()
    createSession(storage).save(tokens)

    const restored = createSession(storage)
    expect(restored.refreshToken()).toBe('refresh-1')
    expect(restored.accessToken()).toBeNull()
    expect(restored.expiresWithin(0)).toBe(true)
  })

  it('calcule l’expiration à partir de expiresIn', () => {
    let now = 1_000_000
    const session = createSession(memoryStorage(), () => now)
    session.save(tokens)

    expect(session.expiresWithin(30_000)).toBe(false)
    now += 880_000
    expect(session.expiresWithin(30_000)).toBe(true)
    now += 20_000
    expect(session.expiresWithin(0)).toBe(true)
  })

  it('efface tout à la déconnexion', () => {
    const storage = memoryStorage()
    const session = createSession(storage)
    session.save(tokens)
    session.clear()

    expect(session.accessToken()).toBeNull()
    expect(session.refreshToken()).toBeNull()
    expect(storage.data.size).toBe(0)
  })

  it('prévient les abonnés quand la session expire, et permet de se désabonner', () => {
    const session = createSession(null)
    const listener = vi.fn()
    const unsubscribe = session.onExpired(listener)

    session.notifyExpired()
    unsubscribe()
    session.notifyExpired()

    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('fonctionne sans stockage disponible', () => {
    const session = createSession(null)
    session.save(tokens)
    expect(session.accessToken()).toBe('access-1')
  })
})
