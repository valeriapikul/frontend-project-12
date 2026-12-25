import { getToken, logout } from './auth.js'

export async function request(resource, data, method = data ? 'POST' : 'GET') {
  const token = getToken()
  const response = await fetch(`/api/v1/${resource}`, {
    signal: AbortSignal.timeout(15000),
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(data && { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify(data),
  })
  if (response.status === 401 && token === getToken()) {
    logout()
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}
