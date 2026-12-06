// Small wrapper around fetch for talking to the FastAPI backend.

export function getToken() {
  return localStorage.getItem('token')
}

export function setToken(token) {
  if (token) localStorage.setItem('token', token)
  else localStorage.removeItem('token')
}

// Turns FastAPI's error "detail" (a string, or a list of validation errors) into a message
function errorMessage(detail) {
  if (Array.isArray(detail)) {
    return detail.map((e) => `${e.loc.at(-1).replaceAll('_', ' ')}: ${e.msg}`).join('. ')
  }
  return detail || 'Something went wrong.'
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body && JSON.stringify(body),
  })
  const data = await res.json()

  // Expired or invalid login: forget the token and go back to the login page
  if (res.status === 401 && getToken()) {
    setToken(null)
    window.location.href = '/login'
  }
  if (!res.ok) throw new Error(errorMessage(data.detail))
  return data
}

export const STATUSES = [
  { value: 'planning to watch', label: 'Planning to watch', badge: 'secondary' },
  { value: 'watched', label: 'Watched', badge: 'default' },
  { value: 'dropped', label: 'Dropped', badge: 'outline' },
]
