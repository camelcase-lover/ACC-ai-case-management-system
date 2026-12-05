// src/api/complaints.jsx
// Complaint intake + public tracking API functions.
// Plain JavaScript (no TypeScript).

import { request, BASE_URL, ApiError } from './client.jsx'

/**
 * Create a complaint. POST /complaints.
 * @param {import('../types/complaint.js').CreateComplaintRequest} payload
 * @returns {Promise<import('../types/complaint.js').CreateComplaintResponse>}
 */
export async function createComplaint(payload) {
  return request(`${BASE_URL}/complaints`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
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
