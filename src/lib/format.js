const TONES = ['blue', 'peach', 'green', 'lilac']

export function toneFor(id) {
  const n = Number(id)
  return TONES[(Number.isFinite(n) ? Math.abs(n) : 0) % TONES.length]
}

export function initials(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || '?'
  )
}

function format(value, timeZone, options) {
  return new Intl.DateTimeFormat('en-US', { timeZone, ...options }).format(new Date(value))
}

export function dateParts(iso, tz) {
  return {
    weekday: format(iso, tz, { weekday: 'short' }),
    day: format(iso, tz, { day: '2-digit' }),
    month: format(iso, tz, { month: 'short' }),
  }
}

export function shortDate(iso, tz) {
  return format(iso, tz, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function timeRange(start, end, tz) {
  const time = { hour: 'numeric', minute: '2-digit' }
  return `${format(start, tz, time)} – ${format(end, tz, time)}`
}

export function todayLine(tz) {
  return format(new Date(), tz, { weekday: 'long', month: 'long', day: '2-digit', year: 'numeric' })
}

export function monthLabel(tz) {
  return format(new Date(), tz, { month: 'long', year: 'numeric' })
}

export function monthKey(value, tz) {
  return format(value, tz, { year: 'numeric', month: '2-digit' })
}

// Combines a date input ("2026-12-11") and a time input ("14:00") into a UTC ISO string.
export function toIso(date, time) {
  if (!date || !time) return null
  const value = new Date(`${date}T${time}`)
  return Number.isNaN(value.getTime()) ? null : value.toISOString()
}

const pad = (n) => String(n).padStart(2, '0')

export function toDateInput(iso) {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function toTimeInput(iso) {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function todayInputValue() {
  return new Date().toLocaleDateString('en-CA')
}

export function overlaps(a, b) {
  return new Date(a.starts_at) < new Date(b.ends_at) && new Date(b.starts_at) < new Date(a.ends_at)
}

export const EVENT_STATUS = {
  draft: { label: 'Draft', tone: 'muted' },
  pending: { label: 'Pending review', tone: 'warn' },
  returned: { label: 'Returned', tone: 'bad' },
  approved: { label: 'Approved', tone: 'ok' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
}
