// src/types/case.js
// Case detail types as plain JS objects with JSDoc (no TypeScript).

/**
 * @typedef {Object} ComplaintDetail
 * @property {string} id
 * @property {string} reference
 * @property {string} complainantName
 * @property {string} [complainantPhone]
 * @property {string} [complainantEmail]
 * @property {string} [complainantCounty]
 * @property {string} advocateName
 * @property {string} [advocateFirm]
 * @property {string} incidentSummary
 * @property {string} [claimedAmount]
 * @property {string} currency
 * @property {string} status
 * @property {string} submittedAt
 */

/**
 * @typedef {Object} CaseDetail
 * @property {ComplaintDetail} complaint
 * @property {import('./document.js').Document[]} documents
 * @property {import('./transaction.js').Transaction[]} transactions
 * @property {import('./transaction.js').ReconciliationSummary} reconciliation
 * @property {AuditEvent[]} auditEvents
 */

/**
 * @typedef {Object} AuditEvent
 * @property {string} id
 * @property {'citizen'|'officer'|'system'} actorType
 * @property {string} [actorId]
 * @property {string} eventType
 * @property {string} createdAt
 * @property {Object<string,unknown>} [details]
 */

/**
 * @typedef {Object} QueueItem
 * @property {string} id
 * @property {string} reference
 * @property {string} complainantName
 * @property {string} advocateName
 * @property {string} primaryCategory
 * @property {number} confidence
 * @property {string} [claimedAmount]
 * @property {string} currency
 * @property {string} [slaDueAt]
 * @property {string} status
 * @property {'HIGH'|'MEDIUM'|'LOW'} severity
 */
