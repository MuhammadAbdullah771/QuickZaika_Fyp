import { useTranslation } from 'react-i18next'
import { setLocale } from '@/i18n'
import { useTheme } from '@/lib/theme'

const iconBtn =
  'inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-pill px-3 text-body-sm font-semibold text-ink hover:bg-surface-100'

export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const next = i18n.language === 'ur' ? 'en' : 'ur'

  return (
    <button type="button" className={iconBtn} onClick={() => setLocale(next)} lang={next}>
      {t('nav.language')}
    </button>
  )
}

export function ThemeToggle() {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const label = theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')

  return (
    <button type="button" className={iconBtn} onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}
