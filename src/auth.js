export const getToken = () => localStorage.getItem('token')

export async function login(credentials) {
  const response = await fetch('/api/v1/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  if (response.status === 401) return false
  if (!response.ok) throw new Error('Login failed')

  const { token, username } = await response.json()
  if (typeof token !== 'string' || !token) throw new Error('Missing token')
  localStorage.setItem('token', token)
  localStorage.setItem('username', username ?? credentials.username)
  return true
}
