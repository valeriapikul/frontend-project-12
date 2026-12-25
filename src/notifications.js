import toast from 'react-hot-toast'

export function notifyError(t, error, fallback) {
  const network = !navigator.onLine || error instanceof TypeError || error?.name === 'TimeoutError'
  const key = network ? 'common.networkError' : fallback
  toast.error(t(key), { id: key })
}
