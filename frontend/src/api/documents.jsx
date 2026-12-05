// src/api/documents.jsx
// Document upload, list, status, and process trigger.
// Plain JavaScript (no TypeScript).

import { request, BASE_URL, ApiError } from './client.jsx'

/**
 * Upload a document (multipart/form-data). POST /complaints/{id}/documents.
 * @param {string} complaintId
 * @param {File} file
 * @returns {Promise<import('../types/document.js').UploadDocumentResponse>}
 */
export async function uploadDocument(complaintId, file) {
  const form = new FormData()
  form.append('file', file)
  return request(`${BASE_URL}/complaints/${complaintId}/documents`, {
    method: 'POST',
    // Browser sets the multipart boundary; do not set Content-Type.
    body: form,
  })
}

/**
 * List documents for a complaint. GET /complaints/{id}/documents.
 * @param {string} complaintId
 * @param {number} [limit=20]
 * @param {number} [offset=0]
 * @returns {Promise<import('../types/api.js').Paginated<import('../types/document.js').Document>>}
 */
export async function listDocuments(complaintId, limit = 20, offset = 0) {
  const url = new URL(`${BASE_URL}/complaints/${complaintId}/documents`)
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))
  return request(url.toString(), { method: 'GET' })
}

/**
 * Get document processing status. GET /documents/{id}.
 * @param {string} documentId
 * @returns {Promise<import('../types/document.js').DocumentStatus>}
 */
export async function getDocumentStatus(documentId) {
  return request(`${BASE_URL}/documents/${documentId}`, { method: 'GET' })
}

/**
 * Trigger extraction processing. POST /officer/complaints/{id}/process.
 * @param {string} complaintId
 * @returns {Promise<{complaintId:string, status:string, documentsQueued:number}>}
 */
export async function triggerProcessing(complaintId) {
  return request(`${BASE_URL}/officer/complaints/${complaintId}/process`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
}
