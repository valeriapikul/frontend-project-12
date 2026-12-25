import { useEffect, useState } from 'react'

export default function App({ socket }) {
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
