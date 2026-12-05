import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('@/api/client.jsx', () => ({
  BASE_URL: 'http://localhost:8000/api/v1',
  request: vi.fn(),
  ApiError: class ApiError extends Error {
    constructor(status, code, message, details) {
      super(message)
      this.status = status
      this.code = code
      this.details = details
      this.name = 'ApiError'
    }
  },
}))

import { listComplaints, getCase } from '@/api/cases.jsx'
import { request } from '@/api/client.jsx'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('api/cases.jsx', () => {
  describe('listComplaints', () => {
    it('GETs /officer/complaints with search and filter params', async () => {
      const response = { items: [], limit: 20, offset: 0, total: 0 }
      vi.mocked(request).mockResolvedValueOnce(response)

      await listComplaints('Kelvin', 'high', 10, 0)

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/officer/complaints?q=Kelvin&filter=high&limit=10&offset=0',
        { method: 'GET' }
      )
    })

    it('omits empty query params', async () => {
      const response = { items: [], limit: 20, offset: 0, total: 0 }
      vi.mocked(request).mockResolvedValueOnce(response)

      await listComplaints(undefined, undefined)

      const url = vi.mocked(request).mock.calls[0][0]
      expect(url).not.toContain('q=')
      expect(url).not.toContain('filter=')
    })
  })

  describe('getCase', () => {
    it('GETs /officer/complaints/{id} and returns case detail', async () => {
      const response = {
        complaint: { id: 'c-1', reference: 'ACC-2026-0419', status: 'investigation' },
        documents: [],
        transactions: [],
        reconciliation: { claimedAmount: '1450000', verifiedTotal: '650000', difference: '800000', currency: 'KES' },
        auditEvents: [],
      }
      vi.mocked(request).mockResolvedValueOnce(response)

      const result = await getCase('c-1')

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/officer/complaints/c-1',
        { method: 'GET' }
      )
      expect(result.reconciliation.verifiedTotal).toBe('650000')
    })
  })
})
