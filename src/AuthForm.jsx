import { useForm } from '@mantine/form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authenticate } from './auth.js'

const required = 'Обязательное поле'
const signupRules = {
  username(value) {
    const name = value.trim()
    if (!name) return required
    return name.length < 3 || name.length > 20 ? 'От 3 до 20 символов' : null
  },
  password(value) {
    if (!value) return required
    return value.length < 6 ? 'Не менее 6 символов' : null
  },
  confirmPassword(value, values) {
    if (!value) return required
    return value !== values.password ? 'Пароли должны совпадать' : null
  },
}

export default function AuthForm({ signup }) {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: signup ? signupRules : undefined,
  })

  const handleSubmit = async ({ username, password }) => {
    setError('')
    try {
      const success = await authenticate(signup ? 'signup' : 'login', {
        username: signup ? username.trim() : username, password,
      })
      if (success) {
        navigate('/', { replace: true })
      } else if (signup) {
        form.setFieldError('username', 'Такой пользователь уже существует')
      } else {
        setError('Неверные имя пользователя или пароль')
      }
    } catch {
      setError(signup ? 'Не удалось зарегистрироваться. Попробуйте ещё раз.' : 'Не удалось войти. Попробуйте ещё раз.')
    }
  }

  function field(name, label, autoComplete) {
    const message = form.errors[name]
    return (
      <div>
        <label htmlFor={name}>{label}</label>
        <input id={name} name={name} type={name === 'username' ? 'text' : 'password'}
          autoComplete={autoComplete} required={signup} {...form.getInputProps(name, { withError: false })}
          aria-invalid={Boolean(message)} aria-describedby={message ? `${name}-error` : undefined} />
        {message && <small id={`${name}-error`} role="alert">{message}</small>}
      </div>
    )
  }

  return (
    <main className="login">
      <h1>{signup ? 'Регистрация' : 'Вход в чат'}</h1>
      <form noValidate onSubmit={form.onSubmit(handleSubmit)}>
        {field('username', 'Имя пользователя', 'username')}
        {field('password', 'Пароль', signup ? 'new-password' : 'current-password')}
        {signup && field('confirmPassword', 'Подтвердите пароль', 'new-password')}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={form.submitting}>{signup ? 'Зарегистрироваться' : 'Войти'}</button>
      </form>
      {signup ? <Link to="/login">Войти</Link> : <Link to="/signup">Регистрация</Link>}
    </main>
  )
}
