export const getToken = () => localStorage.getItem('token')

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
  window.location.replace('/login')
}

export async function authenticate(action, credentials) {
  const response = await fetch(`/api/v1/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  if (action === 'login' && response.status === 401) return false
  if (action === 'signup' && response.status === 409) return false
  if (!response.ok) throw new Error('Authentication failed')

  const { token, username } = await response.json()
  if (typeof token !== 'string' || !token) throw new Error('Missing token')
  localStorage.setItem('token', token)
  localStorage.setItem('username', username ?? credentials.username)
  return true
}
