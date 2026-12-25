import Chat from './Chat.jsx'
import { BrowserRouter, Link, Navigate, Route, Routes, useOutlet } from 'react-router-dom'
import { getToken, logout } from './auth.js'
import AuthForm from './AuthForm.jsx'

function Layout() {
  return (
    <>
      <header className="site-header">
        <Link to="/">Hexlet Chat</Link>
        {getToken() && <button onClick={logout}>Выйти</button>}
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
  return (
    <main>
      <h1>404</h1>
      <p>Страница не найдена</p>
      <Link to="/">На главную</Link>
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
