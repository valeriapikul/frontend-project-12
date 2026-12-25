import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Notifications from './Notifications.jsx'
import { notifyError } from './notifications.js'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import ru from './locales/ru.json'
import App from './App.jsx'
import './index.css'

export default async function init(socket) {
  const i18n = createInstance()
  await i18n.use(initReactI18next).init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  })
  document.title = i18n.t('common.title')
  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: error => notifyError(i18n.t, error, 'chat.loadError'),
    }),
  })
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={client}>
        <App socket={socket} />
        <Notifications i18n={i18n} />
      </QueryClientProvider>
    </I18nextProvider>
  )
}
