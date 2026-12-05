// Shared form validation for the sign-in and sign-up pages.
// Every validator returns an error message, or '' when the value is fine.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateName(value) {
  const name = value.trim()
  if (!name) return 'Full name is required.'
  if (name.length < 2) return 'Name must be at least 2 characters.'
  if (name.length > 160) return 'Name must be 160 characters or fewer.'
  return ''
}

export function validateEmail(value) {
  const email = value.trim()
  if (!email) return 'Email is required.'
  if (email.length > 254) return 'Email is too long.'
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address, like you@campus.edu.'
  return ''
}

export const PASSWORD_RULES = [
  { key: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { key: 'upper', label: 'One capital letter', test: (value) => /[A-Z]/.test(value) },
  { key: 'digit', label: 'One digit', test: (value) => /\d/.test(value) },
  { key: 'special', label: 'One special character (e.g. ! @ # $)', test: (value) => /[^A-Za-z0-9\s]/.test(value) },
]

export function validatePassword(value) {
  if (!value) return 'Password is required.'
  if (value.length > 256) return 'Password must be 256 characters or fewer.'
  const missing = PASSWORD_RULES.filter((rule) => !rule.test(value))
  if (missing.length > 0) return `Password needs: ${missing.map((rule) => rule.label.toLowerCase()).join(', ')}.`
  return ''
}

export function validateConfirm(password, confirm) {
  if (!confirm) return 'Please confirm your password.'
  if (confirm !== password) return 'Passwords do not match.'
  return ''
}
