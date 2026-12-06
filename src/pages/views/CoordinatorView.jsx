import { useEffect, useMemo, useState } from 'react'
import * as campus from '../../api/campus'
import { describeError } from '../../api/client'
import MonthCalendar, { currentMonth } from '../../components/MonthCalendar'
import { Badge, Btn, Card, ConfirmDialog, DataTable, EmptyState, EventCell, Icon, Modal, ProgressBar, StatTile, UserCell, ViewBar, gate } from '../../components/ui'
import { EVENT_STATUS, dateParts, shortDate, timeRange, toDateInput, toIso, toTimeInput, todayInputValue } from '../../lib/format'
import { useApi } from '../../lib/useApi'

function EventForm({ club, venues, event, onClose, onSaved }) {
  const editing = Boolean(event)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const startsAt = toIso(form.get('date'), form.get('start'))
    const endsAt = toIso(form.get('date'), form.get('end'))
    if (!startsAt || !endsAt) {
      setError('Please enter a valid date and time.')
      return
    }

    const payload = {
      title: String(form.get('name')).trim(),
      description: String(form.get('description')).trim(),
      venue_id: Number(form.get('venue')),
      starts_at: startsAt,
      ends_at: endsAt,
      capacity: Number(form.get('capacity')),
    }

    setSaving(true)
    setError('')
    try {
      if (editing) await campus.updateEvent(event.id, payload)
      else await campus.createEvent({ club_id: club.id, ...payload })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker={club.name.toUpperCase()} title={editing ? 'Edit event' : 'Draft an event'} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>
          Event name
          <input name="name" required maxLength={160} placeholder="e.g. Creative night" defaultValue={event?.title ?? ''} />
        </label>
        <label>
          Description
          <textarea name="description" rows="3" maxLength={5000} placeholder="What is this event about?" defaultValue={event?.description ?? ''} />
        </label>
        <label>
          Venue
          <select name="venue" required defaultValue={event?.venue_id ?? venues[0]?.id}>
            {venues.map((venue) => <option key={venue.id} value={venue.id}>{venue.name}</option>)}
          </select>
        </label>
        <label>
          Date
          <input name="date" type="date" required min={todayInputValue()} defaultValue={event ? toDateInput(event.starts_at) : ''} />
        </label>
        <div className="form-grid">
          <label>
            Start time
            <input name="start" type="time" required defaultValue={event ? toTimeInput(event.starts_at) : '14:00'} />
          </label>
          <label>
            End time
            <input name="end" type="time" required defaultValue={event ? toTimeInput(event.ends_at) : '15:00'} />
          </label>
        </div>
        <label>
          Seat limit
          <input name="capacity" type="number" min="1" max="2000" required defaultValue={event?.capacity ?? 30} />
        </label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Save draft'}
          </Btn>
        </div>
      </form>
    </Modal>
  )
}

