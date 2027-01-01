import { useTranslation } from 'react-i18next'
import { Link, useOutlet } from 'react-router-dom'
import { getToken, logout } from '../auth.js'

export default function Layout() {
  const { t } = useTranslation()
  return (
    <>
      <header className="site-header">
        <Link to="/">{t('common.title')}</Link>
        {getToken() && <button onClick={logout}>{t('common.logout')}</button>}
      </header>
      {useOutlet()}
    </>
  )
}
