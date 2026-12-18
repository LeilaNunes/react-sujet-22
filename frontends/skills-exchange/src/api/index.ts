import type { Api } from './contract'
import { createHttpApi } from './httpApi'
import { createHttpClient } from './http'
import { session } from './session'

async function createApi(): Promise<Api> {
  if (import.meta.env.VITE_API_MODE === 'mock') {
    const { mockApi } = await import('../mocks/api')
    return mockApi
  }
  const http = createHttpClient({ baseUrl: import.meta.env.VITE_API_URL ?? '', session })
  return createHttpApi(http, session)
}

export const api: Api = await createApi()
export type { Api } from './contract'
