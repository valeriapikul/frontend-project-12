import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { getToken } from './auth.js'
import Login from './Login.jsx'

function ProtectedChat({ socket }) {
  return getToken() ? <Chat socket={socket} /> : <Navigate to="/login" replace />
}

function Chat({ socket }) {
  const [connected, setConnected] = useState(socket.connected)

  useEffect(() => {
    const update = () => setConnected(socket.connected)
    socket.on('connect', update)
    socket.on('disconnect', update)
    update()
    return () => {
      socket.off('connect', update)
      socket.off('disconnect', update)
    }
  }, [socket])

  return (
    <main>
      <h1>Hexlet Chat</h1>
      <p role="status">{connected ? 'Сервер подключён' : 'Подключение к серверу…'}</p>
    </main>
  )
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
        <Route path="/" element={<ProtectedChat socket={socket} />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
