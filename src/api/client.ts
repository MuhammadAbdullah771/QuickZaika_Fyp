import createClient, { type Middleware } from 'openapi-fetch'
import i18n from '@/i18n'
import { getToken } from '@/features/auth/session'
import type { paths } from './schema'

/**
 * Typed API client. `schema.d.ts` is generated from the Laravel OpenAPI spec:
 *   npm run api:types
 * Every request carries the headers from Master Guide 8.1.
 */
export const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

const headers: Middleware = {
  onRequest({ request }) {
    // Token lives in memory + a short-lived sessionStorage copy (Master Guide security rules).
    const token = getToken()
    if (token) request.headers.set('Authorization', `Bearer ${token}`)
    request.headers.set('Accept', 'application/json')
    request.headers.set('Accept-Language', i18n.language === 'ur' ? 'ur' : 'en')
    request.headers.set('X-Client', 'web')
    return request
  },
}

export const api = createClient<paths>({ baseUrl: API_BASE })
api.use(headers)

/** Envelope shapes shared by every endpoint. */
export interface ApiSuccess<T> {
  success: true
  message: string
  data: T
  meta: Record<string, unknown>
}

export interface ApiError {
  success: false
  message: string
  code: string
  errors: Record<string, string[]>
}
