import { useEffect, useMemo, useState } from 'react'
import * as campus from '../../api/campus'
import { describeError } from '../../api/client'
import { Badge, Btn, Card, DataTable, EmptyState, EventCell, Icon, Modal, ProgressBar, StatTile, ViewBar, gate } from '../../components/ui'
import { EVENT_STATUS, initials, monthKey, overlaps, shortDate, timeRange, toneFor } from '../../lib/format'
import { useApi } from '../../lib/useApi'

function ClubForm({ onClose, onSaved }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setError('')
    try {
      await campus.createClub({
        name: String(form.get('name')).trim(),
        category: String(form.get('category')).trim(),
        description: String(form.get('description')).trim(),
      })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker="CAMPUS COMMUNITY" title="Add a club" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>Club name<input name="name" required maxLength={160} placeholder="e.g. Film Circle" /></label>
        <label>Category<input name="category" required maxLength={160} placeholder="e.g. Arts & culture" /></label>
        <label>Description<textarea name="description" rows="3" maxLength={5000} placeholder="What is this club about?" /></label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create club'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function Approvals({ pending, tz, notify, reloadEvents }) {
  const key = pending.map((event) => event.id).join(',')
  const conflicts = useApi(async () => {
    const entries = await Promise.all(
      pending.map(async (event) => [event.id, await campus.eventConflicts(event.id)]),
    )
    return Object.fromEntries(entries)
  }, [key])
  const [returning, setReturning] = useState(null)

  async function approve(event) {
    try {
      await campus.reviewEvent(event.id, { decision: 'approve' })
      notify('Event approved and added to the campus calendar.')
    } catch (error) {
      notify(describeError(error), 'error')
      conflicts.reload()
    }
    reloadEvents()
  }

  async function sendBack(event, reason) {
    try {
      await campus.reviewEvent(event.id, { decision: 'return', reason })
      notify('Event returned to the coordinator for revision.')
      setReturning(null)
    } catch (error) {
      notify(describeError(error), 'error')
    }
    reloadEvents()
  }

  const wait = gate(conflicts)

  return (
    <section className="view">
      <ViewBar kicker="FACULTY REVIEW" text="Check the details and venue availability before events go live.">
        <span className="count">{pending.length} awaiting review</span>
      </ViewBar>

      {wait ?? (
        <div className="stack">
          {pending.map((event) => {
            const clashes = conflicts.data?.[event.id] ?? []
            const clash = clashes[0]
            return (
              <article className="approval" key={event.id}>
                <div className="approval-top">
                  <div className={`club-mark tone-${toneFor(event.club_id)}`}>{initials(event.club_name)}</div>
                  <div className="approval-title">
                    <span className="club-category">{event.club_name}</span>
                    <h3>{event.title}</h3>
                  </div>
                  <Badge tone="warn">Needs review</Badge>
                </div>

                <div className="approval-details">
                  <span><Icon name="calendar" size={14} /> {shortDate(event.starts_at, tz)}</span>
                  <span><Icon name="clock" size={14} /> {timeRange(event.starts_at, event.ends_at, tz)}</span>
                  <span><Icon name="pin" size={14} /> {event.venue_name}</span>
                  <span><Icon name="users" size={14} /> {event.capacity} seats</span>
                </div>

                {clash && (
                  <div className="conflict">
                    <span className="conflict-mark">!</span>
                    <div>
                      <strong>Venue conflict detected</strong>
                      <span>
                        {event.venue_name} is already booked on {shortDate(clash.starts_at, tz)}, {timeRange(clash.starts_at, clash.ends_at, tz)}
                        {' '}for “{clash.title}”. This event overlaps with it.
                      </span>
                    </div>
                  </div>
                )}

                <div className="approval-actions">
                  <Btn variant="text" onClick={() => setReturning(event)}>Return with a note</Btn>
                  <Btn variant="primary" disabled={clashes.length > 0} onClick={() => approve(event)}>
                    {clashes.length > 0 ? 'Resolve conflict to approve' : 'Approve event'}
                    {clashes.length === 0 && <Icon name="check" size={15} />}
                  </Btn>
                </div>
              </article>
            )
          })}
          {pending.length === 0 && <EmptyState icon="check" title="All caught up" text="There are no events waiting for review." />}
        </div>
      )}

      {returning && (
        <Modal kicker="REVISION REQUEST" title="Return to coordinator" onClose={() => setReturning(null)}>
          <form
            className="form"
            onSubmit={(event) => {
              event.preventDefault()
              const reason = String(new FormData(event.currentTarget).get('reason')).trim()
              sendBack(returning, reason)
            }}
          >
            <p className="modal-text">Add a clear note so the club knows what to update before resubmitting.</p>
            <label>
              Reason for return
              <textarea name="reason" required rows="4" placeholder="e.g. Please choose a different venue because Seminar Hall is already booked." />
            </label>
            <div className="modal-actions">
              <Btn variant="text" onClick={() => setReturning(null)}>Cancel</Btn>
              <Btn variant="primary" type="submit">Send note</Btn>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}

function Venues({ tz, venues, bookings }) {
  const booked = venues.filter((venue) => bookings.some((booking) => booking.venue_id === venue.id))
  const free = venues.filter((venue) => !booked.includes(venue))

  return (
    <section className="view">
      <ViewBar kicker="SPACE & TIME" text="See what’s booked across campus and spot room conflicts at a glance.">
        <span className="count">{bookings.length} upcoming bookings</span>
      </ViewBar>

      {booked.map((venue) => {
        const list = bookings.filter((booking) => booking.venue_id === venue.id)
        return (
          <Card key={venue.id} icon="pin" title={venue.name} subtitle="Upcoming bookings" actions={<Badge tone="ok">{list.length} bookings</Badge>}>
            {list.map((booking) => {
              const clash = booking.status === 'pending' && list.some((other) => other.status === 'approved' && overlaps(booking, other))
              return (
                <div className={`booking${clash ? ' booking-clash' : ''}`} key={booking.id}>
                  <span className="booking-time">{shortDate(booking.starts_at, tz)}<br />{timeRange(booking.starts_at, booking.ends_at, tz)}</span>
                  <div className="cell-stack">
                    <strong>{booking.title}</strong>
                    <span>{booking.club_name} · {clash ? 'Conflict detected' : EVENT_STATUS[booking.status].label}</span>
                  </div>
                  {clash ? <Badge tone="bad">Overlap</Badge> : booking.status === 'approved' ? <Icon name="check" /> : null}
                </div>
              )
            })}
          </Card>
        )
      })}

      <div className="notice">
        <Icon name="check" />
        <span><strong>Back-to-back events are okay.</strong> Events can share a venue when one ends exactly as the next begins.</span>
      </div>

      <Card icon="pin" title="Other campus spaces" subtitle="Venues with no upcoming bookings.">
        {free.length === 0 && <p className="muted-text">Every venue has something planned.</p>}
        {free.map((venue) => (
          <div className="list-row" key={venue.id}>
            <span className="venue-icon"><Icon name="pin" /></span>
            <strong>{venue.name}</strong>
            <span className="venue-state push-right">Available</span>
          </div>
        ))}
      </Card>
    </section>
  )
}

function Clubs({ clubs, reload, notify }) {
  const [showForm, setShowForm] = useState(false)

  return (
    <section className="view">
      <ViewBar kicker="CAMPUS COMMUNITY" text="Manage campus clubs and their coordinator assignments.">
        <Btn variant="primary" onClick={() => setShowForm(true)}><Icon name="plus" size={16} /> Add a club</Btn>
      </ViewBar>

      <div className="club-grid">
        {clubs.map((club) => (
          <article className="club-card" key={club.id}>
            <div className={`club-mark tone-${toneFor(club.id)}`}>{initials(club.name)}</div>
            <span className="club-category">{club.category}</span>
            <h3>{club.name}</h3>
            <p>{club.description}</p>
            <div className="club-foot">
              <span><Icon name="users" size={14} /> Campus club</span>
              <Badge tone="ok">Active</Badge>
            </div>
          </article>
        ))}
        {clubs.length === 0 && <p className="muted-text">No clubs yet. Add the first one.</p>}
      </div>

      {showForm && (
        <ClubForm
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false)
            notify('The club was created.')
            reload()
          }}
        />
      )}
    </section>
  )
}

function Overview({ tz, clubs, events, pending, bookings, venues, navigateTo }) {
  const thisMonth = monthKey(new Date(), tz)
  const monthEvents = events.filter(
    (event) => ['approved', 'pending'].includes(event.status) && monthKey(event.starts_at, tz) === thisMonth,
  )
  const approvedThisMonth = monthEvents.filter((event) => event.status === 'approved').length

  const columns = [
    { key: 'event', label: 'Event', render: (event) => <EventCell event={event} tz={tz} /> },
    { key: 'venue', label: 'Venue', className: 'hide-sm', render: (event) => event.venue_name },
    { key: 'status', label: 'Status', className: 'cell-right', render: () => <Badge tone="warn">Pending</Badge> },
  ]

  return (
    <section className="view">
      <div className="grid-3">
        <StatTile label="Active clubs" value={clubs.length} note="Across campus" icon="users" tone="green" />
        <StatTile label="Events this month" value={monthEvents.length} note={`${approvedThisMonth} approved so far`} icon="calendar" tone="peach" />
        <StatTile label="Need your review" value={pending.length} note="Keep the calendar moving" icon="check" tone="lilac" />
      </div>

      <div className="grid-2">
        <Card
          flush
          icon="check"
          title="Waiting for approval"
          subtitle="Review venues and details before publishing."
          actions={<button type="button" className="link-btn" onClick={() => navigateTo('approvals')}>Review all <Icon name="arrow" size={14} /></button>}
        >
          <DataTable
            rows={pending.slice(0, 3)}
            columns={columns}
            empty={<EmptyState icon="check" title="All caught up" text="No events are waiting for review." />}
          />
        </Card>

        <Card
          icon="pin"
          title="Campus spaces"
          subtitle="Make every booking count."
          actions={<button type="button" className="link-btn" onClick={() => navigateTo('venues')}>View schedule <Icon name="arrow" size={14} /></button>}
        >
          {venues.length === 0 && <p className="muted-text">Venues will appear here once they are set up.</p>}
          {venues.slice(0, 3).map((venue) => {
            const list = bookings.filter((booking) => booking.venue_id === venue.id)
            const clash = list.some(
              (booking) => booking.status === 'pending' && list.some((other) => other.status === 'approved' && overlaps(booking, other)),
            )
            return (
              <div className="list-row" key={venue.id}>
                <span className="venue-icon"><Icon name="pin" /></span>
                <div className="list-row-text">
                  <strong>{venue.name}</strong>
                  <span>{list.length === 0 ? 'No upcoming bookings' : `${list.length} upcoming ${list.length === 1 ? 'booking' : 'bookings'}`}</span>
                </div>
                {clash ? <Badge tone="bad">Check</Badge> : <span className="venue-state">{list.length === 0 ? 'Open' : 'In use'}</span>}
              </div>
            )
          })}
        </Card>
      </div>

      <div className="card card-progress-card">
        <div className="cell-stack">
          <strong>Review progress this month</strong>
          <span>{approvedThisMonth} of {monthEvents.length} events approved</span>
        </div>
        <ProgressBar value={approvedThisMonth} max={monthEvents.length} />
      </div>
    </section>
  )
}

export default function FacultyView({ active, ctx }) {
  const { tz, notify, navigateTo, setBadge } = ctx
  const events = useApi(() => campus.manageEvents(), [])
  const clubs = useApi(() => campus.listClubs(), [])
  const venues = useApi(() => campus.listVenues(), [])

  const pending = useMemo(
    () =>
      (events.data ?? [])
        .filter((event) => event.status === 'pending')
        .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)),
    [events.data],
  )

  const pendingCount = events.data ? pending.length : null
  useEffect(() => {
    if (pendingCount !== null) setBadge('approvals', pendingCount)
  }, [pendingCount, setBadge])

  const wait = gate(events, clubs, venues)
  if (wait) return wait

  // Upcoming approved + pending events, used for the venue schedule.
  const bookings = events.data
    .filter((event) => ['approved', 'pending'].includes(event.status) && new Date(event.ends_at) > new Date())
    .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))

  if (active === 'approvals') return <Approvals pending={pending} tz={tz} notify={notify} reloadEvents={events.reload} />
  if (active === 'venues') return <Venues tz={tz} venues={venues.data} bookings={bookings} />
  if (active === 'clubs') return <Clubs clubs={clubs.data} reload={clubs.reload} notify={notify} />

  return (
    <Overview
      tz={tz}
      clubs={clubs.data}
      events={events.data}
      pending={pending}
      bookings={bookings}
      venues={venues.data}
      navigateTo={navigateTo}
    />
  )
}