function Overview({ tz, pending, approved, upcoming, clubEvents, campusEvents, decide, navigateTo }) {
  const [calMonth, setCalMonth] = useState(() => currentMonth(tz))
  const next = upcoming[0]
  const parts = next ? dateParts(next.starts_at, tz) : null

  const calendarEvents = useMemo(() => {
    const myIds = new Set(clubEvents.map((event) => event.id))
    const combined = [
      ...clubEvents.filter((event) => event.status !== 'cancelled'),
      ...campusEvents.filter((event) => !myIds.has(event.id)),
    ]
    return combined.map((event) => {
      if (myIds.has(event.id)) {
        const statusLabel = EVENT_STATUS[event.status]?.label
        return {
          ...event,
          chip: {
            tone: 'green',
            label: event.status === 'approved' ? 'Your event' : `Your event · ${statusLabel ?? event.status}`,
          },
        }
      }
      return { ...event, chip: { tone: 'blue', label: 'Campus event' } }
    })
  }, [clubEvents, campusEvents])

  return (
    <section className="view">
      <div className="grid-3">
        <StatTile label="Club members" value={approved.length} note="Approved members" icon="users" tone="green" />
        <StatTile label="Upcoming events" value={upcoming.length} note="Planned and approved" icon="calendar" tone="peach" />
        <StatTile label="Pending requests" value={pending.length} note="New people to welcome" icon="check" tone="lilac" />
      </div>

      <div className="grid-2">
        <Card
          icon="users"
          title="Membership requests"
          subtitle="Welcome new people into the club."
          actions={<button type="button" className="link-btn" onClick={() => navigateTo('memberships')}>Review all <Icon name="arrow" size={14} /></button>}
        >
          {pending.length === 0 && <p className="muted-text">No one is waiting right now.</p>}
          {pending.slice(0, 3).map((member) => (
            <div className="list-row" key={member.id}>
              <UserCell name={member.name} sub={member.email} />
              <Btn small variant="primary" className="push-right" onClick={() => decide(member, 'approved')}>Approve</Btn>
            </div>
          ))}
        </Card>

        <Card icon="calendar" title="Next on the calendar" subtitle="Keep the momentum going.">
          {next ? (
            <div className="next-event">
              <span className="date-tile big tone-peach"><span>{parts.month.toUpperCase()}</span><strong>{parts.day}</strong></span>
              <div className="cell-stack">
                <span className="kicker">{parts.weekday.toUpperCase()} · {timeRange(next.starts_at, next.ends_at, tz).split(' – ')[0]}</span>
                <strong>{next.title}</strong>
                <span>{next.venue_name} · {EVENT_STATUS[next.status]?.label}</span>
              </div>
            </div>
          ) : (
            <p className="muted-text">Nothing planned yet. Draft your first event.</p>
          )}
          <button type="button" className="link-btn link-btn-block" onClick={() => navigateTo('events')}>
            Manage events <Icon name="arrow" size={14} />
          </button>
        </Card>
      </div>

      <MonthCalendar
        title="Event calendar"
        subtitle="Your club’s events alongside the rest of campus."
        year={calMonth.year}
        month={calMonth.month}
        onChange={(year, month) => setCalMonth({ year, month })}
        events={calendarEvents}
        tz={tz}
        legend={[
          { tone: 'green', label: 'Your event' },
          { tone: 'blue', label: 'Campus event' },
        ]}
      />
    </section>
  )
}

function Memberships({ club, pending, declined, decide, reverse }) {
  return (
    <section className="view">
      <ViewBar kicker={club.name.toUpperCase()} text="Get to know who wants to be part of your community.">
        <span className="count">{pending.length} need a review</span>
      </ViewBar>
      <Card flush icon="users" title="Waiting for your review" subtitle="Take a moment to welcome someone in.">
        <DataTable
          rows={pending}
          columns={[
            { key: 'who', label: 'Student', render: (member) => <UserCell name={member.name} sub={member.email} /> },
            {
              key: 'actions',
              label: '',
              className: 'cell-right',
              render: (member) => (
                <div className="row-actions">
                  <Btn small variant="text" onClick={() => decide(member, 'rejected')}>Decline</Btn>
                  <Btn small variant="primary" onClick={() => decide(member, 'approved')}>Approve</Btn>
                </div>
              ),
            },
          ]}
          empty={<EmptyState icon="check" title="All caught up" text="There are no membership requests waiting for you." />}
        />
      </Card>

      <Card flush icon="alert" title="Declined requests" subtitle="Changed your mind? Reverse a decline and the request returns to your review list.">
        <DataTable
          rows={declined}
          columns={[
            { key: 'who', label: 'Student', render: (member) => <UserCell name={member.name} sub={member.email} /> },
            {
              key: 'actions',
              label: '',
              className: 'cell-right',
              render: (member) => <Btn small onClick={() => reverse(member)}>Reverse decline</Btn>,
            },
          ]}
          empty={<EmptyState icon="check" title="No declined requests" text="Requests you decline will be listed here." />}
        />
      </Card>
    </section>
  )
}

