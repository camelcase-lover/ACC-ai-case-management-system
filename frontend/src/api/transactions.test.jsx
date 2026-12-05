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

import { reviewTransaction } from '@/api/transactions.jsx'
import { request } from '@/api/client.jsx'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('api/transactions.jsx', () => {
  describe('reviewTransaction', () => {
    it('PATCHes /officer/transactions/{id} with review payload', async () => {
      const response = {
        id: 't-1',
        reviewStatus: 'confirmed',
        reviewedBy: 'Grace Wanjiku',
        reviewedAt: '2026-12-01T00:00:00Z',
        reconciliation: { verifiedTotal: '650000', difference: '800000' },
      }
      vi.mocked(request).mockResolvedValueOnce(response)

      const result = await reviewTransaction('t-1', {
        reviewStatus: 'confirmed',
        correctedAmount: undefined,
        note: 'Matches RTGS slip',
      })

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/officer/transactions/t-1',
        {
          method: 'PATCH',
          body: JSON.stringify({
            reviewStatus: 'confirmed',
            correctedAmount: undefined,
            note: 'Matches RTGS slip',
          }),
        }
      )
      expect(result.reviewStatus).toBe('confirmed')
    })

    it('supports corrected amount for corrected reviews', async () => {
      vi.mocked(request).mockResolvedValueOnce({ id: 't-1', reviewStatus: 'corrected' })

      await reviewTransaction('t-1', {
        reviewStatus: 'corrected',
        correctedAmount: '700000',
        note: 'Amount corrected per receipt',
      })

      const body = JSON.parse(vi.mocked(request).mock.calls[0][1].body)
      expect(body.reviewStatus).toBe('corrected')
      expect(body.correctedAmount).toBe('700000')
    })
  })
})
