import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className="container-page flex flex-col items-start gap-4 py-20">
      <p className="font-mono text-body-sm text-ink-muted">404</p>
      <h1 className="text-h1 font-bold">{t('system.notFound')}</h1>
      <p className="text-ink-muted">{t('system.notFoundLead')}</p>
      <Link to="/" className="inline-flex h-11 items-center rounded-md bg-brand-600 px-4 font-semibold text-ink-inverse hover:bg-brand-700">
        {t('system.goHome')}
      </Link>
    </div>
  )
}
