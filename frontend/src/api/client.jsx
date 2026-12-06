// src/api/client.jsx
// Shared fetch client with base URL, timeout, and error handling.
// Plain JavaScript (no TypeScript).

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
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
  constructor(status, code, message, details) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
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
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const headers = new Headers(init.headers || {})
    const isMultipart = typeof FormData !== 'undefined' && init.body instanceof FormData
    if (!isMultipart && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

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
      throw new ApiError(res.status, body.error.code, body.error.message, body.error.details)
    }

    if (res.status === 204) return undefined
    return res.json()
  } finally {
    clearTimeout(timeout)
  }
}

export { request, ApiError, BASE_URL }
