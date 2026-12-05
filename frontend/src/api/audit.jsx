// src/api/audit.jsx
// Audit history API functions.
// Plain JavaScript (no TypeScript).

import { request, BASE_URL } from './client.jsx'

/**
 * Get audit events for a complaint. GET /officer/complaints/{id}/audit.
 * @param {string} complaintId
 * @param {number} [limit=20]
 * @param {number} [offset=0]
 * @returns {Promise<import('../types/api.js').Paginated<import('../types/case.js').AuditEvent>>}
 */
export async function getAudit(complaintId, limit = 20, offset = 0) {
  const url = new URL(`${BASE_URL}/officer/complaints/${complaintId}/audit`)
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))
  return request(url.toString(), { method: 'GET' })
}
