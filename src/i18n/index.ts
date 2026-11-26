import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import ur from './ur.json'

export type Locale = 'en' | 'ur'

const STORAGE_KEY = 'qz.locale'

function storedLocale(): Locale {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'ur' ? 'ur' : 'en'
  } catch {
    return 'en'
  }
}

/** Urdu is right-to-left: flip <html dir> so logical CSS (ms-, ps-, start-) mirrors the layout. */
function applyDocumentLocale(locale: Locale) {
  document.documentElement.lang = locale
  document.documentElement.dir = locale === 'ur' ? 'rtl' : 'ltr'
}

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ur: { translation: ur } },
  lng: storedLocale(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

applyDocumentLocale(i18n.language as Locale)

export function setLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    /* private mode: still switch for this session */
  }
  applyDocumentLocale(locale)
  void i18n.changeLanguage(locale)
}

export default i18n