function Events({ club, tz, venues, clubEvents, notify, reload }) {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submitForReview(event) {
    try {
      await campus.submitEvent(event.id)
      notify('Your event was submitted for review.')
    } catch (error) {
      notify(describeError(error), 'error')
    }
    reload()
  }

  async function confirmCancel() {
    setBusy(true)
    try {
      await campus.cancelEvent(cancelling.id)
      notify('Event cancelled. The venue slot is free again.')
    } catch (error) {
      notify(describeError(error), 'error')
    }
    setBusy(false)
    setCancelling(null)
    reload()
  }

  const columns = [
    { key: 'event', label: 'Event', render: (event) => <EventCell event={event} tz={tz} sub={shortDate(event.starts_at, tz)} /> },
    { key: 'time', label: 'Time', className: 'hide-sm', render: (event) => timeRange(event.starts_at, event.ends_at, tz) },
    { key: 'venue', label: 'Venue', className: 'hide-sm', render: (event) => <span className="cell-icon"><Icon name="pin" size={14} /> {event.venue_name}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (event) => {
        const status = EVENT_STATUS[event.status] ?? { label: event.status, tone: 'muted' }
        return <Badge tone={status.tone}>{status.label}</Badge>
      },
    },
    {
      key: 'action',
      label: '',
      className: 'cell-right',
      render: (event) => {
        const editable = ['draft', 'returned'].includes(event.status)
        const cancellable = event.status !== 'cancelled' && new Date(event.ends_at) > new Date()
        return (
          <div className="row-actions">
            {editable && (
              <>
                <Btn small variant="text" onClick={() => setEditing(event)}>Edit</Btn>
                <Btn small variant="primary" onClick={() => submitForReview(event)}>Submit for review</Btn>
              </>
            )}
            {cancellable && <Btn small variant="text" onClick={() => setCancelling(event)}>Cancel</Btn>}
          </div>
        )
      },
    },
  ]

  const returned = clubEvents.filter((event) => event.status === 'returned' && event.review_reason)

  return (
    <section className="view">
      <ViewBar kicker={club.name.toUpperCase()} text="Plan the next gathering and keep every detail in one place.">
        <Btn variant="primary" onClick={() => setShowForm(true)}><Icon name="plus" size={16} /> Draft an event</Btn>
      </ViewBar>

      <Card flush icon="calendar" title="Your events" subtitle="Draft, submit, and track your event approvals.">
        <DataTable
          rows={clubEvents}
          columns={columns}
          empty={<EmptyState icon="calendar" title="No events yet" text="Draft your first event to get started." />}
        />
      </Card>

      {returned.map((event) => (
        <div className="notice" key={event.id}>
          <Icon name="alert" />
          <span><strong>Revision requested for {event.title}</strong> {event.review_reason}</span>
        </div>
      ))}

      {(showForm || editing) && (
        <EventForm
          club={club}
          venues={venues}
          event={editing}
          onClose={() => { setShowForm(false); setEditing(null) }}
          onSaved={() => {
            const wasEditing = Boolean(editing)
            setShowForm(false)
            setEditing(null)
            notify(wasEditing ? 'Changes saved. Submit the event again for review.' : 'Your event draft is saved. Submit it when you’re ready.')
            reload()
          }}
        />
      )}
      {cancelling && (
        <ConfirmDialog
          kicker={club.name.toUpperCase()}
          title="Cancel this event?"
          message={`“${cancelling.title}” will be cancelled and its venue slot released. Students who registered will lose their spot.`}
          confirmLabel="Cancel event"
          cancelLabel="Keep event"
          danger
          busy={busy}
          onConfirm={confirmCancel}
          onCancel={() => setCancelling(null)}
        />
      )}
    </section>
  )
}

