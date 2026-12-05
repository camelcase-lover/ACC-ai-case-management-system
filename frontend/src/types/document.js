// src/types/document.js
// Document types as plain JS objects with JSDoc (no TypeScript).

/**
 * @typedef {Object} Document
 * @property {string} id
 * @property {string} complaintId
 * @property {string} originalFilename
 * @property {string} mimeType
 * @property {number} sizeBytes
 * @property {string} processingStatus - 'pending'|'processing'|'completed'|'failed'
 * @property {string} [ocrExcerpt]
 * @property {string} uploadedAt
 */

/**
 * @typedef {Object} UploadDocumentResponse
 * @property {string} id
 * @property {string} complaintId
 * @property {string} originalFilename
 * @property {string} mimeType
 * @property {number} sizeBytes
 * @property {string} processingStatus
 * @property {string} createdAt
 */

/**
 * @typedef {Object} DocumentStatus
 * @property {string} id
 * @property {string} processingStatus
 * @property {string} [ocrStatus]
 * @property {string} [ocrExcerpt]
 * @property {string} [failedReason]
 */
