// src/types/complaint.js
// Complaint types as plain JS objects with JSDoc (no TypeScript).

/**
 * @typedef {Object} CreateComplaintRequest
 * @property {string} complainantName
 * @property {string} [complainantPhone]
 * @property {string} [complainantEmail]
 * @property {string} [complainantCounty]
 * @property {string} advocateName
 * @property {string} [advocateFirm]
 * @property {string} [advocateLskNumber]
 * @property {string} [disputeCategory]
 * @property {string} [incidentDate] - YYYY-MM-DD
 * @property {string} incidentSummary
 * @property {string} [claimedAmount] - decimal string
 * @property {string} [currency] - ISO 4217, default KES
 */

/**
 * @typedef {Object} CreateComplaintResponse
 * @property {string} id - UUID
 * @property {string} reference - e.g. ACC-2026-0419
 * @property {string} status
 * @property {string} createdAt - ISO-8601 UTC
 */

/**
 * @typedef {Object} TrackingResponse
 * @property {string} reference
 * @property {string} status
 * @property {string} advocateName
 * @property {string} disputeCategory
 * @property {string} assignedOfficer
 * @property {string} submittedAt
 * @property {Array<{stage:string, completed:boolean, active?:boolean}>} progress
 * @property {{heading:string, message:string}} [actionRequested]
 */
