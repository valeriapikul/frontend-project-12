import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { getToken } from './auth.js'
import Layout from './components/Layout.jsx'
import AuthPage from './pages/AuthPage.jsx'
import Chat from './pages/Chat.jsx'
import NotFound from './pages/NotFound.jsx'

function ProtectedChat({ socket }) {
  return getToken() ? <Chat socket={socket} /> : <Navigate to="/login" replace />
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
