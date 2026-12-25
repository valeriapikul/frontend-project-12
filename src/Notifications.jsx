import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { notifyError } from './notifications.js'

export default function Notifications({ i18n }) {
  useEffect(() => {
    const offline = () => notifyError(i18n.t, null, 'common.networkError')
    if (!navigator.onLine) offline()
    window.addEventListener('offline', offline)
    return () => window.removeEventListener('offline', offline)
  }, [i18n])
  return <Toaster position="top-right" />
}
