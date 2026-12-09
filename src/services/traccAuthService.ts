export type TraccUser = {
  id: number
  username: string
  email?: string
}

export type TraccTokens = {
  access: string
  refresh: string
}

export type TraccLoginResult = {
  user: TraccUser
  tokens: TraccTokens
}

const apiBaseUrl = (import.meta.env.VITE_TRACC_API_URL ?? 'http://127.0.0.1:8000').trim().replace(/\/$/, '')
const storedSessionKey = 'calorie-shalorie-tracc-session'
type PersistedSession = { user: TraccUser; refresh: string }
let tokens: TraccTokens | null = null

export function clearTraccTokens() {
  tokens = null
  try {
    sessionStorage.removeItem(storedSessionKey)
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}

export class TraccApiError extends Error {
  constructor(message: string, public status: number, public data?: unknown) {
    super(message)
    this.name = 'TraccApiError'
  }
}

function apiUrl(path: string) {
  return `${apiBaseUrl}/${path.replace(/^\//, '')}`
}

async function readResponse(response: Response) {
  if (response.status === 204) return null
  return response.json().catch(() => null)
}

function responseMessage(data: unknown, fallback: string) {
  if (data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string') {
    return data.detail
  }
  if (data && typeof data === 'object') {
    const fields = Object.entries(data)
      .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(' ') : String(errors)}`)
      .join(' ')
    if (fields) return fields
  }
  return fallback
}

async function refreshAccessToken() {
  const refreshToken = tokens?.refresh
  if (!refreshToken) throw new TraccApiError('Your session has expired. Sign in again.', 401)
  const response = await fetch(apiUrl('/api/token/refresh/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: refreshToken }),
  })
  const data = await readResponse(response) as { access?: string } | null
  if (response.status === 401) {
    clearTraccTokens()
    window.dispatchEvent(new Event('tracc-auth-expired'))
    throw new TraccApiError(responseMessage(data, 'Your session has expired. Sign in again.'), response.status || 401, data)
  }
  if (!response.ok) throw new TraccApiError(responseMessage(data, 'Could not refresh your session. Try again.'), response.status, data)
  if (!data?.access) {
    clearTraccTokens()
    window.dispatchEvent(new Event('tracc-auth-expired'))
    throw new TraccApiError('Tracc returned an incomplete refresh response.', response.status, data)
  }
  tokens = { access: data.access, refresh: refreshToken }
  return data.access
}

export async function restoreTraccSession(): Promise<TraccUser | null> {
  let stored: PersistedSession | null
  try {
    const saved = sessionStorage.getItem(storedSessionKey)
    stored = saved ? JSON.parse(saved) as PersistedSession : null
  } catch {
    clearTraccTokens()
    return null
  }
  if (!stored?.refresh || !stored.user || typeof stored.user.id !== 'number' || !stored.user.username) {
    clearTraccTokens()
    return null
  }

  tokens = { access: '', refresh: stored.refresh }
  try {
    await refreshAccessToken()
    return stored.user
  } catch {
    // Keep the saved refresh token after transient network failures so a later reload can retry.
    tokens = null
    return null
  }
}

export async function traccRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const currentAccessToken = tokens?.access
  if (!currentAccessToken) throw new TraccApiError('Sign in to continue.', 401)
  const send = (access: string) => {
    const headers = new Headers(init.headers)
    if (!headers.has('Content-Type') && init.body) headers.set('Content-Type', 'application/json')
    headers.set('Authorization', `Bearer ${access}`)
    return fetch(apiUrl(path), { ...init, headers })
  }

  let response = await send(currentAccessToken)
  if (response.status === 401) {
    const access = await refreshAccessToken()
    response = await send(access)
  }

  const data = await readResponse(response)
  if (!response.ok) {
    throw new TraccApiError(responseMessage(data, 'The request could not be completed.'), response.status, data)
  }
  return data as T
}

export async function loginWithTracc(username: string, password: string): Promise<TraccLoginResult> {
  const response = await fetch(apiUrl('/api/auth/login/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify({ username: username.trim(), password }),
  })
  const data = await readResponse(response) as {
    detail?: string
    access?: string
    refresh?: string
    user?: TraccUser
  } | null

  if (!response.ok) {
    throw new TraccApiError(data?.detail || 'Sign-in failed. Please try again.', response.status, data)
  }
  if (!data?.access || !data.refresh || !data.user || typeof data.user.id !== 'number' || !data.user.username) {
    throw new TraccApiError('Tracc returned an incomplete sign-in response.', response.status, data)
  }
  const result = { user: data.user, tokens: { access: data.access, refresh: data.refresh } }
  tokens = result.tokens
  try {
    sessionStorage.setItem(storedSessionKey, JSON.stringify({ user: result.user, refresh: result.tokens.refresh }))
  } catch {
    // Keep the login usable for this page session if browser storage is unavailable.
  }
  return result
}