function Attendance({ tz, events, notify }) {
  const approved = events.filter((event) => event.status === 'approved')
  const [selectedId, setSelectedId] = useState(null)
  const eventId = selectedId ?? approved[0]?.id ?? null
  const selected = approved.find((event) => event.id === eventId)

  const roster = useApi(() => (eventId ? campus.getEventRegistrations(eventId) : Promise.resolve([])), [eventId])

  async function markArrived(registration) {
    try {
      await campus.checkIn(registration.id)
      notify(`${registration.name} was checked in.`)
    } catch (error) {
      notify(describeError(error), 'error')
    }
    roster.reload()
  }

  if (approved.length === 0) {
    return (
      <section className="view">
        <ViewBar kicker="CHECKING IN" text="Welcome your guests and keep a record of who made it." />
        <EmptyState icon="check" title="No approved events yet" text="Once an event is approved, its registered students appear here." />
      </section>
    )
  }

  const wait = gate(roster)
  const rows = (roster.data ?? []).filter((registration) => registration.status !== 'cancelled')
  const confirmed = rows.filter((registration) => registration.status === 'confirmed')
  const arrived = confirmed.filter((registration) => registration.attended_at).length

  return (
    <section className="view">
      <ViewBar kicker="CHECKING IN" text="Welcome your guests and keep a record of who made it.">
        <label className="select-input">
          <select value={eventId} onChange={(event) => setSelectedId(Number(event.target.value))} aria-label="Choose an event">
            {approved.map((event) => (
              <option key={event.id} value={event.id}>{event.title} · {shortDate(event.starts_at, tz)}</option>
            ))}
          </select>
          <Icon name="chevron" size={15} />
        </label>
      </ViewBar>

      <Card
        flush
        icon="check"
        title="Registered students"
        subtitle={selected ? `${confirmed.length} registered · ${selected.venue_name}` : ''}
        actions={<Badge tone="ok">{arrived} of {confirmed.length} arrived</Badge>}
      >
        <div className="card-progress"><ProgressBar value={arrived} max={confirmed.length} /></div>
        {wait ?? (
          <DataTable
            rows={rows}
            columns={[
              { key: 'who', label: 'Student', render: (registration) => <UserCell name={registration.name} sub={registration.email} /> },
              {
                key: 'status',
                label: 'Registration',
                className: 'hide-sm',
                render: (registration) =>
                  registration.status === 'waitlisted' ? <Badge tone="warn">Waitlisted</Badge> : <Badge tone="ok">Confirmed</Badge>,
              },
              {
                key: 'action',
                label: '',
                className: 'cell-right',
                render: (registration) => {
                  if (registration.status !== 'confirmed') return null
                  return registration.attended_at ? (
                    <Badge tone="ok">Checked in</Badge>
                  ) : (
                    <Btn small variant="primary" onClick={() => markArrived(registration)}>Mark arrived</Btn>
                  )
                },
              },
            ]}
            empty={<EmptyState icon="users" title="No registrations yet" text="Students who register will show up here." />}
          />
        )}
      </Card>
    </section>
  )
}

