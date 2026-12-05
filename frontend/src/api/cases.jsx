// src/api/cases.jsx
// Officer queue + case detail API functions.
// Plain JavaScript (no TypeScript).

import { request, BASE_URL, ApiError } from './client.jsx'

/**
 * List complaints for officer queue. GET /officer/complaints.
 * @param {string} [q] - search query
 * @param {string} [filter] - severity or status filter
 * @param {number} [limit=20]
 * @param {number} [offset=0]
 * @returns {Promise<import('../types/api.js').Paginated<import('../types/case.js').QueueItem>>}
 */
export async function listComplaints(q, filter, limit = 20, offset = 0) {
  const url = new URL(`${BASE_URL}/officer/complaints`)
  if (q) url.searchParams.set('q', q)
  if (filter) url.searchParams.set('filter', filter)
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))
  return request(url.toString(), { method: 'GET' })
}

/**
 * Get a single case detail. GET /officer/complaints/{id}.
 * @param {string} complaintId
 * @returns {Promise<import('../types/case.js').CaseDetail>}
 */
export async function getCase(complaintId) {
  return request(`${BASE_URL}/officer/complaints/${complaintId}`, { method: 'GET' })
}
