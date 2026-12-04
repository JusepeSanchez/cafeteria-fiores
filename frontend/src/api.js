const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

let accessToken = localStorage.getItem('accessToken') || ''
let refreshToken = localStorage.getItem('refreshToken') || ''
export function setTokens(tokens) {
  accessToken = tokens.access || ''
  refreshToken = tokens.refresh || refreshToken
  if (accessToken) localStorage.setItem('accessToken', accessToken)
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken)
}
export function clearTokens() {
  accessToken = ''
  refreshToken = ''
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
}

async function refreshAccess() {
  if (!refreshToken) return false
  const response = await fetch(`${API_URL}/auth/refresh/`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh: refreshToken }),
  })
  if (!response.ok) return false
  setTokens(await response.json())
  return true
}

export async function api(path, options = {}, retry = true) {
  const headers = { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options.headers }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (response.status === 401 && retry && !path.startsWith('/auth/')) {
    const renewed = await refreshAccess()
    if (renewed) return api(path, options, false)
    clearTokens()
    window.dispatchEvent(new Event('session-expired'))
  }
  const data = response.status === 204 ? null : await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = Object.values(data).flatMap(value => Array.isArray(value) ? value : [value]).map(value => typeof value === 'string' ? value : '').filter(Boolean).join(' ')
    throw new Error(message || `Error ${response.status}`)
  }
  return data
}

export async function apiAll(path) {
  const rows = []
  let page = 1
  while (true) {
    const separator = path.includes('?') ? '&' : '?'
    const result = await api(`${path}${separator}page=${page}`)
    rows.push(...(result.results || []))
    if (!result.next) return rows
    page += 1
  }
}

export async function login(username, password) {
  const result = await api('/auth/login/', { method: 'POST', body: JSON.stringify({ username, password }) }, false)
  setTokens(result)
  return api('/me/')
}
export function hasSession() { return Boolean(accessToken && refreshToken) }
