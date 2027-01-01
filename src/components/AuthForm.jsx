import { useNotifications } from '../notifications.js'
import { useTranslation } from 'react-i18next'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authenticate } from '../auth.js'

const signupRules = (t) => ({
  username(value) {
    const name = value.trim()
    if (!name) return t('validation.required')
    return name.length < 3 || name.length > 20 ? t('validation.length') : null
  },
  password(value) {
    if (!value) return t('validation.required')
    return value.length < 6 ? t('validation.passwordLength') : null
  },
  confirmPassword(value, values) {
    if (!value) return t('validation.required')
    return value !== values.password ? t('validation.mismatch') : null
  },
})

export default function AuthForm({ signup }) {
  const { t } = useTranslation()
  const { notifyError } = useNotifications()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: signup ? signupRules(t) : undefined,
  })

  const { username, password, confirmPassword } = form.values
  const incomplete = !username.trim() || !password.trim() || (signup && !confirmPassword.trim())

  const handleSubmit = async () => {
    if (incomplete || form.submitting) return
    setError('')
    try {
      const success = await authenticate(signup ? 'signup' : 'login', {
        username: signup ? username.trim() : username, password,
      })
      if (success) {
        navigate('/', { replace: true })
      } else if (signup) {
        form.setFieldError('username', t('auth.exists'))
      } else {
        setError(t('auth.invalid'))
      }
    } catch (reason) {
      const key = signup ? 'auth.signupError' : 'auth.loginError'
      notifyError(reason, key)
      setError(t(key))
    }
  }

  function field(name, label, autoComplete) {
    const message = form.errors[name]
    return (
      <div>
        <label htmlFor={name}>{label}</label>
        <input id={name} name={name} type={name === 'username' ? 'text' : 'password'}
          autoComplete={autoComplete} required {...form.getInputProps(name, { withError: false })}
          aria-invalid={Boolean(message)} aria-describedby={message ? `${name}-error` : undefined} />
        {message && <small id={`${name}-error`} role="alert">{message}</small>}
      </div>
    )
  }

  return (
    <main className="login">
      <h1>{signup ? t('auth.registration') : t('auth.loginTitle')}</h1>
      <form noValidate onSubmit={form.onSubmit(handleSubmit)}>
        {field('username', t(signup ? 'auth.username' : 'auth.nickname'), 'username')}
        {field('password', t('auth.password'), signup ? 'new-password' : 'current-password')}
        {signup && field('confirmPassword', t('auth.confirmPassword'), 'new-password')}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={incomplete || form.submitting}>
          {signup ? t('auth.signup') : t('auth.login')}
        </button>
      </form>
      {signup ? <Link to="/login">{t('auth.login')}</Link> : <Link to="/signup">{t('auth.registration')}</Link>}
    </main>
  )
}
