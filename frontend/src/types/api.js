// src/types/api.js
// Shared API types implemented as plain JS objects with JSDoc (no TypeScript).

/**
 * @typedef {Object} ErrorResponse
 * @property {Object} error
 * @property {string} error.code
 * @property {string} error.message
 * @property {Object<string,string>} [error.details]
 */

/**
 * @typedef {Object} ApiError
 * @property {number} status
 * @property {string} code
 * @property {string} message
 * @property {Object<string,string>} [details]
 */

/**
 * @template T
 * @typedef {Object} Paginated
 * @property {T[]} items
 * @property {number} limit
 * @property {number} offset
 * @property {number} total
 */

/** @type {Set<'pending'|'confirmed'|'corrected'|'rejected'>} */
export const ReviewStatus = new Set(['pending', 'confirmed', 'corrected', 'rejected'])

/** @type {Set<'submitted'|'triage'|'awaiting_info'|'investigation'|'ihadr_mediation'|'tribunal_referral'|'resolved'>} */
export const ComplaintStatus = new Set([
  'submitted',
  'triage',
  'awaiting_info',
  'investigation',
  'ihadr_mediation',
  'tribunal_referral',
  'resolved',
])

/** @type {Set<'pending'|'processing'|'completed'|'failed'>} */
export const DocStatus = new Set(['pending', 'processing', 'completed', 'failed'])
