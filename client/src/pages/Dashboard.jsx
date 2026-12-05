import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Dashboard.css'

const roleContent = {
  student: {
    name: 'Student',
    greeting: 'Your campus, your way.',
    subtitle: 'Find something you love doing with people who love it too.',
    navigation: [
      ['overview', 'Overview', 'grid'],
      ['discover', 'Discover clubs', 'compass'],
      ['calendar', 'Campus calendar', 'calendar'],
      ['memberships', 'My memberships', 'users'],
      ['activity', 'My activity', 'chart'],
    ],
  },
  coordinator: {
    name: 'Coordinator',
    greeting: 'Make things happen.',
    subtitle: 'Your club is growing. Here’s what needs your attention.',
    navigation: [
      ['overview', 'Overview', 'grid'],
      ['memberships', 'Membership requests', 'users'],
      ['events', 'Events & planning', 'calendar'],
      ['attendance', 'Attendance', 'check'],
    ],
  },
  faculty: {
    name: 'Faculty admin',
    greeting: 'A clear view of campus life.',
    subtitle: 'Review club events and keep every campus space in sync.',
    navigation: [
      ['overview', 'Overview', 'grid'],
      ['approvals', 'Event approvals', 'check'],
      ['venues', 'Venue schedule', 'calendar'],
      ['clubs', 'Club directory', 'users'],
    ],
  },
}

const initialEvents = [
  {
    id: 'build-night',
    name: 'Campus Build Night',
    club: 'Tech Collective',
    date: 'Tue, Dec 08',
    time: '2:00 – 3:00 PM',
    venue: 'Seminar Hall',
    attendees: 32,
    status: 'Approved',
    color: 'blue',
  },
  {
    id: 'make-matter',
    name: 'Make It Matter',
    club: 'Design Society',
    date: 'Tue, Dec 08',
    time: '2:30 – 3:30 PM',
    venue: 'Seminar Hall',
    attendees: 18,
    status: 'Pending review',
    color: 'peach',
    conflict: true,
  },
  {
    id: 'green-campus',
    name: 'A Greener Campus',
    club: 'Campus Green',
    date: 'Thu, Dec 10',
    time: '10:00 – 11:30 AM',
    venue: 'South Lawn',
    attendees: 24,
    status: 'Pending review',
    color: 'green',
  },
]

const clubs = [
  { name: 'Tech Collective', category: 'Technology', members: 84, color: 'blue', initials: 'TC', description: 'Build, experiment, and learn together.' },
  { name: 'Design Society', category: 'Arts & culture', members: 56, color: 'peach', initials: 'DS', description: 'A home for curious minds and makers.' },
  { name: 'Campus Green', category: 'Community', members: 42, color: 'green', initials: 'CG', description: 'Small actions for a greener campus.' },
  { name: 'Film Circle', category: 'Arts & culture', members: 37, color: 'lilac', initials: 'FC', description: 'Watch closely. Talk about everything.' },
]

const requests = [
  { name: 'Aarav Mehta', initials: 'AM', detail: 'Interested in event photography', time: '12 min ago', color: 'blue' },
  { name: 'Maya Patel', initials: 'MP', detail: 'Joined 2 campus events', time: '1 hour ago', color: 'peach' },
  { name: 'Rohan Shah', initials: 'RS', detail: 'Interested in visual design', time: '3 hours ago', color: 'green' },
]

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.7 8.3-2.1 5.3-5.3 2.1 2.1-5.3 5.3-2.1Z" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01" /></>,
    users: <><path d="M16 20v-1.6a3.4 3.4 0 0 0-3.4-3.4H6.4A3.4 3.4 0 0 0 3 18.4V20" /><circle cx="9.5" cy="7.5" r="3.5" /><path d="M21 20v-1.6a3.4 3.4 0 0 0-2.6-3.3M15.5 4.2a3.5 3.5 0 0 1 0 6.7" /></>,
    chart: <><path d="M4 19.5V12m5 7.5V5m5 14.5v-10m5 10V3.5M3 20.5h18" /></>,
    check: <><path d="m5 12.5 4.2 4.2L19.5 6" /><circle cx="12" cy="12" r="9" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 19V9m0 4c-4.2 0-6.2-2.1-6.2-5.8C9.4 7.2 12 9 12 13Zm0-1c0-4.2 2.2-6.5 6.2-6.5 0 4.1-2.1 6.5-6.2 6.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 19h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

