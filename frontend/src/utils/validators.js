// src/utils/validators.js
// Form validation helpers for ACC complaint intake.
// Plain JavaScript (no TypeScript).

/**
 * Validate that a required field is present and non-empty.
 * @param {any} value
 * @param {string} fieldName
 * @returns {string | null} Error message or null if valid
 */
export function required(value, fieldName = 'This field') {
  if (value === null || value === undefined || value === '') {
    return `${fieldName} is required`
  }
  return null
}

/**
 * Validate an email address format.
 * @param {string} value
 * @returns {string | null}
 */
export function email(value) {
  if (!value) return null
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRe.test(value)) {
    return 'Enter a valid email address'
  }
  return null
}

/**
 * Validate a Kenyan phone number format.
 * @param {string} value
 * @returns {string | null}
 */
export function phone(value) {
  if (!value) return null
  const phoneRe = /^(\+254|0)?[17]\d{8}$/
  if (!phoneRe.test(value)) {
    return 'Enter a valid Kenyan phone number'
  }
  return null
}

/**
 * Validate an LSK practicing number format (e.g. P.105/14892/18).
 * @param {string} value
 * @returns {string | null}
 */
export function lskNumber(value) {
  if (!value) return null
  const lskRe = /^P\.\d+\/\d+\/\d+$/
  if (!lskRe.test(value)) {
    return 'Enter a valid LSK number (e.g. P.105/14892/18)'
  }
  return null
}

/**
 * Validate a decimal amount string.
 * @param {string} value
 * @returns {string | null}
 */
export function amount(value) {
  if (!value) return null
  const amountRe = /^\d+(\.\d{1,2})?$/
  if (!amountRe.test(value)) {
    return 'Enter a valid amount'
  }
  return null
}

/**
 * Validate a date string (YYYY-MM-DD).
 * @param {string} value
 * @returns {string | null}
 */
export function date(value) {
  if (!value) return null
  const dateRe = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRe.test(value)) {
    return 'Enter a valid date (YYYY-MM-DD)'
  }
  const parsed = new Date(value)
  if (isNaN(parsed.getTime())) {
    return 'Enter a valid date'
  }
  return null
}

/**
 * Validate a file upload (type and size).
 * @param {File} file
 * @param {Object} options
 * @param {number} [options.maxSizeMB=10]
 * @param {string[]} [options.allowedTypes]
 * @returns {string | null}
 */
export function file(file, { maxSizeMB = 10, allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'] } = {}) {
  if (!file) return null
  if (!allowedTypes.includes(file.type)) {
    return `Unsupported file type: ${file.type}. Allowed: ${allowedTypes.join(', ')}`
  }
  const maxBytes = maxSizeMB * 1024 * 1024
  if (file.size > maxBytes) {
    return `File exceeds ${maxSizeMB} MB limit`
  }
  return null
}

/**
 * Run multiple validators against a value and return the first error.
 * @param {any} value
 * @param {Function[]} validators
 * @returns {string | null}
 */
export function compose(value, validators) {
  for (const validator of validators) {
    const error = validator(value)
    if (error) return error
  }
  return null
}
