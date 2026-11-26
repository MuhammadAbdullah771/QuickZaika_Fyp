import { useTranslation } from 'react-i18next'
import type { Named } from '@/types/domain'

const pkr = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

/** "Rs 1,250": rupees are whole numbers in the UI; Latin digits in both languages for clarity. */
export function formatPKR(amount: number): string {
  return `Rs ${pkr.format(Math.round(amount))}`
}

export function formatKm(km: number): string {
  return `${km.toFixed(1)} km`
}

export function formatTime(iso: string, locale = 'en'): string {
  return new Date(iso).toLocaleTimeString(locale === 'ur' ? 'ur-PK' : 'en-PK', { hour: 'numeric', minute: '2-digit' })
}

export function formatDate(iso: string, locale = 'en'): string {
  return new Date(iso).toLocaleDateString(locale === 'ur' ? 'ur-PK' : 'en-PK', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(iso: string, locale = 'en'): string {
  return `${formatDate(iso, locale)}, ${formatTime(iso, locale)}`
}

/** 24h "23:30" → "11:30 PM" */
export function formatClock(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`
}

/** Picks the Urdu name when the UI is in Urdu and one exists. */
export function useLocalName() {
  const { i18n } = useTranslation()
  const urdu = i18n.language === 'ur'
  return (thing: Named | null | undefined): string => (thing ? (urdu && thing.name_urdu ? thing.name_urdu : thing.name) : '')
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
}
