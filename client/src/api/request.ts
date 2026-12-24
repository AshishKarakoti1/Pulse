const baseUrl = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api')).replace(/\/$/, '')

export type FieldError = { field: string; message: string }

export class ApiError extends Error {
  status: number
  code?: string
  errors: FieldError[]

  constructor(status: number, message: string, code?: string, errors: FieldError[] = []) {
    super(message)
    this.status = status
    this.code = code
    this.errors = errors
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options
  const write = method !== 'GET'
  let response: Response

  try {
    response = await fetch(baseUrl + path, {
      method,
      credentials: 'include',
      cache: 'no-store',
      signal,
      headers: write ? { 'Content-Type': 'application/json', 'X-Pulse-Request': '1' } : {},
      body: write ? JSON.stringify(body ?? {}) : undefined,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, 'Could not reach Pulse. Please try again.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(response.status, data?.message || 'Request failed. Please try again.',
      data?.code, data?.errors)
  }
  if (data?.success !== true) {
    throw new ApiError(response.status, 'Unexpected response from Pulse.')
  }
  return data as T
}
