import { api } from './client'

// Every function below maps to one route from the backend API reference.

function query(params) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value)
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

// ---- Clubs, venues, membership ----
export const listClubs = (category) => api(`/clubs${query({ category })}`)
export const createClub = (body) => api('/clubs', { method: 'POST', body })
export const listVenues = () => api('/venues')
export const createVenue = (body) => api('/venues', { method: 'POST', body })
export const updateVenue = (venueId, body) => api(`/venues/${venueId}`, { method: 'PATCH', body })
export const deleteVenue = (venueId) => api(`/venues/${venueId}`, { method: 'DELETE' })
export const getMyClubs = () => api('/me/clubs')
export const requestMembership = (clubId) => api(`/clubs/${clubId}/memberships`, { method: 'POST' })
export const getMyMemberships = () => api('/me/memberships')
export const getClubMemberships = (clubId, status) =>
  api(`/clubs/${clubId}/memberships${query({ status })}`)
export const decideMembership = (membershipId, status) =>
  api(`/memberships/${membershipId}`, { method: 'PATCH', body: { status } })

// ---- Events ----
export const listEvents = () => api('/events')
export const manageEvents = (status) => api(`/manage/events${query({ status })}`)
export const createEvent = (body) => api('/events', { method: 'POST', body })
export const submitEvent = (eventId) => api(`/events/${eventId}/submit`, { method: 'POST' })
export const eventConflicts = (eventId) => api(`/events/${eventId}/conflicts`)
export const reviewEvent = (eventId, body) =>
  api(`/events/${eventId}/review`, { method: 'POST', body })

// ---- Registration, attendance, history ----
export const registerForEvent = (eventId, allowClash = false) =>
  api(`/events/${eventId}/registrations`, { method: 'POST', body: { allow_clash: allowClash } })
export const cancelRegistration = (eventId) =>
  api(`/events/${eventId}/registrations/me`, { method: 'DELETE' })
export const getMyRegistrations = () => api('/me/registrations')
export const getEventRegistrations = (eventId) => api(`/events/${eventId}/registrations`)
export const checkIn = (registrationId) =>
  api(`/registrations/${registrationId}/attendance`, { method: 'PATCH' })
export const getHistory = () => api('/me/history')
export const getPassport = () => api('/me/passport')

// ---- Faculty: coordinators ----
export const listCoordinators = () => api('/coordinators')
export const createCoordinator = (body) => api('/coordinators', { method: 'POST', body })
export const getClubCoordinators = (clubId) => api(`/clubs/${clubId}/coordinators`)
export const assignCoordinator = (clubId, userId) =>
  api(`/clubs/${clubId}/coordinators`, { method: 'POST', body: { user_id: userId } })
export const removeCoordinator = (clubId, userId) =>
  api(`/clubs/${clubId}/coordinators/${userId}`, { method: 'DELETE' })

// ---- Event editing and cancelling ----
export const updateEvent = (eventId, body) => api(`/events/${eventId}`, { method: 'PATCH', body })
export const cancelEvent = (eventId) => api(`/events/${eventId}/cancel`, { method: 'POST' })

// ---- Demand board ----
export const listDemands = () => api('/demands')
export const createDemand = (body) => api('/demands', { method: 'POST', body })
export const voteDemand = (demandId) => api(`/demands/${demandId}/votes`, { method: 'POST' })
export const unvoteDemand = (demandId) => api(`/demands/${demandId}/votes`, { method: 'DELETE' })
export const claimDemand = (demandId, clubId) =>
  api(`/demands/${demandId}/claim`, { method: 'POST', body: { club_id: clubId } })
export const createEventFromDemand = (demandId, body) =>
  api(`/demands/${demandId}/event`, { method: 'POST', body })

// ---- Volunteer shifts & applications ----
export const listShifts = (eventId) => api(`/shifts${query({ event_id: eventId })}`)
export const getEventShifts = (eventId) => api(`/events/${eventId}/shifts`)
export const createShift = (eventId, body) => api(`/events/${eventId}/shifts`, { method: 'POST', body })
export const cancelShift = (shiftId) => api(`/shifts/${shiftId}`, { method: 'DELETE' })
export const applyForShift = (shiftId) => api(`/shifts/${shiftId}/applications`, { method: 'POST' })
export const getShiftApplications = (shiftId) => api(`/shifts/${shiftId}/applications`)
export const decideApplication = (applicationId, status) =>
  api(`/applications/${applicationId}`, { method: 'PATCH', body: { status } })
export const getMyShifts = () => api('/me/shifts')

// ---- Resources & equipment loans ----
export const listResources = () => api('/resources')
export const createResource = (body) => api('/resources', { method: 'POST', body })
export const listLoans = () => api('/loans')
export const requestLoan = (eventId, resourceId) =>
  api(`/events/${eventId}/loans`, { method: 'POST', body: { resource_id: resourceId } })
export const updateLoan = (loanId, status) =>
  api(`/loans/${loanId}`, { method: 'PATCH', body: { status } })

// ---- Faculty: manage a coordinator's details and password ----
export const updateCoordinator = (userId, body) => api(`/coordinators/${userId}`, { method: 'PATCH', body })
