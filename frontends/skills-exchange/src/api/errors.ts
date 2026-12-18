export interface ApiErrorInit {
  status: number
  code: string
  message: string
  path?: string
  fields?: Record<string, string>
  timestamp?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly path: string
  readonly fields?: Record<string, string>
  readonly timestamp: string

  constructor(init: ApiErrorInit) {
    super(init.message)
    this.name = 'ApiError'
    this.status = init.status
    this.code = init.code
    this.path = init.path ?? ''
    this.fields = init.fields
    this.timestamp = init.timestamp ?? new Date().toISOString()
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function fieldErrors(error: unknown): Record<string, string> {
  return isApiError(error) && error.fields ? error.fields : {}
}

export function errorMessage(error: unknown): string {
  if (isApiError(error)) {
    const details = Object.values(error.fields ?? {})
    return details.length > 0 ? details.join(' · ') : error.message
  }
  if (error instanceof Error) return error.message
  return 'Une erreur inattendue est survenue.'
}