function StatCard({ label, value, note, icon, tone }) {
  return (
    <article className="portal-stat-card">
      <span className={`portal-stat-icon ${tone}`}><Icon name={icon} /></span>
      <span className="portal-stat-label">{label}</span>
      <strong>{value}</strong>
      <span className="portal-stat-note">{note}</span>
    </article>
  )
}

function Avatar({ initials, color = 'green', small = false }) {
  return <span className={`portal-avatar avatar-${color}${small ? ' avatar-small' : ''}`}>{initials}</span>
}

function PortalEvent({ event, action, actionText, disabled = false }) {
  return (
    <article className="portal-event-row">
      <div className={`portal-event-date ${event.color}`}>
        <span>{event.date.split(', ')[0]}</span>
        <strong>{event.date.split(' ')[2]}</strong>
      </div>
      <div className="portal-event-info">
        <strong>{event.name}</strong>
        <span>{event.club} <i>·</i> {event.time}</span>
        <span className="event-venue"><Icon name="pin" size={13} /> {event.venue}</span>
      </div>
      {event.status && <span className={`portal-status ${event.status === 'Approved' ? 'status-approved' : 'status-pending'}`}>{event.status}</span>}
      {action && (
        <button className="portal-small-button" type="button" onClick={action} disabled={disabled}>
          {actionText}
        </button>
      )}
    </article>
  )
}

