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

import { uploadDocument, listDocuments, getDocumentStatus, triggerProcessing } from '@/api/documents.jsx'
import { request, ApiError } from '@/api/client.jsx'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('api/documents.jsx', () => {
  describe('uploadDocument', () => {
    it('POSTs multipart FormData to /complaints/{id}/documents', async () => {
      const complaintId = 'c-1'
      const file = new File(['content'], 'receipt.pdf', { type: 'application/pdf' })
      const response = {
        id: 'd-1',
        complaintId,
        originalFilename: 'receipt.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 1024,
        processingStatus: 'pending',
        createdAt: '2026-01-01T00:00:00Z',
      }
      vi.mocked(request).mockResolvedValueOnce(response)

      const result = await uploadDocument(complaintId, file)

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/complaints/c-1/documents',
        expect.objectContaining({ method: 'POST', body: expect.any(FormData) })
      )
      expect(result).toEqual(response)
    })

    it('throws ApiError on 413 (file too large)', async () => {
      const error = new ApiError(413, 'FILE_TOO_LARGE', 'File exceeds 10 MB limit')
      vi.mocked(request).mockRejectedValueOnce(error)

      await expect(uploadDocument('c-1', new File(['x'], 'x.pdf'))).rejects.toThrow(ApiError)
    })
  })

  describe('listDocuments', () => {
    it('GETs documents with limit and offset query params', async () => {
      const response = { items: [], limit: 20, offset: 0, total: 0 }
      vi.mocked(request).mockResolvedValueOnce(response)

      await listDocuments('c-1', 10, 5)

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/complaints/c-1/documents?limit=10&offset=5',
        { method: 'GET' }
      )
    })
  })

  describe('getDocumentStatus', () => {
    it('GETs /documents/{id} and returns processing status', async () => {
      const response = {
        id: 'd-1',
        processingStatus: 'completed',
        ocrStatus: 'success',
        ocrExcerpt: 'KES 1,450,000',
      }
      vi.mocked(request).mockResolvedValueOnce(response)

      const result = await getDocumentStatus('d-1')

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/documents/d-1',
        { method: 'GET' }
      )
      expect(result).toEqual(response)
    })
  })

  describe('triggerProcessing', () => {
    it('POSTs to /officer/complaints/{id}/process', async () => {
      const response = {
        complaintId: 'c-1',
        status: 'processing',
        documentsQueued: 2,
      }
      vi.mocked(request).mockResolvedValueOnce(response)

      const result = await triggerProcessing('c-1')

      expect(request).toHaveBeenCalledWith(
        'http://localhost:8000/api/v1/officer/complaints/c-1/process',
        { method: 'POST', body: '{}' }
      )
      expect(result).toEqual(response)
    })
  })
})
