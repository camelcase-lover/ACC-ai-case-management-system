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
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
  return request(`${BASE_URL}/officer/complaints/${complaintId}/audit?${params}`, { method: 'GET' })
}
