/**
 * Placeholder until the first `npm run api:types` run, which overwrites this file
 * with types generated from the API's OpenAPI document (dedoc/scramble).
 */
export interface paths {
  '/health': {
    get: {
      responses: {
        200: {
          content: {
            'application/json': {
              success: boolean
              message: string
              data: { status: string; database: string; time: string; version: string | null }
            }
          }
        }
      }
    }
  }
  '/app/config': {
    get: {
      responses: {
        200: {
          content: {
            'application/json': {
              success: boolean
              message: string
              data: AppConfig
            }
          }
        }
      }
    }
  }
}

export interface AppConfig {
  currency: string
  locales: string[]
  maps: { tile_url: string; attribution: string }
  min_versions: { customer_app: string; rider_app: string }
  delivery: { base_fee: string; per_km_fee: string; min_fee: string; max_fee: string; free_threshold: string | null }
  review_window_days: number
  cuisines: { id: number; name: string; name_urdu: string | null; slug: string; icon_url: string | null }[]
}