function StudentContent({ active, registrations, setRegistrations, membership, setMembership, onNavigate }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const filteredClubs = clubs.filter((club) => (
    club.name.toLowerCase().includes(query.toLowerCase())
    && (category === 'All categories' || club.category === category)
  ))
  const approvedEvents = initialEvents.filter((event) => event.status === 'Approved')

  if (active === 'discover') {
    return (
      <section className="portal-view">
        <div className="portal-view-heading">
          <div><p className="portal-kicker">MAKE YOURSELF AT HOME</p><h2>Find your people</h2><p>There’s a club for the things you love — and the things you haven’t tried yet.</p></div>
          <span className="portal-result-count">{filteredClubs.length} clubs to explore</span>
        </div>
        <div className="portal-filter-row">
          <label className="portal-search"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search clubs..." /></label>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
            <option>All categories</option><option>Technology</option><option>Arts &amp; culture</option><option>Community</option>
          </select>
        </div>
        <div className="portal-club-grid">
          {filteredClubs.map((club) => (
            <article className="portal-club-card" key={club.name}>
              <div className={`portal-club-mark ${club.color}`}>{club.initials}</div>
              <span className="portal-club-category">{club.category}</span>
              <h3>{club.name}</h3>
              <p>{club.description}</p>
              <div className="portal-club-foot"><span><Icon name="users" size={14} /> {club.members} members</span>
                <button className={membership[club.name] ? 'portal-joined-button' : 'portal-outline-button'} type="button" onClick={() => setMembership({ ...membership, [club.name]: !membership[club.name] })}>
                  {membership[club.name] ? 'Requested' : 'Join club'}
                </button>
              </div>
            </article>
          ))}
          {filteredClubs.length === 0 && <p className="portal-empty">No clubs match that search. Try another name or category.</p>}
        </div>
      </section>
    )
  }

  if (active === 'calendar') {
    return (
      <section className="portal-view">
        <div className="portal-view-heading">
          <div><p className="portal-kicker">WHAT’S HAPPENING</p><h2>Campus calendar</h2><p>Discover what’s coming up and save a spot for yourself.</p></div>
          <button type="button" className="portal-outline-button"><Icon name="calendar" size={15} /> December 2026</button>
        </div>
        <div className="portal-event-list">
          {approvedEvents.map((event) => (
            <PortalEvent
              key={event.id}
              event={event}
              action={() => setRegistrations({ ...registrations, [event.id]: !registrations[event.id] })}
              actionText={registrations[event.id] ? 'Cancel' : 'Register'}
            />
          ))}
        </div>
        <div className="portal-info-banner"><Icon name="check" /><span><strong>Open to everyone</strong> Approved campus events are open to all students. Seats are limited, so reserve yours early.</span></div>
      </section>
    )
  }

  if (active === 'memberships') {
    const joined = clubs.filter((club) => membership[club.name])
    return (
      <section className="portal-view">
        <div className="portal-view-heading">
          <div><p className="portal-kicker">YOUR COMMUNITIES</p><h2>My memberships</h2><p>Keep up with the clubs you’ve asked to join.</p></div>
          <span className="portal-result-count">{joined.length} requests sent</span>
        </div>
        {joined.length > 0 ? (
          <div className="portal-club-grid">
            {joined.map((club) => <article className="portal-club-card" key={club.name}><div className={`portal-club-mark ${club.color}`}>{club.initials}</div><span className="portal-club-category">{club.category}</span><h3>{club.name}</h3><p>{club.description}</p><div className="portal-club-foot"><span>{club.members} members</span><span className="portal-status status-pending">Request pending</span></div></article>)}
          </div>
        ) : <div className="portal-empty-card"><div className="portal-empty-icon"><Icon name="users" size={24} /></div><h3>Your next community is out there</h3><p>Explore clubs and send a membership request to get started.</p><button className="portal-primary-button" type="button" onClick={() => onNavigate('discover')}>Discover clubs <Icon name="arrow" size={15} /></button></div>}
      </section>
    )
  }

  if (active === 'activity') {
    return (
      <section className="portal-view">
        <div className="portal-view-heading"><div><p className="portal-kicker">YOUR CAMPUS STORY</p><h2>My activity</h2><p>Every event you show up to becomes part of your story.</p></div></div>
        <div className="portal-stats-grid"><StatCard label="Events attended" value="06" note="This semester" icon="check" tone="stat-green" /><StatCard label="Clubs explored" value="04" note="Keep discovering" icon="users" tone="stat-peach" /><StatCard label="Hours together" value="12.5" note="Time well spent" icon="clock" tone="stat-lilac" /></div>
        <div className="portal-panel"><div className="portal-panel-heading"><div><h3>Recent activity</h3><p>A few highlights from your semester.</p></div></div><div className="portal-activity-item"><span className="activity-dot green" /><div><strong>Joined the Design Society open studio</strong><span>Design Society · Oct 12, 2026</span></div></div><div className="portal-activity-item"><span className="activity-dot peach" /><div><strong>Attended Welcome Week Film Night</strong><span>Film Circle · Sep 28, 2026</span></div></div></div>
      </section>
    )
  }

  return (
    <section className="portal-view">
      <div className="portal-stats-grid">
        <StatCard label="My clubs" value="04" note="Your communities" icon="users" tone="stat-green" />
        <StatCard label="Events this week" value="08" note="Find your next one" icon="calendar" tone="stat-peach" />
        <StatCard label="People showing up" value="126" note="Across your clubs" icon="chart" tone="stat-lilac" />
      </div>
      <div className="portal-content-grid">
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Coming up for you</h3><p>Approved events across your campus.</p></div><button className="portal-link-button" type="button" onClick={() => onNavigate('calendar')}>See calendar <Icon name="arrow" size={14} /></button></div>
          <div className="portal-event-list">
            {approvedEvents.slice(0, 2).map((event) => (
              <PortalEvent key={event.id} event={event} action={() => setRegistrations({ ...registrations, [event.id]: !registrations[event.id] })} actionText={registrations[event.id] ? 'You’re in' : 'Join'} />
            ))}
          </div>
        </div>
        <div className="portal-panel portal-club-panel">
          <div className="portal-panel-heading"><div><h3>Clubs you might love</h3><p>Made for people like you.</p></div></div>
          {clubs.slice(0, 3).map((club) => <div className="portal-suggested-club" key={club.name}><div className={`portal-club-mark small ${club.color}`}>{club.initials}</div><div><strong>{club.name}</strong><span>{club.category}</span></div><button type="button" aria-label={`Request to join ${club.name}`} onClick={() => setMembership({ ...membership, [club.name]: !membership[club.name] })}><Icon name={membership[club.name] ? 'check' : 'plus'} size={16} /></button></div>)}
          <button className="portal-link-button portal-all-clubs" type="button" onClick={() => onNavigate('discover')}>Explore all clubs <Icon name="arrow" size={14} /></button>
        </div>
      </div>
      <div className="portal-tip-banner"><span className="tip-spark">✳</span><div><strong>Your next favorite thing might be one click away.</strong><span>New clubs and events are added throughout the semester.</span></div><Icon name="arrow" size={16} /></div>
    </section>
  )
}

