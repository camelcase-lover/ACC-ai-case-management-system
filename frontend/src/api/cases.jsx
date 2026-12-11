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
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (filter) params.set('filter', filter)
  params.set('limit', String(limit))
  params.set('offset', String(offset))
  return request(`${BASE_URL}/officer/complaints?${params}`, { method: 'GET' })
}

/** Load the full complaint records used by the complaints queue. */
export async function listComplaintQueue() {
  return request(`${BASE_URL}/v1/list/complaints`, { method: 'GET' })
}

/** Load complaints currently in active officer workflow. */
export async function listActiveComplaints() {
  return request(`${BASE_URL}/v1/list/active/complaints`, { method: 'GET' })
}

/** Load closed complaints for the officer dashboard. */
export async function listClosedComplaints() {
  return request(`${BASE_URL}/v1/list/closed/complaints`, { method: 'GET' })
}

/** Update a complaint to a supported officer workflow status. */
export async function updateComplaintStatus(complaintId, status) {
  return request(`${BASE_URL}/v1/update/complaint/status/${complaintId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

/**
 * Get a single case detail. GET /officer/complaints/{id}.
 * @param {string} complaintId
 * @returns {Promise<import('../types/case.js').CaseDetail>}
 */
export async function getCase(complaintId) {
  return request(`${BASE_URL}/officer/complaints/${complaintId}`, { method: 'GET' })
}
