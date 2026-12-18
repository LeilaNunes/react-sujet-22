import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './errors'
import { createHttpClient } from './http'
import { createSession, type Session } from './session'

type Handler = (url: string, init: RequestInit) => Response | Promise<Response>

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } })
}

function fakeFetch(handler: Handler) {
  const calls: { url: string; init: RequestInit }[] = []
  const impl = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    calls.push({ url: String(input), init })
    return handler(String(input), init)
  }) as unknown as typeof fetch
  return { impl, calls }
}

const authHeader = (init: RequestInit) => (init.headers as Record<string, string>).Authorization

let session: Session
let now: number

beforeEach(() => {
  now = 1_000_000
  session = createSession(null, () => now)
})

describe('client HTTP', () => {
  it('ajoute le jeton Bearer et sérialise le corps en JSON', async () => {
    session.save({ accessToken: 'tok', refreshToken: 'ref', expiresIn: 900 })
    const { impl, calls } = fakeFetch(() => json({ ok: true }))
    const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

    await client.post('/api/skills/requests', { body: { skillId: 's1' } })

    expect(authHeader(calls[0].init)).toBe('Bearer tok')
    expect(calls[0].init.body).toBe('{"skillId":"s1"}')
    expect((calls[0].init.headers as Record<string, string>)['Content-Type']).toBe('application/json')
  })

  it('construit la query string en ignorant les valeurs vides', async () => {
    const { impl, calls } = fakeFetch(() => json({}))
    const client = createHttpClient({ baseUrl: 'http://api', session, fetchImpl: impl })

    await client.get('/api/users', { query: { page: 0, size: 20, search: '', other: undefined } })

    expect(calls[0].url).toBe('http://api/api/users?page=0&size=20')
  })

  it('renvoie undefined sur une réponse 204', async () => {
    const { impl } = fakeFetch(() => new Response(null, { status: 204 }))
    const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

    await expect(client.delete('/api/users/1')).resolves.toBeUndefined()
  })

  it('convertit le format d’erreur de l’API en ApiError avec ses champs', async () => {
    const { impl } = fakeFetch(() =>
      json(
        { timestamp: 't', status: 400, code: 'VALIDATION_ERROR', message: 'Données invalides', path: '/api/users', fields: { email: 'invalide' } },
        400,
      ),
    )
    const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

    const error = await client.post('/api/users', { body: {} }).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, code: 'VALIDATION_ERROR', fields: { email: 'invalide' } })
  })

  it('produit une ApiError générique quand le corps d’erreur n’est pas du JSON', async () => {
    const { impl } = fakeFetch(() => new Response('<html>Bad gateway</html>', { status: 502 }))
    const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

    await expect(client.get('/api/x')).rejects.toMatchObject({ status: 502, code: 'HTTP_502' })
  })

  describe('rafraîchissement du jeton', () => {
    const refreshed = { accessToken: 'new-access', refreshToken: 'new-refresh', expiresIn: 900, user: {} }

    it('rafraîchit avant la requête quand le jeton d’accès est sur le point d’expirer', async () => {
      session.save({ accessToken: 'old', refreshToken: 'ref', expiresIn: 10 })
      const { impl, calls } = fakeFetch((url) => (url.endsWith('/api/auth/refresh') ? json(refreshed) : json({ ok: true })))
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

      await client.get('/api/skills/catalog')

      expect(calls.map((c) => c.url)).toEqual(['/api/auth/refresh', '/api/skills/catalog'])
      expect(JSON.parse(calls[0].init.body as string)).toEqual({ refreshToken: 'ref' })
      expect(authHeader(calls[0].init)).toBeUndefined()
      expect(authHeader(calls[1].init)).toBe('Bearer new-access')
      expect(session.refreshToken()).toBe('new-refresh')
    })

    it('ne lance qu’un seul rafraîchissement pour des requêtes simultanées', async () => {
      session.save({ accessToken: 'old', refreshToken: 'ref', expiresIn: 5 })
      const { impl, calls } = fakeFetch(async (url) => {
        if (url.endsWith('/api/auth/refresh')) {
          await Promise.resolve()
          return json(refreshed)
        }
        return json({ ok: true })
      })
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

      await Promise.all([client.get('/api/a'), client.get('/api/b'), client.get('/api/c')])

      expect(calls.filter((c) => c.url.endsWith('/api/auth/refresh'))).toHaveLength(1)
      expect(calls.filter((c) => !c.url.endsWith('/api/auth/refresh'))).toHaveLength(3)
    })

    it('rejoue une fois la requête après un 401 et un rafraîchissement réussi', async () => {
      session.save({ accessToken: 'revoked', refreshToken: 'ref', expiresIn: 900 })
      const { impl, calls } = fakeFetch((url, init) => {
        if (url.endsWith('/api/auth/refresh')) return json(refreshed)
        return authHeader(init) === 'Bearer new-access'
          ? json({ id: 1 })
          : json({ status: 401, code: 'UNAUTHORIZED', message: 'Authentification requise' }, 401)
      })
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

      await expect(client.get('/api/auth/me')).resolves.toEqual({ id: 1 })
      expect(calls.map((c) => c.url)).toEqual(['/api/auth/me', '/api/auth/refresh', '/api/auth/me'])
    })

    it('déconnecte et prévient les abonnés quand le jeton de rafraîchissement est refusé', async () => {
      session.save({ accessToken: 'revoked', refreshToken: 'ref', expiresIn: 900 })
      const expired = vi.fn()
      session.onExpired(expired)
      const { impl } = fakeFetch((url) =>
        url.endsWith('/api/auth/refresh')
          ? json({ status: 401, code: 'INVALID_TOKEN', message: 'Jeton invalide' }, 401)
          : json({ status: 401, code: 'UNAUTHORIZED', message: 'Authentification requise' }, 401),
      )
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

      await expect(client.get('/api/skills/catalog')).rejects.toMatchObject({ code: 'INVALID_TOKEN' })

      expect(expired).toHaveBeenCalledTimes(1)
      expect(session.accessToken()).toBeNull()
      expect(session.refreshToken()).toBeNull()
    })

    it('ne déconnecte pas l’utilisateur quand le rafraîchissement échoue pour cause réseau', async () => {
      session.save({ accessToken: 'old', refreshToken: 'ref', expiresIn: 5 })
      const expired = vi.fn()
      session.onExpired(expired)
      const impl = vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }) as unknown as typeof fetch
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

      await expect(client.get('/api/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR' })

      expect(expired).not.toHaveBeenCalled()
      expect(session.refreshToken()).toBe('ref')
    })

    it('ne considère pas un 401 de connexion comme une session expirée', async () => {
      const expired = vi.fn()
      session.onExpired(expired)
      const { impl } = fakeFetch(() => json({ status: 401, code: 'BAD_CREDENTIALS', message: 'Email ou mot de passe incorrect' }, 401))
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

      await expect(client.post('/api/auth/login', { body: {}, auth: false })).rejects.toMatchObject({ code: 'BAD_CREDENTIALS' })
      expect(expired).not.toHaveBeenCalled()
    })
  })

  describe('erreurs réseau', () => {
    it('signale une erreur réseau', async () => {
      const impl = vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }) as unknown as typeof fetch
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })

      await expect(client.get('/api/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 })
    })

    it('distingue une annulation volontaire d’une erreur réseau', async () => {
      const impl = vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
          }),
      ) as unknown as typeof fetch
      const client = createHttpClient({ baseUrl: '', session, fetchImpl: impl })
      const controller = new AbortController()

      const pending = client.get('/api/x', { signal: controller.signal })
      controller.abort()

      await expect(pending).rejects.toMatchObject({ code: 'ABORTED' })
    })
  })
})
