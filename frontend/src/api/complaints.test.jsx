import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createComplaint, trackComplaint } from '@/api/complaints.jsx'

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

import { request, ApiError } from '@/api/client.jsx'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('api/complaints.jsx', () => {
  describe('createComplaint', () => {
    it('POSTs to /complaints and returns the created complaint', async () => {
      const payload = {
        complainantName: 'David Mwangi Kamau',
        advocateName: 'Adv. Kelvin Ochieng Otieno',
        incidentSummary: '...',
        claimedAmount: '1450000.00',
        currency: 'KES',
      }
      const response = {
        id: 'c-1',
        reference: 'ACC-2026-0419',
        status: 'submitted',
        createdAt: '2026-01-01T00:00:00Z',
      }
      vi.mocked(request).mockResolvedValueOnce(response)

      const result = await createComplaint(payload)

      expect(request).toHaveBeenCalledWith('http://localhost:8000/api/v1/complaints', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      expect(result).toEqual(response)
    })

    it('throws ApiError when backend returns 400', async () => {
      const error = new ApiError(400, 'VALIDATION_ERROR', 'Invalid input', { field: 'required' })
      vi.mocked(request).mockRejectedValueOnce(error)

      await expect(createComplaint({})).rejects.toThrow(ApiError)
    })
  })

  describe('trackComplaint', () => {
    it('GETs /tracking/{reference} and returns tracking data', async () => {
      const reference = 'ACC-2026-0419'
      const response = {
        reference,
        status: 'investigation',
        advocateName: 'Adv. Kelvin Ochieng Otieno',
        disputeCategory: 'Withholding Client Funds',
        assignedOfficer: 'Grace Wanjiku',
        submittedAt: '2026-11-28T09:14:00Z',
        progress: [],
      }
      vi.mocked(request).mockResolvedValueOnce(response)

      const result = await trackComplaint(reference)

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/tracking/ACC-2026-0419',
        { method: 'GET' }
      )
      expect(result).toEqual(response)
    })

    it('throws ApiError on 404 for unknown reference', async () => {
      const error = new ApiError(404, 'NOT_FOUND', 'Case not found')
      vi.mocked(request).mockRejectedValueOnce(error)

      await expect(trackComplaint('NONEXISTENT')).rejects.toThrow(ApiError)
    })
  })
})
