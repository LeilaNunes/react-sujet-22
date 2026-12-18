import { ApiError } from './errors'
import type { Session } from './session'
import type { Tokens } from './types'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface HttpClientOptions {
  baseUrl: string
  session: Session
  fetchImpl?: typeof fetch
  refreshMarginMs?: number
}

export interface RequestOptions {
  body?: unknown
  query?: Record<string, string | number | boolean | null | undefined>
  auth?: boolean
  signal?: AbortSignal
}

export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>
  post<T>(path: string, options?: RequestOptions): Promise<T>
  put<T>(path: string, options?: RequestOptions): Promise<T>
  delete<T>(path: string, options?: RequestOptions): Promise<T>
  refresh(): Promise<void>
}

const REFRESH_PATH = '/api/auth/refresh'

async function toApiError(response: Response, path: string): Promise<ApiError> {
  const body = await response.json().catch(() => null)
  if (body && typeof body === 'object') {
    const data = body as Partial<ApiError>
    return new ApiError({
      status: data.status ?? response.status,
      code: data.code ?? `HTTP_${response.status}`,
      message: data.message ?? `Erreur HTTP ${response.status}`,
      path: data.path ?? path,
      fields: data.fields,
      timestamp: data.timestamp,
    })
  }
  return new ApiError({
    status: response.status,
    code: `HTTP_${response.status}`,
    message: `Erreur HTTP ${response.status}`,
    path,
  })
}

export function createHttpClient(options: HttpClientOptions): HttpClient {
  const { baseUrl, session } = options
  const fetchImpl = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args))
  const refreshMarginMs = options.refreshMarginMs ?? 30_000
  let refreshing: Promise<void> | null = null

  function buildUrl(path: string, query: RequestOptions['query']): string {
    const params = new URLSearchParams()
    Object.entries(query ?? {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
    })
    const queryString = params.toString()
    return `${baseUrl}${path}${queryString ? `?${queryString}` : ''}`
  }

  async function send(method: HttpMethod, path: string, req: RequestOptions): Promise<Response> {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (req.body !== undefined) headers['Content-Type'] = 'application/json'
    const accessToken = session.accessToken()
    if (req.auth !== false && accessToken) headers.Authorization = `Bearer ${accessToken}`

    try {
      return await fetchImpl(buildUrl(path, req.query), {
        method,
        headers,
        body: req.body === undefined ? undefined : JSON.stringify(req.body),
        signal: req.signal,
      })
    } catch {
      if (req.signal?.aborted) {
        throw new ApiError({ status: 0, code: 'ABORTED', message: 'Requête annulée.', path })
      }
      throw new ApiError({ status: 0, code: 'NETWORK_ERROR', message: 'Impossible de joindre le serveur.', path })
    }
  }

  function expire(): void {
    session.clear()
    session.notifyExpired()
  }

  async function performRefresh(): Promise<void> {
    const refreshToken = session.refreshToken()
    if (!refreshToken) {
      expire()
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Authentification requise', path: REFRESH_PATH })
    }
    const response = await send('POST', REFRESH_PATH, { body: { refreshToken }, auth: false })
    if (!response.ok) {
      const error = await toApiError(response, REFRESH_PATH)
      if (response.status === 400 || response.status === 401) expire()
      throw error
    }
    session.save((await response.json()) as Tokens)
  }

  function refresh(): Promise<void> {
    if (!refreshing) {
      refreshing = performRefresh().finally(() => {
        refreshing = null
      })
    }
    return refreshing
  }

  async function execute<T>(method: HttpMethod, path: string, req: RequestOptions = {}): Promise<T> {
    const authenticated = req.auth !== false
    if (authenticated && session.refreshToken() && session.expiresWithin(refreshMarginMs)) {
      await refresh()
    }

    let response = await send(method, path, req)

    if (response.status === 401 && authenticated) {
      if (session.refreshToken()) {
        await refresh()
        response = await send(method, path, req)
      }
      if (response.status === 401) expire()
    }

    if (!response.ok) throw await toApiError(response, path)
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  }

  return {
    get: (path, opts) => execute('GET', path, opts),
    post: (path, opts) => execute('POST', path, opts),
    put: (path, opts) => execute('PUT', path, opts),
    delete: (path, opts) => execute('DELETE', path, opts),
    refresh,
  }
}