function ShiftForm({ event, onClose, onSaved }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const startsAt = toIso(form.get('date'), form.get('start'))
    const endsAt = toIso(form.get('date'), form.get('end'))
    if (!startsAt || !endsAt) {
      setError('Please enter a valid date and time.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await campus.createShift(event.id, {
        title: String(form.get('title')).trim(),
        location: String(form.get('location')).trim(),
        starts_at: startsAt,
        ends_at: endsAt,
        slots: Number(form.get('slots')),
      })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker={event.title.toUpperCase()} title="Add volunteer shift" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>Shift role<input name="title" required maxLength={160} placeholder="e.g. Registration desk" /></label>
        <label>Location<input name="location" required maxLength={160} defaultValue={event.venue_name} /></label>
        <label>Date<input name="date" type="date" required defaultValue={toDateInput(event.starts_at)} /></label>
        <div className="form-grid">
          <label>Start time<input name="start" type="time" required defaultValue={toTimeInput(event.starts_at)} /></label>
          <label>End time<input name="end" type="time" required defaultValue={toTimeInput(event.ends_at)} /></label>
        </div>
        <label>Volunteer slots<input name="slots" type="number" min="1" max="500" required defaultValue="4" /></label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create shift'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function Shifts({ club, tz, upcoming, notify }) {
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [selectedShiftId, setSelectedShiftId] = useState(null)
  const [adding, setAdding] = useState(false)

  const eventId = upcoming.some((e) => e.id === selectedEventId) ? selectedEventId : upcoming[0]?.id
  const selectedEvent = upcoming.find((e) => e.id === eventId)
  const shifts = useApi(() => (eventId ? campus.getEventShifts(eventId) : Promise.resolve([])), [eventId])

  const shiftList = shifts.data ?? []
  const shiftId = shiftList.some((s) => s.id === selectedShiftId) ? selectedShiftId : shiftList[0]?.id
  const selectedShift = shiftList.find((s) => s.id === shiftId)
  const applications = useApi(() => (shiftId ? campus.getShiftApplications(shiftId) : Promise.resolve([])), [shiftId])

  async function cancel(shift) {
    try {
      await campus.cancelShift(shift.id)
      notify(`Shift “${shift.title}” was cancelled.`)
      shifts.reload()
    } catch (error) {
      notify(describeError(error), 'error')
    }
  }

  async function decide(app, status) {
    try {
      await campus.decideApplication(app.id, status)
      notify(`${app.name} was ${status === 'accepted' ? 'accepted' : 'declined'}.`)
      applications.reload()
      shifts.reload()
    } catch (error) {
      notify(describeError(error), 'error')
    }
  }

  if (upcoming.length === 0) {
    return (
      <section className="view">
        <ViewBar kicker={club.name.toUpperCase()} text="Organize volunteer shifts for your upcoming events." />
        <EmptyState icon="clock" title="No upcoming events" text="Create an upcoming event first to add volunteer shifts." />
      </section>
    )
  }

  const appTone = { pending: ['Pending', 'warn'], accepted: ['Accepted', 'ok'], rejected: ['Declined', 'bad'] }

  return (
    <section className="view">
      <ViewBar kicker={club.name.toUpperCase()} text="Post volunteer shifts and review student applicants.">
        <label className="select-input">
          <select value={eventId} onChange={(e) => setSelectedEventId(Number(e.target.value))} aria-label="Choose an event">
            {upcoming.map((event) => (
              <option key={event.id} value={event.id}>{event.title} · {shortDate(event.starts_at, tz)}</option>
            ))}
          </select>
          <Icon name="chevron" size={15} />
        </label>
        <Btn variant="primary" onClick={() => setAdding(true)}><Icon name="plus" size={15} /> Add shift</Btn>
      </ViewBar>

      <Card flush icon="clock" title="Event shifts" subtitle={selectedEvent ? `${selectedEvent.title} · ${timeRange(selectedEvent.starts_at, selectedEvent.ends_at, tz)}` : ''}>
        {gate(shifts) ?? (
          <DataTable
            rows={shiftList}
            columns={[
              {
                key: 'shift',
                label: 'Shift',
                render: (shift) => (
                  <div className="cell-stack">
                    <strong>{shift.title}</strong>
                    <span>{shift.location}</span>
                  </div>
                ),
              },
              {
                key: 'time',
                label: 'Time',
                className: 'hide-sm',
                render: (shift) => timeRange(shift.starts_at, shift.ends_at, tz),
              },
              { key: 'slots', label: 'Filled', render: (shift) => `${shift.accepted} / ${shift.slots}` },
              {
                key: 'status',
                label: 'Status',
                render: (shift) =>
                  shift.cancelled ? <Badge tone="muted">Cancelled</Badge> : <Badge tone="ok">Open</Badge>,
              },
              {
                key: 'actions',
                label: '',
                className: 'cell-right',
                render: (shift) => (
                  <div className="row-actions">
                    <Btn small variant={shift.id === shiftId ? 'primary' : 'text'} onClick={() => setSelectedShiftId(shift.id)}>
                      Applicants
                    </Btn>
                    {!shift.cancelled && new Date(shift.starts_at) > new Date() && (
                      <Btn small variant="danger" onClick={() => cancel(shift)}>Cancel</Btn>
                    )}
                  </div>
                ),
              },
            ]}
            empty={<EmptyState icon="clock" title="No shifts yet" text="Add a volunteer shift for this event." />}
          />
        )}
      </Card>

      {selectedShift && (
        <Card flush icon="users" title={`Applicants · ${selectedShift.title}`} subtitle={`${selectedShift.accepted} of ${selectedShift.slots} spots filled`}>
          {gate(applications) ?? (
            <DataTable
              rows={applications.data ?? []}
              columns={[
                { key: 'who', label: 'Student', render: (app) => <UserCell name={app.name} sub={app.email} /> },
                {
                  key: 'status',
                  label: 'Status',
                  render: (app) => {
                    const [label, tone] = appTone[app.status] ?? ['Pending', 'warn']
                    return <Badge tone={tone}>{label}</Badge>
                  },
                },
                {
                  key: 'actions',
                  label: '',
                  className: 'cell-right',
                  render: (app) => {
                    if (app.status !== 'pending' || selectedShift.cancelled) return null
                    return (
                      <div className="row-actions">
                        <Btn small variant="text" onClick={() => decide(app, 'rejected')}>Decline</Btn>
                        <Btn small variant="primary" onClick={() => decide(app, 'accepted')}>Accept</Btn>
                      </div>
                    )
                  },
                },
              ]}
              empty={<EmptyState icon="users" title="No applicants yet" text="Students who apply for this shift will appear here." />}
            />
          )}
        </Card>
      )}

      {adding && selectedEvent && (
        <ShiftForm
          event={selectedEvent}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            notify('Volunteer shift added.')
            shifts.reload()
          }}
        />
      )}
    </section>
  )
}

