import { useTranslation } from 'react-i18next'
import Chat from './Chat.jsx'
import { BrowserRouter, Link, Navigate, Route, Routes, useOutlet } from 'react-router-dom'
import { getToken, logout } from './auth.js'
import AuthForm from './AuthForm.jsx'

function Layout() {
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

function AuthPage({ signup }) {
  return getToken() ? <Navigate to="/" replace /> : <AuthForm signup={signup} />
}

function ProtectedChat({ socket }) {
  return getToken() ? <Chat socket={socket} /> : <Navigate to="/login" replace />
}

function NotFound() {
  const { t } = useTranslation()
  return (
    <main>
      <h1>{t('notFound.code')}</h1>
      <p>{t('notFound.message')}</p>
      <Link to="/">{t('notFound.home')}</Link>
    </main>
  )
}

export default function App({ socket }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ProtectedChat socket={socket} />} />
          <Route path="/login" element={<AuthPage key="login" />} />
          <Route path="/signup" element={<AuthPage key="signup" signup />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
