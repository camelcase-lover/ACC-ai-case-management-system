// src/utils/formatDate.js
// Date formatting utilities for ACC frontend.
// Plain JavaScript (no TypeScript).

/**
 * Format an ISO date string to a readable format.
 * @param {string} isoString
 * @param {Object} [options]
 * @param {string} [options.locale='en-KE']
 * @returns {string}
 */
export function formatDate(isoString, { locale = 'en-KE' } = {}) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (isNaN(date.getTime())) return isoString
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Format an ISO date-time string to include time.
 * @param {string} isoString
 * @returns {string}
 */
export function formatDateTime(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (isNaN(date.getTime())) return isoString
  return date.toLocaleString('en-KE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Calculate SLA time remaining from a due date.
 * @param {string} slaDueAt - ISO date string
 * @returns {{ days: number, hours: number, minutes: number, overdue: boolean }}
 */
export function timeRemaining(slaDueAt) {
  if (!slaDueAt) return { days: 0, hours: 0, minutes: 0, overdue: false }
  const due = new Date(slaDueAt)
  const now = new Date()
  const diffMs = due.getTime() - now.getTime()
  const overdue = diffMs < 0
  const absMs = Math.abs(diffMs)
  const minutes = Math.floor(absMs / 60000) % 60
  const hours = Math.floor(absMs / 3600000) % 24
  const days = Math.floor(absMs / 86400000)
  return { days, hours, minutes, overdue }
}
