// One place for every request to the Express API.
// - Cookies are sent with credentials: 'include' (the session cookie lives there).
// - Errors become ApiError with the server's message and optional details.

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'include',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Can’t reach the server. Is the backend running on port 3000?', 0)
  }

  if (response.status === 204) return null

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (${response.status})`, response.status, data?.details)
  }
  return data
}

// Turns validation details from the API into one readable sentence.
export function describeError(error) {
  const details = error?.details
  if (Array.isArray(details) && details.length > 0 && details[0]?.message) {
    return details.map((d) => (d.field ? `${d.field}: ${d.message}` : d.message)).join('. ')
  }
  return error?.message || 'Something went wrong.'
}