function CoordinatorContent({ active, eventList, setEventList, onNavigate }) {
  const [requestState, setRequestState] = useState({})
  const [attended, setAttended] = useState({})
  const [showForm, setShowForm] = useState(false)
  const [notice, setNotice] = useState('')

  function resolveRequest(name, status) {
    setRequestState({ ...requestState, [name]: status })
    setNotice(`${name}’s request ${status === 'Approved' ? 'was approved' : 'was declined'}.`)
    window.setTimeout(() => setNotice(''), 2600)
  }

  if (active === 'memberships') {
    return (
      <section className="portal-view">
        <div className="portal-view-heading"><div><p className="portal-kicker">DESIGN SOCIETY</p><h2>Membership requests</h2><p>Get to know who wants to be part of your community.</p></div><span className="portal-result-count">{requests.filter((request) => !requestState[request.name]).length} need a review</span></div>
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Waiting for your review</h3><p>Take a moment to welcome someone in.</p></div></div>
          {requests.map((request) => (
            <div className="portal-request-row" key={request.name}>
              <Avatar initials={request.initials} color={request.color} />
              <div className="portal-request-person"><strong>{request.name}</strong><span>{request.detail} <i>·</i> {request.time}</span></div>
              {requestState[request.name] ? <span className="portal-status status-approved">{requestState[request.name]}</span> : <div className="portal-row-actions"><button type="button" className="portal-text-button" onClick={() => resolveRequest(request.name, 'Declined')}>Decline</button><button type="button" className="portal-small-button" onClick={() => resolveRequest(request.name, 'Approved')}>Approve</button></div>}
            </div>
          ))}
        </div>
        {notice && <div className="portal-toast" role="status">{notice}</div>}
      </section>
    )
  }

  if (active === 'attendance') {
    return (
      <section className="portal-view">
        <div className="portal-view-heading"><div><p className="portal-kicker">CHECKING IN</p><h2>Event attendance</h2><p>Welcome your guests and keep a record of who made it.</p></div><span className="portal-result-count">Campus Build Night · Dec 08</span></div>
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Registered students</h3><p>32 registered · Seminar Hall</p></div><span className="portal-status status-approved">Event day</span></div>
          {['Aarav Mehta', 'Maya Patel', 'Rohan Shah', 'Isha Kapoor'].map((name, index) => <div className="portal-request-row" key={name}><Avatar initials={name.split(' ').map((part) => part[0]).join('')} color={['blue', 'peach', 'green', 'lilac'][index]} /><div className="portal-request-person"><strong>{name}</strong><span>{index < 2 ? 'Registered · Student' : 'Registered · First-time guest'}</span></div><button type="button" className={attended[name] ? 'portal-joined-button' : 'portal-small-button'} onClick={() => setAttended({ ...attended, [name]: !attended[name] })}>{attended[name] ? 'Checked in' : 'Mark arrived'}</button></div>)}
        </div>
      </section>
    )
  }

  if (active === 'events') {
    return (
      <section className="portal-view">
        <div className="portal-view-heading"><div><p className="portal-kicker">DESIGN SOCIETY</p><h2>Events &amp; planning</h2><p>Plan the next gathering and keep every detail in one place.</p></div><button type="button" className="portal-primary-button" onClick={() => setShowForm(true)}><Icon name="plus" size={16} /> Draft an event</button></div>
        <div className="portal-panel"><div className="portal-panel-heading"><div><h3>Your events</h3><p>Draft, submit, and track your event approvals.</p></div></div>{eventList.filter((event) => event.club === 'Design Society').map((event) =>         <div className="coordinator-event-item" key={event.id}>
          <PortalEvent
            event={event}
            action={['Draft', 'Returned'].includes(event.status) ? () => setEventList(eventList.map((item) => item.id === event.id ? { ...item, status: 'Pending review' } : item)) : undefined}
            actionText="Submit for review"
          />
          {event.reviewNote && <div className="portal-info-banner"><Icon name="check" /><span><strong>Revision requested</strong>{event.reviewNote}</span></div>}
        </div>)}</div>
        {showForm && <div className="portal-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false) }}><form className="portal-modal" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const newEvent = { id: `event-${Date.now()}`, name: data.get('name'), club: 'Design Society', date: 'Fri, Dec 11', time: `${data.get('start')} – ${data.get('end')}`, venue: data.get('venue'), attendees: Number(data.get('capacity')), status: 'Draft', color: 'peach' }; setEventList([newEvent, ...eventList]); setShowForm(false); setNotice('Your event draft is saved locally.') }}>
          <div className="portal-modal-heading"><div><p className="portal-kicker">DESIGN SOCIETY</p><h3>Draft an event</h3></div><button type="button" className="portal-icon-button" onClick={() => setShowForm(false)} aria-label="Close dialog"><Icon name="close" /></button></div>
          <label>Event name<input name="name" required placeholder="e.g. Creative night" /></label>
          <label>Venue<select name="venue" required><option>Seminar Hall</option><option>Arts Hall</option><option>South Lawn</option></select></label>
          <div className="portal-form-grid"><label>Start time<input name="start" type="time" required defaultValue="14:00" /></label><label>End time<input name="end" type="time" required defaultValue="15:00" /></label></div>
          <label>Seat limit<input name="capacity" type="number" min="1" max="500" required defaultValue="30" /></label>
          <div className="portal-modal-actions"><button type="button" className="portal-text-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="portal-primary-button">Save draft</button></div>
        </form></div>}
        {notice && <div className="portal-toast" role="status">{notice}</div>}
      </section>
    )
  }

  return (
    <section className="portal-view">
      <div className="portal-stats-grid"><StatCard label="Club members" value="56" note="+8 this month" icon="users" tone="stat-green" /><StatCard label="Upcoming events" value="03" note="One needs a venue" icon="calendar" tone="stat-peach" /><StatCard label="Pending requests" value={requests.filter((request) => !requestState[request.name]).length} note="New people to welcome" icon="check" tone="stat-lilac" /></div>
      <div className="portal-content-grid">
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Membership requests</h3><p>Welcome new people into the club.</p></div><button className="portal-link-button" type="button" onClick={() => onNavigate('memberships')}>Review all <Icon name="arrow" size={14} /></button></div>
          {requests.slice(0, 2).map((request) => <div className="portal-request-row compact" key={request.name}><Avatar initials={request.initials} color={request.color} small /><div className="portal-request-person"><strong>{request.name}</strong><span>{request.detail}</span></div><button type="button" className="portal-small-button" onClick={() => resolveRequest(request.name, 'Approved')}>{requestState[request.name] || 'Review'}</button></div>)}
        </div>
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Next on the calendar</h3><p>Keep the momentum going.</p></div></div>
          <div className="portal-next-event"><span className="portal-next-date"><small>DEC</small><strong>08</strong></span><div><span className="portal-kicker">TUESDAY · 2:30 PM</span><strong>Make It Matter</strong><p>Seminar Hall · Pending approval</p></div></div>
          <button className="portal-link-button portal-all-clubs" type="button" onClick={() => onNavigate('events')}>Manage events <Icon name="arrow" size={14} /></button>
        </div>
      </div>
      {notice && <div className="portal-toast" role="status">{notice}</div>}
    </section>
  )
}

