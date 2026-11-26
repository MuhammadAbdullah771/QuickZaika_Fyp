/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API base, e.g. https://api.quickzaika.pk/api/v1. Empty = same-origin /api/v1 (Vite proxy in dev). */
  readonly VITE_API_URL?: string
  /** Public site URL. */
  readonly VITE_APP_URL?: string
  /** Unlisted base path of the super admin sign-in page. Default /qz-console. */
  readonly VITE_CONSOLE_PATH?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
