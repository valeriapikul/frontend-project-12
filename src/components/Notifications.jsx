import { useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import { useNotifications } from '../notifications.js'

export default function Notifications() {
  const { notifyError, toasterId } = useNotifications()
  useEffect(() => {
    const offline = () => notifyError(null, 'common.networkError')
    if (!navigator.onLine) offline()
    window.addEventListener('offline', offline)
    return () => {
      window.removeEventListener('offline', offline)
      toast.removeAll(toasterId)
    }
  }, [notifyError, toasterId])
  return <Toaster toasterId={toasterId} position="top-right" />
}
