import { useEffect, useMemo, useState } from 'react'
import * as campus from '../../api/campus'
import { describeError } from '../../api/client'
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

function Overview({ tz, pending, approved, upcoming, decide, navigateTo }) {
  const next = upcoming[0]
  const parts = next ? dateParts(next.starts_at, tz) : null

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
    </section>
  )
}

function Memberships({ club, pending, decide }) {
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

export default function CoordinatorView({ active, ctx, club }) {
  const { tz, notify, navigateTo, setBadge } = ctx
  const pending = useApi(() => campus.getClubMemberships(club.id, 'pending'), [club.id])
  const approved = useApi(() => campus.getClubMemberships(club.id, 'approved'), [club.id])
  const events = useApi(() => campus.manageEvents(), [])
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
  }

  const wait = gate(pending, approved, events, venues)
  if (wait) return wait

  const upcoming = clubEvents.filter((event) => event.status !== 'cancelled' && new Date(event.ends_at) > new Date())

  if (active === 'memberships') return <Memberships club={club} pending={pending.data} decide={decide} />
  if (active === 'events') {
    return <Events club={club} tz={tz} venues={venues.data} clubEvents={clubEvents} notify={notify} reload={events.reload} />
  }
  if (active === 'attendance') return <Attendance tz={tz} events={clubEvents} notify={notify} />

  return (
    <Overview
      tz={tz}
      pending={pending.data}
      approved={approved.data}
      upcoming={upcoming}
      decide={decide}
      navigateTo={navigateTo}
    />
  )
}
