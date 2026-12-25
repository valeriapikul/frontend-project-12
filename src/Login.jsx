import { useForm } from '@mantine/form'

export default function Login() {
  const form = useForm({
    initialValues: { username: '', password: '' },
  })

  return (
    <main className="login">
      <h1>Вход в чат</h1>
      <form onSubmit={(event) => event.preventDefault()}>
        <label>
          Имя пользователя
          <input name="username" autoComplete="username" {...form.getInputProps('username')} />
        </label>
        <label>
          Пароль
          <input type="password" name="password" autoComplete="current-password" {...form.getInputProps('password')} />
        </label>
        <button type="submit">Войти</button>
      </form>
    </main>
  )
}
