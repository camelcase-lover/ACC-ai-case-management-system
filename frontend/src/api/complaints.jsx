// src/api/complaints.jsx
// Complaint intake + public tracking API functions.
// Plain JavaScript (no TypeScript).

import { request, BASE_URL } from './client.jsx'

/**
 * Create a complaint. POST /complaints.
 * @param {import('../types/complaint.js').CreateComplaintRequest} payload
 * @returns {Promise<import('../types/complaint.js').CreateComplaintResponse>}
 */
export async function createComplaint(payload) {
  const body = payload instanceof FormData ? payload : complaintFormData(payload)
  return request(`${BASE_URL}/v1/submit/complaint`, {
    method: 'POST',
    body,
  })
}

export function complaintFormData(payload) {
  const body = new FormData()
  const fields = [
    'complainant_name', 'complainant_phone', 'complainant_email', 'incident_county',
    'advocate_name', 'law_firm', 'lsk_practising_number', 'date_of_incident',
    'disputed_amount', 'description',
  ]
  fields.forEach((field) => {
    if (payload[field] !== undefined && payload[field] !== null) body.append(field, payload[field])
  })
  ;(payload.documents || []).forEach((file) => body.append('documents', file, file.name))
  return body
}

/**
 * Track a complaint by reference. GET /tracking/{reference}.
 * @param {string} reference
 * @returns {Promise<import('../types/complaint.js').TrackingResponse>}
 */
export async function trackComplaint(reference) {
  return request(`${BASE_URL}/tracking/${encodeURIComponent(reference)}`, {
    method: 'GET',
  })
}
