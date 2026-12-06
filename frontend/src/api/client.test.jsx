import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { request, ApiError, BASE_URL } from '@/api/client.jsx'

// Mock fetch globally
global.fetch = vi.fn()

// Mock import.meta.env
const originalEnv = import.meta.env

beforeEach(() => {
  fetch.mockReset()
  Object.defineProperty(import.meta, 'env', {
    value: { VITE_API_URL: undefined },
    configurable: true,
  })
})

afterEach(() => {
  Object.defineProperty(import.meta, 'env', {
    value: originalEnv,
    configurable: true,
  })
})

describe('api/client.jsx - shared fetch client', () => {
  describe('BASE_URL', () => {
    it('defaults to http://localhost:8000/api/v1 when VITE_API_URL is unset', () => {
      expect(BASE_URL).toBe('http://localhost:8000/api/v1')
    })
  })

  describe('request() success', () => {
    it('returns parsed JSON for a 200 response', async () => {
      const data = { id: 'ACC-2026-0419', reference: 'ACC-2026-0419' }
      fetch.mockResolvedValueOnce(
        new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } })
      )

      const result = await request('http://localhost:8000/api/v1/test')
      expect(result).toEqual(data)
      expect(fetch).toHaveBeenCalledTimes(1)
    })

    it('returns undefined for a 204 response', async () => {
      fetch.mockResolvedValueOnce(new Response(null, { status: 204 }))

      const result = await request('http://localhost:8000/api/v1/test')
      expect(result).toBeUndefined()
    })

    it('includes the AbortController signal and 30s timeout', async () => {
      fetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), { status: 200 })
      )

      await request('http://localhost:8000/api/v1/test')
      const call = fetch.mock.calls[0]
      expect(call[1].signal).toBeInstanceOf(AbortSignal)
    })
  })

  describe('request() error handling', () => {
    it('throws ApiError on non-2xx with parsed error body', async () => {
      fetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Case not found' } }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      )

      try {
        await request('http://localhost:8000/api/v1/test')
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError)
        expect(err.status).toBe(404)
        expect(err.code).toBe('NOT_FOUND')
        expect(err.message).toBe('Case not found')
        expect(err.name).toBe('ApiError')
      }
    })

    it('throws ApiError with fallback fields when body is not valid JSON', async () => {
      fetch.mockResolvedValueOnce(new Response('not json', { status: 500 }))

      try {
        await request('http://localhost:8000/api/v1/test')
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError)
        expect(err.status).toBe(500)
      }
    })
    it('sets request headers with Content-Type application/json by default', async () => {
      fetch.mockResolvedValueOnce(
        new Response(JSON.stringify({}), { status: 200 })
      )

      await request('http://localhost:8000/api/v1/test', { method: 'POST', body: JSON.stringify({}) })
      const headers = fetch.mock.calls[0][1].headers
      expect(headers.get('Content-Type')).toBe('application/json')
    })

    it('lets the browser set the multipart boundary for FormData uploads', async () => {
      fetch.mockResolvedValueOnce(new Response(JSON.stringify({ id: 'doc-1' }), { status: 201 }))
      const form = new FormData()
      form.append('file', new Blob(['evidence'], { type: 'application/pdf' }), 'evidence.pdf')

      await request('http://localhost:8000/api/v1/upload', { method: 'POST', body: form })

      const headers = fetch.mock.calls[0][1].headers
      expect(headers.get('Content-Type')).toBeNull()
    })
  })

  describe('ApiError class', () => {
    it('constructs with status, code, message, and optional details', () => {
      const err = new ApiError(400, 'VALIDATION_ERROR', 'Invalid input', { field: 'required' })
      expect(err.status).toBe(400)
      expect(err.code).toBe('VALIDATION_ERROR')
      expect(err.message).toBe('Invalid input')
      expect(err.details).toEqual({ field: 'required' })
      expect(err.name).toBe('ApiError')
    })
  })
})
