// src/types/transaction.js
// Transaction and reconciliation types as plain JS objects with JSDoc (no TypeScript).

/**
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {string} complaintId
 * @property {string} documentId
 * @property {string} [transactionDate] - YYYY-MM-DD
 * @property {string} amount - decimal string
 * @property {string} currency
 * @property {string} [payer]
 * @property {string} [payee]
 * @property {string} [referenceText]
 * @property {number} [sourcePage]
 * @property {string} [sourceExcerpt]
 * @property {number} [extractionConfidence] - 0-1
 * @property {string} reviewStatus - 'pending'|'confirmed'|'corrected'|'rejected'
 * @property {string} [correctedAmount]
 * @property {string} [reviewedBy]
 * @property {string} [reviewedAt]
 */

/**
 * @typedef {Object} ReviewTransactionRequest
 * @property {string} reviewStatus
 * @property {string} [correctedAmount]
 * @property {string} [note]
 */

/**
 * @typedef {Object} ReviewTransactionResponse
 * @property {string} id
 * @property {string} reviewStatus
 * @property {string} [correctedAmount]
 * @property {string} reviewedBy
 * @property {string} reviewedAt
 * @property {{verifiedTotal:string, difference:string}} reconciliation
 */

/**
 * @typedef {Object} ReconciliationSummary
 * @property {string} claimedAmount
 * @property {string} verifiedTotal
 * @property {string} difference
 * @property {string} currency
 */
