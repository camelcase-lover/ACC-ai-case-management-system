import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('@/api/client.jsx', () => ({
  BASE_URL: 'http://localhost:8000/api/v1',
  request: vi.fn(),
}))

import { getAudit } from '@/api/audit.jsx'
import { request } from '@/api/client.jsx'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('api/audit.jsx', () => {
  describe('getAudit', () => {
    it('GETs /officer/complaints/{id}/audit with limit and offset', async () => {
      const response = { items: [], limit: 20, offset: 0, total: 0 }
      vi.mocked(request).mockResolvedValueOnce(response)

      await getAudit('c-1', 10, 5)

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/officer/complaints/c-1/audit?limit=10&offset=5',
        { method: 'GET' }
      )
    })

    it('uses default limit and offset', async () => {
      const response = { items: [], limit: 20, offset: 0, total: 0 }
      vi.mocked(request).mockResolvedValueOnce(response)

      await getAudit('c-1')

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/officer/complaints/c-1/audit?limit=20&offset=0',
        { method: 'GET' }
      )
    })
  })
})
