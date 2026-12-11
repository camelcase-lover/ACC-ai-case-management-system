// src/api/client.jsx
// Shared fetch client with base URL, timeout, and error handling.
// Plain JavaScript (no TypeScript).

const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const TIMEOUT_MS = 30000

/**
 * ApiError class for non-2xx responses.
 */
class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} code
   * @param {string} message
   * @param {Object<string,string>} [details]
   */
  constructor(status, code, message, details, response) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
    this.response = response
    this.name = 'ApiError'
  }
}

/**
 * @template T
 * @param {RequestInfo | URL} input
 * @param {RequestInit} [init]
 * @returns {Promise<T>}
 */
async function request(input, init = {}) {
  if (!BASE_URL) {
    throw new ApiError(0, 'API_URL_NOT_CONFIGURED', 'Set VITE_API_URL in frontend/.env to your backend server URL.')
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const headers = new Headers(init.headers || {})
    const isMultipart = typeof FormData !== 'undefined' && init.body instanceof FormData
    if (!isMultipart && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('acc_auth_token') : null
    if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`)

    const res = await fetch(input, {
      ...init,
      signal: controller.signal,
      headers,
    })
    clearTimeout(timeout)

    if (!res.ok) {
      /** @type {any} */
      let body = { error: { code: res.statusText, message: res.statusText } }
      try {
        body = await res.json()
      } catch (_) {
        // ignore parse errors, use fallback
      }
      const message = body.message || body.error?.message || body.error || res.statusText || 'Request failed'
      throw new ApiError(
        res.status,
        body.code || body.error?.code || String(res.status),
        message,
        body.details || body.error?.details,
        body,
      )
    }

    if (res.status === 204) return undefined
    return res.json()
  } finally {
    clearTimeout(timeout)
  }
}

export { request, ApiError, BASE_URL }
