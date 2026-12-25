import { init, reactErrorHandler } from '@sentry/react'

const dsn = import.meta.env.VITE_SENTRY_DSN

export const rootOptions = {}

if (dsn) {
  init({
    dsn,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    maxBreadcrumbs: 0,
  })

  const handleError = reactErrorHandler()
  rootOptions.onCaughtError = handleError
  rootOptions.onUncaughtError = handleError
  rootOptions.onRecoverableError = handleError
}
