const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function fail(status, message, details) {
  const error = new Error(message)
  error.name = 'ApiError'
  error.status = status
  error.details = details
  throw error
}

const at = (days, hour, minute = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

let nextId = 100
const newId = () => nextId++

const USERS = {
  student: { id: 4, name: 'Demo Student', role: 'student' },
  coordinator: { id: 2, name: 'Coding Coordinator', role: 'coordinator' },
  admin: { id: 1, name: 'Faculty Admin', role: 'admin' },
}
const SESSION_KEY = 'mock_user'
const currentUser = () => JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
const saveUser = (user) => {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return user
}

// ---- data ----
const clubs = [
  { id: 1, name: 'Coding Club', category: 'Technology', description: 'Workshops and hackathons' },
  { id: 2, name: 'Photography Club', category: 'Arts', description: 'Campus photography and exhibitions' },
  { id: 3, name: 'Debate Society', category: 'Literature', description: 'Weekly debates and parliamentary sessions' },
  { id: 4, name: 'Robotics Club', category: 'Technology', description: 'Build bots and enter competitions' },
]
const venues = [
  { id: 1, name: 'Seminar Hall' },
  { id: 2, name: 'Auditorium' },
  { id: 3, name: 'Computer Lab' },
]
const COORDINATED = [1, 4]

const coordinators = [
  { id: 2, name: 'Coding Coordinator', email: 'coding@clubhive.test' },
  { id: 3, name: 'Photography Coordinator', email: 'photo@clubhive.test' },
]
const clubCoordinators = { 1: [2], 2: [3], 3: [], 4: [2] }

function makeEvent(id, title, club_id, venue_id, starts_at, ends_at, status, extra = {}) {
  const club = clubs.find((c) => c.id === club_id)
  const venue = venues.find((v) => v.id === venue_id)
  return {
    id, title, description: '', club_id, club_name: club.name, venue_id, venue_name: venue.name,
    starts_at, ends_at, capacity: 30, reserved_seats: 0, status, review_reason: null,
    confirmed: 0, waitlisted: 0, co_hosts: [], ...extra,
  }
}
const events = [
  makeEvent(1, 'Welcome meetup', 1, 1, at(2, 11), at(2, 12), 'approved', { confirmed: 3 }),
  makeEvent(2, 'Coding workshop', 1, 1, at(7, 14), at(7, 15), 'approved'),
  makeEvent(3, 'Campus photography', 2, 1, at(7, 14, 30), at(7, 15, 30), 'pending'), // clashes with #2
  makeEvent(4, 'Debate night', 3, 2, at(9, 17), at(9, 19), 'approved', { capacity: 2, confirmed: 2 }), // full
  makeEvent(5, 'Robotics demo day', 4, 3, at(12, 10), at(12, 12), 'pending'),
  makeEvent(6, 'Photo walk', 2, 2, at(5, 16), at(5, 17), 'returned', { review_reason: 'Please choose a different venue.' }),
  makeEvent(7, 'Hack night', 1, 3, at(4, 18), at(4, 20), 'draft'),
]

const registrations = [
  { id: 1, event_id: 1, student_id: 4, status: 'confirmed', name: 'Demo Student', email: 'student@clubhive.test', attended_at: null },
  { id: 2, event_id: 1, student_id: 11, status: 'confirmed', name: 'Aarav Mehta', email: 'aarav@campus.test', attended_at: null },
  { id: 3, event_id: 1, student_id: 12, status: 'confirmed', name: 'Meera Nair', email: 'meera@campus.test', attended_at: at(0, 9) },
]

const memberships = [
  { id: 1, club_id: 1, club_name: 'Coding Club', student_id: 4, status: 'approved', name: 'Demo Student', email: 'student@clubhive.test' },
  { id: 2, club_id: 2, club_name: 'Photography Club', student_id: 4, status: 'pending', name: 'Demo Student', email: 'student@clubhive.test' },
  { id: 3, club_id: 3, club_name: 'Debate Society', student_id: 4, status: 'rejected', name: 'Demo Student', email: 'student@clubhive.test' },
  { id: 4, club_id: 1, club_name: 'Coding Club', student_id: 11, status: 'pending', name: 'Aarav Mehta', email: 'aarav@campus.test' },
  { id: 5, club_id: 1, club_name: 'Coding Club', student_id: 12, status: 'pending', name: 'Meera Nair', email: 'meera@campus.test' },
  { id: 6, club_id: 1, club_name: 'Coding Club', student_id: 13, status: 'approved', name: 'Rohan Das', email: 'rohan@campus.test' },
]

const history = [
  { id: 1, title: 'Intro to Git', club_name: 'Coding Club', starts_at: at(-10, 15) },
  { id: 2, title: 'Portrait basics', club_name: 'Photography Club', starts_at: at(-6, 16) },
  { id: 3, title: 'Open mic night', club_name: 'Debate Society', starts_at: at(-3, 18) },
]
const passport = {
  total_events: 3,
  clubs: [
    { club_id: 1, club_name: 'Coding Club', events_attended: 1 },
    { club_id: 2, club_name: 'Photography Club', events_attended: 1 },
    { club_id: 3, club_name: 'Debate Society', events_attended: 1 },
  ],
}

const demands = [
  { id: 1, title: 'Intro to Figma workshop', description: 'Beginner friendly UI design session.', votes: 12, voted: false, status: 'open', claimed_by: null, scheduled_event_id: null, starts_at: null },
  { id: 2, title: 'Open mic night', description: 'Poetry, music and stand-up.', votes: 8, voted: true, status: 'claimed', claimed_by: 'Debate Society', scheduled_event_id: null, starts_at: null },
  { id: 3, title: 'Sunrise photo walk', description: '', votes: 5, voted: false, status: 'scheduled', claimed_by: 'Photography Club', scheduled_event_id: 6, starts_at: at(5, 6) },
]

// ---- helpers ----
const overlap = (a, b) => new Date(a.starts_at) < new Date(b.ends_at) && new Date(a.ends_at) > new Date(b.starts_at)
const brief = ({ id, title, venue_id, starts_at, ends_at }) => ({ id, title, venue_id, starts_at, ends_at })
const conflictsOf = (e) =>
  events.filter((x) => x.id !== e.id && x.venue_id === e.venue_id && x.status === 'approved' && overlap(x, e)).map(brief)
const view = (e) => ({ ...e, seats_left: e.capacity - e.confirmed, reserved_remaining: 0 })
const find = (list, id, label = 'Record') => list.find((item) => item.id === id) ?? fail(404, `${label} not found`)
const byStart = (a, b) => new Date(a.starts_at) - new Date(b.starts_at)

// ---- routes: "METHOD /path/with/:id" ----
const routes = {
  'GET /config': () => ({ campus_time_zone: 'Asia/Kolkata' }),
  'GET /auth/me': ({ me }) => me ?? fail(401, 'Log in to continue'),
  'POST /auth/login': ({ body }) => {
    const email = String(body.email).toLowerCase()
    const role = email.includes('faculty') ? 'admin' : /coding|photo|coord/.test(email) ? 'coordinator' : 'student'
    return saveUser({ ...USERS[role], email })
  },
  'POST /auth/signup': ({ body }) =>
    saveUser({ id: newId(), name: body.name, email: body.email, role: 'student' }), // brand-new student: empty data
  'POST /auth/logout': () => {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  },

  // clubs & venues
  'GET /clubs': ({ query }) => {
    const category = query.get('category')
    return clubs.filter((c) => !category || c.category.toLowerCase() === category.toLowerCase())
  },
  'POST /clubs': ({ body }) => {
    const club = { id: newId(), name: body.name, category: body.category, description: body.description || '' }
    clubs.push(club)
    return club
  },
  'GET /venues': () => venues,
  'GET /me/clubs': () => clubs.filter((c) => COORDINATED.includes(c.id)),
  'GET /coordinators': () => coordinators,
  'POST /coordinators': ({ body }) => {
    const email = String(body.email).toLowerCase()
    if (coordinators.some((c) => c.email === email)) fail(409, 'Record already exists')
    const person = { id: newId(), name: body.name, email }
    coordinators.push(person)
    return { ...person, role: 'coordinator' }
  },
  'GET /clubs/:id/coordinators': ({ id }) =>
    coordinators.filter((c) => (clubCoordinators[id] ?? []).includes(c.id)),
  'POST /clubs/:id/coordinators': ({ id, body }) => {
    find(clubs, id, 'Club')
    if (!coordinators.some((c) => c.id === body.user_id)) fail(404, 'Coordinator not found')
    const list = (clubCoordinators[id] ??= [])
    if (list.includes(body.user_id)) fail(409, 'Already assigned')
    list.push(body.user_id)
    return { club_id: id, user_id: body.user_id }
  },
  'DELETE /clubs/:id/coordinators/:id': ({ ids }) => {
    const [clubId, userId] = ids
    clubCoordinators[clubId] = (clubCoordinators[clubId] ?? []).filter((x) => x !== userId)
    return { club_id: clubId, user_id: userId }
  },

  // memberships
  'POST /clubs/:id/memberships': ({ id, me }) => {
    const club = find(clubs, id, 'Club')
    if (memberships.some((m) => m.club_id === id && m.student_id === me.id)) fail(409, 'Record already exists')
    const m = { id: newId(), club_id: id, club_name: club.name, student_id: me.id, status: 'pending', name: me.name, email: me.email }
    memberships.push(m)
    return m
  },
  'GET /me/memberships': ({ me }) => memberships.filter((m) => m.student_id === me.id),
  'GET /clubs/:id/memberships': ({ id, query }) => {
    const status = query.get('status')
    return memberships.filter((m) => m.club_id === id && (!status || m.status === status))
  },
  'PATCH /memberships/:id': ({ id, body }) => {
    const m = find(memberships, id, 'Membership')
    if (m.status !== 'pending') fail(409, 'Request already reviewed')
    m.status = body.status
    return m
  },

  // events
  'GET /events': () =>
    events.filter((e) => e.status === 'approved' && new Date(e.ends_at) > new Date()).sort(byStart).map(view),
  'GET /manage/events': ({ me, query }) => {
    const status = query.get('status')
    return events
      .filter((e) => (me.role === 'coordinator' ? COORDINATED.includes(e.club_id) : true))
      .filter((e) => !status || e.status === status)
      .sort(byStart)
      .map(view)
  },
  'POST /events': ({ body }) => {
    const club = find(clubs, body.club_id, 'Club')
    const venue = find(venues, body.venue_id, 'Venue')
    if (new Date(body.ends_at) <= new Date(body.starts_at)) fail(400, 'End must follow start')
    const e = makeEvent(newId(), body.title, club.id, venue.id, body.starts_at, body.ends_at, 'draft', { capacity: body.capacity, description: body.description || '' })
    events.push(e)
    return view(e)
  },
  'POST /events/:id/submit': ({ id }) => {
    const e = find(events, id, 'Event')
    if (!['draft', 'returned'].includes(e.status)) fail(409, 'Submit a draft or returned event')
    Object.assign(e, { status: 'pending', review_reason: null })
    return view(e)
  },
  'PATCH /events/:id': ({ id, body }) => {
    const e = find(events, id, 'Event')
    if (e.status === 'cancelled') fail(409, 'Cancelled event')
    const next = { ...e, ...body }
    if (new Date(next.ends_at) <= new Date(next.starts_at)) fail(400, 'End must follow start')
    if (e.confirmed > next.capacity) fail(409, 'Capacity is below existing registrations')
    const venue = find(venues, next.venue_id, 'Venue')
    // Like the real backend: any edit sends the event back to draft.
    Object.assign(e, body, { venue_name: venue.name, status: 'draft', review_reason: null })
    return view(e)
  },
  'POST /events/:id/cancel': ({ id }) => {
    const e = find(events, id, 'Event')
    if (new Date(e.ends_at) <= new Date()) fail(409, 'Event has already ended')
    registrations.forEach((r) => {
      if (r.event_id === id) r.status = 'cancelled'
    })
    Object.assign(e, { status: 'cancelled', confirmed: 0, waitlisted: 0 })
    return view(e)
  },
  'GET /events/:id/conflicts': ({ id }) => conflictsOf(find(events, id, 'Event')),
  'POST /events/:id/review': ({ id, body }) => {
    const e = find(events, id, 'Event')
    if (e.status !== 'pending') fail(409, 'Only pending events can be reviewed')
    if (body.decision === 'return') {
      if (!body.reason) fail(400, 'Provide a reason for revision')
      Object.assign(e, { status: 'returned', review_reason: body.reason })
    } else {
      const conflicts = conflictsOf(e)
      if (conflicts.length) fail(409, 'Venue already booked', { conflicts })
      e.status = 'approved'
    }
    return view(e)
  },

  // registrations & attendance
  'POST /events/:id/registrations': ({ id, body, me }) => {
    const e = find(events, id, 'Event')
    const mine = registrations.filter((r) => r.student_id === me.id && r.status !== 'cancelled')
    if (mine.some((r) => r.event_id === id)) fail(409, 'Record already exists')
    if (!body?.allow_clash) {
      const clashes = mine
        .filter((r) => r.status === 'confirmed')
        .map((r) => events.find((x) => x.id === r.event_id))
        .filter((x) => x && overlap(x, e))
      if (clashes.length) fail(409, 'Schedule clash', { conflicts: clashes.map(brief) })
    }
    const status = e.confirmed < e.capacity ? 'confirmed' : 'waitlisted'
    if (status === 'confirmed') e.confirmed++
    else e.waitlisted++
    const reg = { id: newId(), event_id: id, student_id: me.id, status, name: me.name, email: me.email, attended_at: null }
    registrations.push(reg)
    return reg
  },
  'DELETE /events/:id/registrations/me': ({ id, me }) => {
    const reg = registrations.find((r) => r.event_id === id && r.student_id === me.id && r.status !== 'cancelled')
    if (!reg) fail(404, 'Registration not found')
    const e = find(events, id, 'Event')
    if (reg.status === 'confirmed') e.confirmed--
    else e.waitlisted--
    reg.status = 'cancelled'
    return null
  },
  'GET /me/registrations': ({ me }) => registrations.filter((r) => r.student_id === me.id),
  'GET /events/:id/registrations': ({ id }) => registrations.filter((r) => r.event_id === id),
  'PATCH /registrations/:id/attendance': ({ id }) => {
    const reg = find(registrations, id, 'Registration')
    reg.attended_at = new Date().toISOString()
    return reg
  },
  'GET /me/history': () => history,
  'GET /me/passport': () => passport,

  // demand board
  'GET /demands': () => [...demands].sort((a, b) => b.votes - a.votes),
  'POST /demands': ({ body }) => {
    if (!String(body.title ?? '').trim()) fail(400, 'Title is required')
    const d = {
      id: newId(), title: body.title, description: body.description || '', votes: 1, voted: true,
      status: 'open', claimed_by: null, scheduled_event_id: null, starts_at: null,
    }
    demands.push(d)
    return d
  },
  'POST /demands/:id/votes': ({ id }) => {
    const d = find(demands, id, 'Demand')
    if (!d.voted) {
      d.voted = true
      d.votes++
    }
    return { voted: true }
  },
  'DELETE /demands/:id/votes': ({ id }) => {
    const d = find(demands, id, 'Demand')
    if (d.voted) {
      d.voted = false
      d.votes--
    }
    return { voted: false }
  },
}

const PUBLIC = new Set(['GET /config', 'GET /auth/me', 'POST /auth/login', 'POST /auth/signup', 'POST /auth/logout'])

export async function mockApi(path, { method = 'GET', body } = {}) {
  await delay(150)
  const [pathname, search = ''] = path.split('?')
  const parts = pathname.split('/').filter(Boolean)
  const key = `${method} /${parts.map((p) => (/^\d+$/.test(p) ? ':id' : p)).join('/')}`
  const ids = parts.filter((p) => /^\d+$/.test(p)).map(Number)
  const id = ids[0]
  const me = currentUser()

  if (!me && !PUBLIC.has(key)) fail(401, 'Log in to continue')
  const handler = routes[key]
  if (!handler) fail(404, `Mock route not built yet: ${key}`)
  return structuredClone(handler({ id, ids, body, query: new URLSearchParams(search), me }))
}