function ResourceForm({ club, onClose, onSaved }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setSaving(true)
    setError('')
    try {
      await campus.createResource({ owner_club_id: club.id, name: String(form.get('name')).trim() })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker={club.name.toUpperCase()} title="Register club resource" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>Equipment / resource name<input name="name" required maxLength={160} placeholder="e.g. Wireless Mic Kit" /></label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add resource'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function LoanForm({ upcoming, resources, onClose, onSaved }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setSaving(true)
    setError('')
    try {
      await campus.requestLoan(Number(form.get('event_id')), Number(form.get('resource_id')))
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker="EQUIPMENT LOAN" title="Request a resource" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>
          For event
          <select name="event_id" required defaultValue={upcoming[0]?.id}>
            {upcoming.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
          </select>
        </label>
        <label>
          Resource
          <select name="resource_id" required defaultValue={resources[0]?.id}>
            {resources.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.owner_name})</option>)}
          </select>
        </label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Requesting…' : 'Request loan'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function Resources({ club, tz, upcoming, notify }) {
  const resources = useApi(() => campus.listResources(), [])
  const loans = useApi(() => campus.listLoans(), [])
  const [addingResource, setAddingResource] = useState(false)
  const [requestingLoan, setRequestingLoan] = useState(false)

  const wait = gate(resources, loans)
  if (wait) return wait

  const borrowable = resources.data.filter((r) => r.owner_club_id !== club.id)

  const loanTone = {
    requested: ['Requested', 'warn'],
    approved: ['Approved', 'ok'],
    picked_up: ['Picked up', 'ok'],
    returned: ['Returned', 'muted'],
    rejected: ['Declined', 'bad'],
    cancelled: ['Cancelled', 'muted'],
  }

  async function changeLoan(loan, status) {
    try {
      await campus.updateLoan(loan.id, status)
      notify(`Loan marked as ${status.replace('_', ' ')}.`)
      loans.reload()
    } catch (error) {
      notify(describeError(error), 'error')
    }
  }

  return (
    <section className="view">
      <ViewBar kicker={club.name.toUpperCase()} text="Lend your club’s gear to other clubs, or borrow theirs for your events.">
        <Btn onClick={() => setAddingResource(true)}><Icon name="plus" size={15} /> Add resource</Btn>
        <Btn
          variant="primary"
          disabled={upcoming.length === 0 || borrowable.length === 0}
          onClick={() => setRequestingLoan(true)}
        >
          Request loan
        </Btn>
      </ViewBar>

      <Card flush icon="calendar" title="Equipment loans" subtitle="Requests from your club and loans of your club’s gear.">
        <DataTable
          rows={loans.data}
          columns={[
            {
              key: 'resource',
              label: 'Resource',
              render: (loan) => (
                <div className="cell-stack">
                  <strong>{loan.resource_name}</strong>
                  <span>{loan.owner_club_id === club.id ? 'Incoming request' : 'Outgoing request'} · {loan.title}</span>
                </div>
              ),
            },
            {
              key: 'when',
              label: 'Event time',
              className: 'hide-sm',
              render: (loan) => (
                <div className="cell-stack">
                  <strong>{shortDate(loan.starts_at, tz)}</strong>
                  <span>{timeRange(loan.starts_at, loan.ends_at, tz)}</span>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (loan) => {
                const [label, tone] = loanTone[loan.status] ?? [loan.status, 'muted']
                return <Badge tone={tone}>{label}</Badge>
              },
            },
            {
              key: 'actions',
              label: '',
              className: 'cell-right',
              render: (loan) => {
                const isOwner = loan.owner_club_id === club.id
                const isBorrower = loan.club_id === club.id
                return (
                  <div className="row-actions">
                    {isOwner && loan.status === 'requested' && (
                      <>
                        <Btn small variant="text" onClick={() => changeLoan(loan, 'rejected')}>Decline</Btn>
                        <Btn small variant="primary" onClick={() => changeLoan(loan, 'approved')}>Approve</Btn>
                      </>
                    )}
                    {isOwner && loan.status === 'approved' && (
                      <Btn small variant="primary" onClick={() => changeLoan(loan, 'picked_up')}>Mark picked up</Btn>
                    )}
                    {isOwner && loan.status === 'picked_up' && (
                      <Btn small onClick={() => changeLoan(loan, 'returned')}>Mark returned</Btn>
                    )}
                    {isBorrower && ['requested', 'approved'].includes(loan.status) && (
                      <Btn small variant="danger" onClick={() => changeLoan(loan, 'cancelled')}>Cancel</Btn>
                    )}
                  </div>
                )
              },
            },
          ]}
          empty={<EmptyState icon="grid" title="No equipment loans yet" text="Request a resource for an upcoming event or wait for another club to borrow yours." />}
        />
      </Card>

      <Card flush icon="grid" title="Campus resource catalog" subtitle="Equipment registered by clubs across campus.">
        <DataTable
          rows={resources.data}
          columns={[
            { key: 'name', label: 'Resource', render: (r) => <strong>{r.name}</strong> },
            { key: 'owner', label: 'Owner club', render: (r) => r.owner_name },
          ]}
          empty={<EmptyState icon="grid" title="No resources registered" text="Add your club’s equipment so events can borrow it." />}
        />
      </Card>

      {addingResource && (
        <ResourceForm
          club={club}
          onClose={() => setAddingResource(false)}
          onSaved={() => {
            setAddingResource(false)
            notify('Resource added to campus catalog.')
            resources.reload()
          }}
        />
      )}

      {requestingLoan && (
        <LoanForm
          upcoming={upcoming}
          resources={borrowable}
          onClose={() => setRequestingLoan(false)}
          onSaved={() => {
            setRequestingLoan(false)
            notify('Loan request submitted.')
            loans.reload()
          }}
        />
      )}
    </section>
  )
}

const DEMAND_STATUS = {
  open: { label: 'Open', tone: 'muted' },
  claimed: { label: 'Claimed', tone: 'warn' },
  in_review: { label: 'In review', tone: 'warn' },
  scheduled: { label: 'Scheduled', tone: 'ok' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
}

function DemandEventForm({ club, venues, demand, onClose, onSaved }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const startsAt = toIso(form.get('date'), form.get('start'))
    const endsAt = toIso(form.get('date'), form.get('end'))
    if (!startsAt || !endsAt) {
      setError('Please enter a valid date and time.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await campus.createEventFromDemand(demand.id, {
        title: String(form.get('name')).trim(),
        description: String(form.get('description')).trim(),
        venue_id: Number(form.get('venue')),
        starts_at: startsAt,
        ends_at: endsAt,
        capacity: Number(form.get('capacity')),
      })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker={club.name.toUpperCase()} title="Create event from demand" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>Event name<input name="name" required maxLength={160} defaultValue={demand.title} /></label>
        <label>Description<textarea name="description" rows="3" maxLength={5000} defaultValue={demand.description} /></label>
        <label>
          Venue
          <select name="venue" required defaultValue={venues[0]?.id}>
            {venues.map((venue) => <option key={venue.id} value={venue.id}>{venue.name}</option>)}
          </select>
        </label>
        <label>Date<input name="date" type="date" required min={todayInputValue()} /></label>
        <div className="form-grid">
          <label>Start time<input name="start" type="time" required defaultValue="14:00" /></label>
          <label>End time<input name="end" type="time" required defaultValue="15:00" /></label>
        </div>
        <label>Seat limit<input name="capacity" type="number" min="1" max="2000" required defaultValue="30" /></label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create draft event'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function DemandBoard({ club, venues, notify, reloadEvents }) {
  const demands = useApi(() => campus.listDemands(), [])
  const [converting, setConverting] = useState(null)

  const wait = gate(demands)
  if (wait) return wait

  async function claim(demand) {
    try {
      await campus.claimDemand(demand.id, club.id)
      notify(`Claimed “${demand.title}” for ${club.name}.`)
      demands.reload()
    } catch (error) {
      notify(describeError(error), 'error')
    }
  }

  return (
    <section className="view">
      <ViewBar kicker={club.name.toUpperCase()} text="See what students are asking for and claim ideas for your club.">
        <span className="count">{demands.data.length} requests</span>
      </ViewBar>

      <Card flush icon="plus" title="Student demand board" subtitle="Sorted by student votes.">
        <DataTable
          rows={demands.data}
          columns={[
            {
              key: 'idea',
              label: 'Idea',
              render: (d) => (
                <div className="cell-stack">
                  <strong>{d.title}</strong>
                  <span>{d.description || 'No extra details'}</span>
                </div>
              ),
            },
            { key: 'votes', label: 'Votes', render: (d) => <Badge tone="ok">{d.votes} votes</Badge> },
            {
              key: 'status',
              label: 'Status',
              className: 'hide-sm',
              render: (d) => {
                const info = DEMAND_STATUS[d.status] ?? { label: d.status, tone: 'muted' }
                return (
                  <div className="cell-stack">
                    <Badge tone={info.tone}>{info.label}</Badge>
                    {d.claimed_by && <span>by {d.claimed_by}</span>}
                  </div>
                )
              },
            },
            {
              key: 'action',
              label: '',
              className: 'cell-right',
              render: (d) => {
                if (d.status === 'open') {
                  return <Btn small variant="primary" onClick={() => claim(d)}>Claim for club</Btn>
                }
                if (d.status === 'claimed' && d.club_id === club.id) {
                  return <Btn small variant="primary" onClick={() => setConverting(d)}>Create event</Btn>
                }
                return null
              },
            },
          ]}
          empty={<EmptyState icon="plus" title="No student demands yet" text="When students suggest event ideas, they will appear here." />}
        />
      </Card>

      {converting && (
        <DemandEventForm
          club={club}
          venues={venues}
          demand={converting}
          onClose={() => setConverting(null)}
          onSaved={() => {
            setConverting(null)
            notify('Draft event created from demand! Submit it from Events & planning.')
            demands.reload()
            reloadEvents()
          }}
        />
      )}
    </section>
  )
}

export default function CoordinatorView({ active, ctx, club }) {
  const { tz, notify, navigateTo, setBadge } = ctx
  const pending = useApi(() => campus.getClubMemberships(club.id, 'pending'), [club.id])
  const approved = useApi(() => campus.getClubMemberships(club.id, 'approved'), [club.id])
  const declined = useApi(() => campus.getClubMemberships(club.id, 'rejected'), [club.id])
  const events = useApi(() => campus.manageEvents(), [])
  const campusEvents = useApi(() => campus.listEvents(), [])
  const venues = useApi(() => campus.listVenues(), [])

  const pendingCount = pending.data ? pending.data.length : null
  useEffect(() => {
    if (pendingCount !== null) setBadge('memberships', pendingCount)
  }, [pendingCount, setBadge])

  const clubEvents = useMemo(
    () =>
      (events.data ?? [])
        .filter((event) => event.club_id === club.id)
        .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)),
    [events.data, club.id],
  )

  async function decide(member, status) {
    try {
      await campus.decideMembership(member.id, status)
      notify(`${member.name}’s request ${status === 'approved' ? 'was approved' : 'was declined'}.`)
    } catch (error) {
      notify(describeError(error), 'error')
    }
    pending.reload()
    approved.reload()
    declined.reload()
  }

  async function reverse(member) {
    try {
      await campus.decideMembership(member.id, 'pending')
      notify(`${member.name}’s request is back in your review list.`)
    } catch (error) {
      notify(describeError(error), 'error')
    }
    pending.reload()
    declined.reload()
  }

  const wait = gate(pending, approved, declined, events, campusEvents, venues)
  if (wait) return wait

  const upcoming = clubEvents.filter((event) => event.status !== 'cancelled' && new Date(event.ends_at) > new Date())

  if (active === 'memberships') {
    return <Memberships club={club} pending={pending.data} declined={declined.data} decide={decide} reverse={reverse} />
  }
  if (active === 'events') {
    return <Events club={club} tz={tz} venues={venues.data} clubEvents={clubEvents} notify={notify} reload={events.reload} />
  }
  if (active === 'shifts') return <Shifts club={club} tz={tz} upcoming={upcoming} notify={notify} />
  if (active === 'resources') return <Resources club={club} tz={tz} upcoming={upcoming} notify={notify} />
  if (active === 'demands') return <DemandBoard club={club} venues={venues.data} notify={notify} reloadEvents={events.reload} />
  if (active === 'attendance') return <Attendance tz={tz} events={clubEvents} notify={notify} />

  return (
    <Overview
      tz={tz}
      pending={pending.data}
      approved={approved.data}
      upcoming={upcoming}
      clubEvents={clubEvents}
      campusEvents={campusEvents.data}
      decide={decide}
      navigateTo={navigateTo}
    />
  )
}
