import { Navigate } from 'react-router-dom'
import { getToken } from '../auth.js'
import AuthForm from '../components/AuthForm.jsx'

export default function AuthPage({ signup }) {
  return getToken() ? <Navigate to="/" replace /> : <AuthForm signup={signup} />
}
