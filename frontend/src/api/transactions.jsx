// src/api/transactions.jsx
// Transaction review API functions.
// Plain JavaScript (no TypeScript).

import { request, BASE_URL, ApiError } from './client.jsx'

/**
 * Review a transaction (confirm/correct/reject). PATCH /officer/transactions/{id}.
 * @param {string} transactionId
 * @param {import('../types/transaction.js').ReviewTransactionRequest} payload
 * @returns {Promise<import('../types/transaction.js').ReviewTransactionResponse>}
 */
export async function reviewTransaction(transactionId, payload) {
  return request(`${BASE_URL}/officer/transactions/${transactionId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}