function FacultyContent({ active, eventList, setEventList, onNavigate }) {
  const [notice, setNotice] = useState('')
  const [returningEvent, setReturningEvent] = useState(null)
  function reviewEvent(eventId, status, reviewNote = '') {
    setEventList(eventList.map((event) => event.id === eventId ? { ...event, status, reviewNote } : event))
    setNotice(status === 'Approved' ? 'Event approved and added to the campus calendar.' : 'Event returned to the coordinator for revision.')
    window.setTimeout(() => setNotice(''), 3000)
  }

  if (active === 'approvals') {
    const pending = eventList.filter((event) => event.status === 'Pending review')
    return (
      <section className="portal-view">
        <div className="portal-view-heading"><div><p className="portal-kicker">FACULTY REVIEW</p><h2>Event approvals</h2><p>Check the details and venue availability before events go live.</p></div><span className="portal-result-count">{pending.length} awaiting review</span></div>
        <div className="portal-approval-list">
          {pending.map((event) => (
            <article className="portal-approval-card" key={event.id}>
              <div className="portal-approval-top"><div className={`portal-club-mark ${event.color}`}>{event.club.split(' ').map((word) => word[0]).join('')}</div><div><span className="portal-club-category">{event.club}</span><h3>{event.name}</h3></div><span className="portal-status status-pending">Needs review</span></div>
              <div className="portal-approval-details"><span><Icon name="calendar" size={14} /> {event.date}</span><span><Icon name="clock" size={14} /> {event.time}</span><span><Icon name="pin" size={14} /> {event.venue}</span><span><Icon name="users" size={14} /> {event.attendees} seats</span></div>
                  {event.conflict && <div className="portal-conflict"><span className="conflict-mark">!</span><div><strong>Venue conflict detected</strong><span>Tech Collective has Seminar Hall booked on Dec 08, 2:00–3:00 PM. This event overlaps by 30 minutes.</span></div></div>}
                  <div className="portal-approval-actions"><button type="button" className="portal-text-button" onClick={() => setReturningEvent(event)}>Return with a note</button><button type="button" className="portal-primary-button" disabled={event.conflict} onClick={() => reviewEvent(event.id, 'Approved')}>{event.conflict ? 'Resolve conflict to approve' : 'Approve event'}{!event.conflict && <Icon name="check" size={15} />}</button></div>
            </article>
          ))}
          {pending.length === 0 && <div className="portal-empty-card"><div className="portal-empty-icon"><Icon name="check" size={24} /></div><h3>All caught up</h3><p>There are no events waiting for review.</p></div>}
        </div>
        {returningEvent && <div className="portal-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setReturningEvent(null) }}><form className="portal-modal" role="dialog" aria-modal="true" aria-labelledby="return-event-title" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); reviewEvent(returningEvent.id, 'Returned', data.get('reason')); setReturningEvent(null) }}><div className="portal-modal-heading"><div><p className="portal-kicker">REVISION REQUEST</p><h3 id="return-event-title">Return to coordinator</h3></div><button type="button" className="portal-icon-button" onClick={() => setReturningEvent(null)} aria-label="Close dialog"><Icon name="close" /></button></div><p className="portal-modal-description">Add a clear note so the club knows what to update before resubmitting.</p><label>Reason for return<textarea name="reason" required rows="4" placeholder="e.g. Please choose a different venue because Seminar Hall is already booked." /></label><div className="portal-modal-actions"><button type="button" className="portal-text-button" onClick={() => setReturningEvent(null)}>Cancel</button><button type="submit" className="portal-primary-button">Send note</button></div></form></div>}
        {notice && <div className="portal-toast" role="status">{notice}</div>}
      </section>
    )
  }

  if (active === 'venues') {
    return (
      <section className="portal-view">
        <div className="portal-view-heading"><div><p className="portal-kicker">SPACE &amp; TIME</p><h2>Venue schedule</h2><p>See what’s booked across campus and spot room conflicts at a glance.</p></div><span className="portal-result-count">Week of Oct 14</span></div>
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Seminar Hall</h3><p>December 08 · Tuesday</p></div><span className="portal-status status-approved">2 bookings</span></div>
          <div className="portal-booking approved"><span className="booking-time">2:00–3:00 PM</span><div><strong>Campus Build Night</strong><span>Tech Collective · Approved</span></div><Icon name="check" /></div>
          <div className="portal-booking conflict"><span className="booking-time">2:30–3:30 PM</span><div><strong>Make It Matter</strong><span>Design Society · Conflict detected</span></div><span className="conflict-label">Overlap</span></div>
          <div className="portal-info-banner"><Icon name="check" /><span><strong>Back-to-back events are okay.</strong> Events can share a venue when one ends exactly as the next begins.</span></div>
        </div>
        <div className="portal-panel portal-venue-list"><div className="portal-panel-heading"><div><h3>Other campus spaces</h3><p>Current availability for Dec 08.</p></div></div>{[['Arts Hall', 'Available all day', 'green'], ['South Lawn', 'A Greener Campus · 10:00 AM', 'peach'], ['Media Lab', 'Available all day', 'green']].map(([venue, status, color]) => <div className="portal-venue-row" key={venue}><span className="venue-icon"><Icon name="pin" /></span><strong>{venue}</strong><span className={`venue-state ${color}`}>{status}</span></div>)}</div>
      </section>
    )
  }

  if (active === 'clubs') {
    return (
      <section className="portal-view"><div className="portal-view-heading"><div><p className="portal-kicker">CAMPUS COMMUNITY</p><h2>Club directory</h2><p>Manage campus clubs and their coordinator assignments.</p></div><button type="button" className="portal-primary-button"><Icon name="plus" size={16} /> Add a club</button></div><div className="portal-club-grid">{clubs.map((club) => <article className="portal-club-card" key={club.name}><div className={`portal-club-mark ${club.color}`}>{club.initials}</div><span className="portal-club-category">{club.category}</span><h3>{club.name}</h3><p>{club.description}</p><div className="portal-club-foot"><span><Icon name="users" size={14} /> {club.members} members</span><span className="portal-result-count">Active</span></div></article>)}</div></section>
    )
  }

  const approvedCount = eventList.filter((event) => event.status === 'Approved').length
  return (
    <section className="portal-view">
      <div className="portal-stats-grid"><StatCard label="Active clubs" value="12" note="Across campus" icon="users" tone="stat-green" /><StatCard label="Events this month" value="18" note={`${approvedCount} approved so far`} icon="calendar" tone="stat-peach" /><StatCard label="Need your review" value={eventList.filter((event) => event.status === 'Pending review').length} note="Keep the calendar moving" icon="check" tone="stat-lilac" /></div>
      <div className="portal-content-grid">
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Waiting for approval</h3><p>Review venues and details before publishing.</p></div><button className="portal-link-button" type="button" onClick={() => onNavigate('approvals')}>Review all <Icon name="arrow" size={14} /></button></div>
          {eventList.filter((event) => event.status === 'Pending review').slice(0, 2).map((event) => <div className="portal-approval-preview" key={event.id}><span className={`portal-club-mark small ${event.color}`}>{event.club.split(' ').map((word) => word[0]).join('')}</span><div><strong>{event.name}</strong><span>{event.club} · {event.date}</span></div>{event.conflict ? <span className="conflict-label">Venue clash</span> : <span className="portal-status status-pending">Pending</span>}</div>)}
        </div>
        <div className="portal-panel">
          <div className="portal-panel-heading"><div><h3>Campus spaces</h3><p>Make every booking count.</p></div><button className="portal-link-button" type="button" onClick={() => onNavigate('venues')}>View schedule <Icon name="arrow" size={14} /></button></div>
          <div className="portal-venue-summary"><span className="venue-icon"><Icon name="pin" /></span><div><strong>Seminar Hall</strong><span>One overlapping request</span></div><span className="conflict-label">Check</span></div>
          <div className="portal-venue-summary"><span className="venue-icon"><Icon name="pin" /></span><div><strong>South Lawn</strong><span>Available this Friday</span></div><span className="venue-state green">Open</span></div>
        </div>
      </div>
    </section>
  )
}

function Dashboard({ role }) {
  const config = roleContent[role]
  const navigate = useNavigate()
  const [active, setActive] = useState('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [helpVisible, setHelpVisible] = useState(false)
  const [registrations, setRegistrations] = useState({ 'build-night': true })
  const [membership, setMembership] = useState({ 'Tech Collective': true, 'Design Society': true })
  const [eventList, setEventList] = useState(initialEvents)

  function navigateTo(page) {
    setActive(page)
    setMobileMenuOpen(false)
  }

  const selectedNavigation = config.navigation.find(([key]) => key === active)
  const title = selectedNavigation ? selectedNavigation[1] : 'Overview'

  return (
    <div className="portal-shell">
      {mobileMenuOpen && <button className="portal-mobile-scrim" type="button" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`portal-sidebar${mobileMenuOpen ? ' sidebar-open' : ''}`}>
        <Link className="brand portal-brand" to="/"><BrandMark /><span>ClubHive</span></Link>
        <div className="portal-workspace-label">YOUR CAMPUS</div>
        <nav className="portal-navigation" aria-label="Dashboard navigation">
          {config.navigation.map(([key, label, icon]) => (
            <button type="button" key={key} className={active === key ? 'portal-nav-item active' : 'portal-nav-item'} onClick={() => navigateTo(key)}>
              <Icon name={icon} size={17} />{label}
              {role === 'faculty' && key === 'approvals' && <span className="nav-count">2</span>}
              {role === 'coordinator' && key === 'memberships' && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>
        <div className="portal-sidebar-bottom">
          <div className="portal-help-card"><span>{helpVisible ? 'For account help, contact your campus administrator.' : 'Need a hand?'}</span><strong>Your club guide is here</strong><button type="button" onClick={() => setHelpVisible(!helpVisible)}>{helpVisible ? 'Got it' : 'Get help'} <Icon name="arrow" size={13} /></button></div>
          <div className="portal-user-card"><Avatar initials={role === 'student' ? 'JD' : role === 'coordinator' ? 'MK' : 'AR'} color="green" small /><div><strong>{role === 'student' ? 'Jordan Davis' : role === 'coordinator' ? 'Morgan Kim' : 'Alex Rivera'}</strong><span>{config.name}</span></div><button type="button" aria-label="Sign out" onClick={() => navigate('/login')}>↗</button></div>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <button type="button" className="portal-mobile-menu" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation"><Icon name="menu" /></button>
          <div className="portal-breadcrumb"><span>ClubHive</span><b>/</b><strong>{title}</strong></div>
          <div className="portal-top-actions">
            <span className="portal-term">Fall semester <span>2026</span></span>
            <button className="portal-icon-button" type="button" aria-label="Notifications"><Icon name="bell" size={18} /><i /></button>
            <Avatar initials={role === 'student' ? 'JD' : role === 'coordinator' ? 'MK' : 'AR'} color="green" small />
          </div>
        </header>
        <main className="portal-page">
          <div className="portal-page-heading">
            <div><p className="portal-date-line">MONDAY, DECEMBER 07, 2026</p><h1>{active === 'overview' ? config.greeting : title}</h1><p>{active === 'overview' ? config.subtitle : `Everything you need to manage ${title.toLowerCase()} in one place.`}</p></div>
            {role === 'student' && active === 'overview' && <button type="button" className="portal-outline-button" onClick={() => navigateTo('calendar')}><Icon name="calendar" size={15} /> Browse events</button>}
            {role === 'coordinator' && active === 'overview' && <button type="button" className="portal-primary-button" onClick={() => navigateTo('events')}><Icon name="plus" size={16} /> Plan an event</button>}
            {role === 'faculty' && active === 'overview' && <button type="button" className="portal-outline-button" onClick={() => navigateTo('approvals')}><Icon name="check" size={15} /> Review events</button>}
          </div>

          {role === 'student' && <StudentContent active={active} registrations={registrations} setRegistrations={setRegistrations} membership={membership} setMembership={setMembership} onNavigate={navigateTo} />}
          {role === 'coordinator' && <CoordinatorContent active={active} eventList={eventList} setEventList={setEventList} onNavigate={navigateTo} />}
          {role === 'faculty' && <FacultyContent active={active} eventList={eventList} setEventList={setEventList} onNavigate={navigateTo} />}

          <footer className="portal-footer"><span>ClubHive <i>·</i> Made for a more connected campus</span><span>Need help? Contact your campus admin</span></footer>
        </main>
      </div>
    </div>
  )
}

export default Dashboard
