import { createContext, useContext } from 'react'
import toast from 'react-hot-toast'

export const NotificationContext = createContext(null)
export const useNotifications = () => useContext(NotificationContext)

export function createNotifications(t) {
  const toasterId = crypto.randomUUID()
  return {
    toasterId,
    notifySuccess: message => toast.success(message, { toasterId }),
    notifyError(error, fallback) {
      const network = !navigator.onLine || error instanceof TypeError || error?.name === 'TimeoutError'
      const key = network ? 'common.networkError' : fallback
      toast.error(t(key), { id: key, toasterId })
    },
  }
}
