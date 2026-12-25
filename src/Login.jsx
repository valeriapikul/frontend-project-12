import { useForm } from '@mantine/form'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from './auth.js'

export default function Login() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const form = useForm({
    initialValues: { username: '', password: '' },
  })

  const handleSubmit = async (values) => {
    setError('')
    try {
      if (await login(values)) {
        navigate('/', { replace: true })
      } else {
        setError('Неверные имя пользователя или пароль')
      }
    } catch {
      setError('Не удалось войти. Попробуйте ещё раз.')
    }
  }

  return (
    <main className="login">
      <h1>Вход в чат</h1>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <label>
          Имя пользователя
          <input name="username" autoComplete="username" {...form.getInputProps('username')} />
        </label>
        <label>
          Пароль
          <input type="password" name="password" autoComplete="current-password" {...form.getInputProps('password')} />
        </label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={form.submitting}>Войти</button>
      </form>
    </main>
  )
}
