import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Notifications from './components/Notifications.jsx'
import { createNotifications, NotificationContext } from './notifications.js'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import ru from './locales/ru.json'
import { ChatContext, createChatStore } from './chatStore.js'
import App from './App.jsx'
import './index.css'

export default async function init(socket) {
  const store = createChatStore()
  const i18n = createInstance()
  await i18n.use(initReactI18next).init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  })
  document.title = i18n.t('common.title')
  const notifications = createNotifications(i18n.t)
  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: error => notifications.notifyError(error, 'chat.loadError'),
    }),
  })
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={client}>
        <NotificationContext.Provider value={notifications}>
          <ChatContext.Provider value={store}>
            <App socket={socket} />
          </ChatContext.Provider>
          <Notifications />
        </NotificationContext.Provider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}
