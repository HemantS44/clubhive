import { useEffect, useMemo, useState } from 'react'
import * as campus from '../../api/campus'
import { describeError } from '../../api/client'
import MonthCalendar, { currentMonth } from '../../components/MonthCalendar'
import { Badge, Btn, Card, ConfirmDialog, DataTable, EmptyState, EventCell, Icon, Modal, ProgressBar, StatTile, UserCell, ViewBar, gate } from '../../components/ui'
import PasswordField from '../../components/PasswordField'
import { EVENT_STATUS, initials, monthKey, overlaps, shortDate, timeRange, toneFor } from '../../lib/format'
import { validateConfirm, validateEmail, validateName, validatePassword } from '../../lib/validate'
import { useApi } from '../../lib/useApi'

// Same rules as the student sign-up form.
const coordinatorValidators = { name: validateName, email: validateEmail, password: validatePassword }

function CoordinatorForm({ onClose, onSaved }) {
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function check(field, next = values) {
    setErrors((current) => ({ ...current, [field]: coordinatorValidators[field](next[field]) }))
  }

  function change(field) {
    return (event) => {
      const next = { ...values, [field]: event.target.value }
      setValues(next)
      if (errors[field]) check(field, next) // refresh a shown error while typing
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = Object.fromEntries(
      Object.keys(coordinatorValidators).map((field) => [field, coordinatorValidators[field](values[field])]),
    )
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setSaving(true)
    setError('')
    try {
      await campus.createCoordinator({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker="CLUB LEADERSHIP" title="Add a coordinator" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>
          Full name
          <input
            value={values.name}
            onChange={change('name')}
            onBlur={() => check('name')}
            className={errors.name ? 'input-invalid' : undefined}
            aria-invalid={Boolean(errors.name)}
            maxLength={160}
            placeholder="e.g. Priya Sharma"
          />
          {errors.name && <span className="field-error" role="alert">{errors.name}</span>}
        </label>
        <label>
          Email
          <input
            type="email"
            value={values.email}
            onChange={change('email')}
            onBlur={() => check('email')}
            className={errors.email ? 'input-invalid' : undefined}
            aria-invalid={Boolean(errors.email)}
            placeholder="coordinator@campus.edu"
          />
          {errors.email && <span className="field-error" role="alert">{errors.email}</span>}
        </label>
        <PasswordField
          label="Temporary password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          value={values.password}
          onChange={change('password')}
          onBlur={() => check('password')}
          error={errors.password}
          showRules
        />
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create coordinator'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function ClubCoordinators({ club, notify, onClose }) {
  const assigned = useApi(() => campus.getClubCoordinators(club.id), [club.id])
  const everyone = useApi(() => campus.listCoordinators(), [])
  const [pick, setPick] = useState('')

  async function assign() {
    if (!pick) return
    try {
      await campus.assignCoordinator(club.id, Number(pick))
      notify('Coordinator assigned.')
      setPick('')
    } catch (error) {
      notify(describeError(error), 'error')
    }
    assigned.reload()
  }

  async function remove(person) {
    try {
      await campus.removeCoordinator(club.id, person.id)
      notify(`${person.name} was removed from ${club.name}.`)
    } catch (error) {
      notify(describeError(error), 'error')
    }
    assigned.reload()
  }

  const wait = gate(assigned, everyone)
  const assignedIds = new Set((assigned.data ?? []).map((person) => person.id))
  const available = (everyone.data ?? []).filter((person) => !assignedIds.has(person.id))

  return (
    <Modal kicker={club.name.toUpperCase()} title="Club coordinators" onClose={onClose}>
      {wait ?? (
        <>
          <p className="modal-text">Coordinators review members and plan events for this club.</p>
          {assigned.data.length === 0 && <p className="muted-text">No coordinator assigned yet.</p>}
          {assigned.data.map((person) => (
            <div className="list-row" key={person.id}>
              <div className="list-row-text">
                <strong>{person.name}</strong>
                <span>{person.email}</span>
              </div>
              <Btn small variant="text" className="push-right" onClick={() => remove(person)}>Remove</Btn>
            </div>
          ))}

          <div className="form" style={{ marginTop: 16 }}>
            <label>
              Assign a coordinator
              <select value={pick} onChange={(event) => setPick(event.target.value)}>
                <option value="">
                  {available.length === 0 ? 'No unassigned coordinators — add one first' : 'Choose a coordinator…'}
                </option>
                {available.map((person) => (
                  <option key={person.id} value={person.id}>{person.name} · {person.email}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="modal-actions">
            <Btn variant="text" onClick={onClose}>Done</Btn>
            <Btn variant="primary" disabled={!pick} onClick={assign}>Assign</Btn>
          </div>
        </>
      )}
    </Modal>
  )
}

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

function VenueForm({ venue, onClose, onSaved }) {
  const editing = Boolean(venue)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const name = String(new FormData(e.currentTarget).get('name')).trim()
    if (!name) {
      setError('Venue name is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      if (editing) await campus.updateVenue(venue.id, { name })
      else await campus.createVenue({ name })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker="CAMPUS SPACES" title={editing ? 'Rename venue' : 'Add a venue'} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>
          Venue name
          <input name="name" required maxLength={160} placeholder="e.g. Innovation Lab" defaultValue={venue?.name ?? ''} />
        </label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save name' : 'Add venue'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function Venues({ tz, venues, bookings, notify, reload, reloadVenues }) {
  const [cancelling, setCancelling] = useState(null)
  const [removingVenue, setRemovingVenue] = useState(null)
  const [editingVenue, setEditingVenue] = useState(null)
  const [addingVenue, setAddingVenue] = useState(false)
  const [busy, setBusy] = useState(false)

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

  async function confirmRemoveVenue() {
    setBusy(true)
    try {
      await campus.deleteVenue(removingVenue.id)
      notify(`${removingVenue.name} was removed.`)
      reloadVenues()
    } catch (error) {
      notify(describeError(error), 'error')
    }
    setBusy(false)
    setRemovingVenue(null)
  }

  const booked = venues.filter((venue) => bookings.some((booking) => booking.venue_id === venue.id))
  const free = venues.filter((venue) => !booked.includes(venue))

  return (
    <section className="view">
      <ViewBar kicker="SPACE & TIME" text="Manage campus venues, see what’s booked, and spot room conflicts.">
        <span className="count">{venues.length} venues · {bookings.length} upcoming bookings</span>
        <Btn variant="primary" onClick={() => setAddingVenue(true)}><Icon name="plus" size={15} /> Add venue</Btn>
      </ViewBar>

      {booked.map((venue) => {
        const list = bookings.filter((booking) => booking.venue_id === venue.id)
        return (
          <Card
            key={venue.id}
            icon="pin"
            title={venue.name}
            subtitle="Upcoming bookings"
            actions={
              <div className="row-actions">
                <Btn small variant="text" onClick={() => setEditingVenue(venue)}>Rename</Btn>
                <Badge tone="ok">{list.length} bookings</Badge>
              </div>
            }
          >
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
                  <Btn small variant="text" onClick={() => setCancelling(booking)}>Cancel</Btn>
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
            <div className="row-actions push-right">
              <span className="venue-state">Available</span>
              <Btn small variant="text" onClick={() => setEditingVenue(venue)}>Rename</Btn>
              <Btn small variant="danger" onClick={() => setRemovingVenue(venue)}>Remove</Btn>
            </div>
          </div>
        ))}
      </Card>

      {(addingVenue || editingVenue) && (
        <VenueForm
          venue={editingVenue}
          onClose={() => {
            setAddingVenue(false)
            setEditingVenue(null)
          }}
          onSaved={() => {
            notify(editingVenue ? 'Venue renamed across campus.' : 'Venue added and ready for events.')
            setAddingVenue(false)
            setEditingVenue(null)
            reloadVenues()
            reload()
          }}
        />
      )}

      {removingVenue && (
        <ConfirmDialog
          kicker="CAMPUS SPACES"
          title={`Remove ${removingVenue.name}?`}
          message="This removes the venue from the campus list. Venues with existing events cannot be removed."
          confirmLabel="Remove venue"
          cancelLabel="Keep venue"
          danger
          busy={busy}
          onConfirm={confirmRemoveVenue}
          onCancel={() => setRemovingVenue(null)}
        />
      )}

      {cancelling && (
        <ConfirmDialog
          kicker="VENUE SCHEDULE"
          title="Cancel this event?"
          message={`“${cancelling.title}” by ${cancelling.club_name} will be cancelled and ${cancelling.venue_name} will be free for that time again.`}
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

function Clubs({ clubs, reload, notify }) {
  const [showForm, setShowForm] = useState(false)
  const [showCoordinator, setShowCoordinator] = useState(false)
  const [managing, setManaging] = useState(null)

  return (
    <section className="view">
      <ViewBar kicker="CAMPUS COMMUNITY" text="Manage campus clubs and their coordinator assignments.">
        <Btn onClick={() => setShowCoordinator(true)}><Icon name="users" size={15} /> Add a coordinator</Btn>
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
              <Btn small onClick={() => setManaging(club)}>Coordinators</Btn>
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

      {showCoordinator && (
        <CoordinatorForm
          onClose={() => setShowCoordinator(false)}
          onSaved={() => {
            setShowCoordinator(false)
            notify('Coordinator account created. Now assign them to a club.')
          }}
        />
      )}

      {managing && <ClubCoordinators club={managing} notify={notify} onClose={() => setManaging(null)} />}
    </section>
  )
}

// Edit a coordinator's name and email.
const editValidators = { name: validateName, email: validateEmail }

function CoordinatorEdit({ person, onClose, onSaved }) {
  const [values, setValues] = useState({ name: person.name, email: person.email })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function check(field, next = values) {
    setErrors((current) => ({ ...current, [field]: editValidators[field](next[field]) }))
  }

  function change(field) {
    return (event) => {
      const next = { ...values, [field]: event.target.value }
      setValues(next)
      if (errors[field]) check(field, next)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = Object.fromEntries(Object.keys(editValidators).map((field) => [field, editValidators[field](values[field])]))
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setSaving(true)
    setError('')
    try {
      await campus.updateCoordinator(person.id, { name: values.name.trim(), email: values.email.trim() })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker="CLUB LEADERSHIP" title="Edit coordinator" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>
          Full name
          <input
            value={values.name}
            onChange={change('name')}
            onBlur={() => check('name')}
            className={errors.name ? 'input-invalid' : undefined}
            aria-invalid={Boolean(errors.name)}
            maxLength={160}
          />
          {errors.name && <span className="field-error" role="alert">{errors.name}</span>}
        </label>
        <label>
          Email
          <input
            type="email"
            value={values.email}
            onChange={change('email')}
            onBlur={() => check('email')}
            className={errors.email ? 'input-invalid' : undefined}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <span className="field-error" role="alert">{errors.email}</span>}
        </label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

// Set a new password for a coordinator (same rules as sign-up, plus a confirm field).
const passwordValidators = {
  password: (value) => validatePassword(value),
  confirm: (value, all) => validateConfirm(all.password, value),
}

function CoordinatorPassword({ person, onClose, onSaved }) {
  const [values, setValues] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function check(field, next = values) {
    setErrors((current) => ({ ...current, [field]: passwordValidators[field](next[field], next) }))
  }

  function change(field) {
    return (event) => {
      const next = { ...values, [field]: event.target.value }
      setValues(next)
      if (errors[field]) check(field, next)
      if (field === 'password' && next.confirm) check('confirm', next)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = Object.fromEntries(
      Object.keys(passwordValidators).map((field) => [field, passwordValidators[field](values[field], values)]),
    )
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setSaving(true)
    setError('')
    try {
      await campus.updateCoordinator(person.id, { password: values.password })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker={person.name.toUpperCase()} title="Set a new password" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <p className="modal-text">
          Choose a new password for {person.name}. They will be signed out on every device and need to use this one next time, so share it with them.
        </p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <PasswordField
          label="New password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          value={values.password}
          onChange={change('password')}
          onBlur={() => check('password')}
          error={errors.password}
          showRules
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Re-enter the password"
          value={values.confirm}
          onChange={change('confirm')}
          onBlur={() => check('confirm')}
          error={errors.confirm}
        />
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Set password'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function Coordinators({ notify }) {
  const coordinators = useApi(() => campus.listCoordinators(), [])
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [resetting, setResetting] = useState(null)

  const wait = gate(coordinators)
  const rows = coordinators.data ?? []

  return (
    <section className="view">
      <ViewBar kicker="CLUB LEADERSHIP" text="Update a coordinator’s details, or set a new password if they’re locked out.">
        <span className="count">{rows.length} {rows.length === 1 ? 'coordinator' : 'coordinators'}</span>
        <Btn variant="primary" onClick={() => setAdding(true)}><Icon name="plus" size={16} /> Add a coordinator</Btn>
      </ViewBar>

      {wait ?? (
        <Card flush icon="users" title="Coordinators" subtitle="Everyone who can run a club on ClubHive.">
          <DataTable
            rows={rows}
            columns={[
              { key: 'who', label: 'Coordinator', render: (person) => <UserCell name={person.name} sub={person.email} /> },
              {
                key: 'clubs',
                label: 'Clubs',
                className: 'hide-sm',
                render: (person) =>
                  person.clubs?.length ? (
                    <div className="row-actions">
                      {person.clubs.map((club) => <Badge key={club.id} tone="ok">{club.name}</Badge>)}
                    </div>
                  ) : (
                    <span className="muted-text">Not assigned yet</span>
                  ),
              },
              {
                key: 'actions',
                label: '',
                className: 'cell-right',
                render: (person) => (
                  <div className="row-actions">
                    <Btn small variant="text" onClick={() => setResetting(person)}>Set new password</Btn>
                    <Btn small onClick={() => setEditing(person)}>Edit details</Btn>
                  </div>
                ),
              },
            ]}
            empty={<EmptyState icon="users" title="No coordinators yet" text="Add a coordinator, then assign them to a club in the Club directory." />}
          />
        </Card>
      )}

      {adding && (
        <CoordinatorForm
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            notify('Coordinator account created. Assign them to a club in the Club directory.')
            coordinators.reload()
          }}
        />
      )}

      {editing && (
        <CoordinatorEdit
          person={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            notify('Coordinator details updated.')
            coordinators.reload()
          }}
        />
      )}

      {resetting && (
        <CoordinatorPassword
          person={resetting}
          onClose={() => setResetting(null)}
          onSaved={() => {
            notify(`New password set for ${resetting.name}. They have been signed out everywhere.`)
            setResetting(null)
          }}
        />
      )}
    </section>
  )
}

const STATUS_CHIP = {
  approved: { tone: 'green', label: 'Approved' },
  pending: { tone: 'warn', label: 'Pending review' },
  returned: { tone: 'bad', label: 'Returned' },
  draft: { tone: 'muted', label: 'Draft' },
}

function Overview({ tz, clubs, events, pending, bookings, venues, navigateTo }) {
  const [calMonth, setCalMonth] = useState(() => currentMonth(tz))
  const thisMonth = monthKey(new Date(), tz)
  const monthEvents = events.filter(
    (event) => ['approved', 'pending'].includes(event.status) && monthKey(event.starts_at, tz) === thisMonth,
  )
  const approvedThisMonth = monthEvents.filter((event) => event.status === 'approved').length

  const calendarEvents = useMemo(
    () =>
      events
        .filter((event) => event.status !== 'cancelled')
        .map((event) => ({
          ...event,
          chip: STATUS_CHIP[event.status] ?? { tone: 'muted', label: EVENT_STATUS[event.status]?.label ?? event.status },
        })),
    [events],
  )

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

      <MonthCalendar
        title="Campus event calendar"
        subtitle="Month-by-month heatmap of all active and pending events."
        year={calMonth.year}
        month={calMonth.month}
        onChange={(year, month) => setCalMonth({ year, month })}
        events={calendarEvents}
        tz={tz}
        legend={[
          { tone: 'green', label: 'Approved' },
          { tone: 'warn', label: 'Pending review' },
          { tone: 'bad', label: 'Returned' },
          { tone: 'muted', label: 'Draft' },
        ]}
      />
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

function DemandBoard() {
  const demands = useApi(() => campus.listDemands(), [])
  const wait = gate(demands)
  if (wait) return wait

  return (
    <section className="view">
      <ViewBar kicker="STUDENT DEMANDS" text="See what students are requesting across campus and which clubs claimed them.">
        <span className="count">{demands.data.length} requests</span>
      </ViewBar>

      <Card flush icon="plus" title="Campus demand board" subtitle="Sorted by student votes.">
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
              key: 'claimed',
              label: 'Claimed by',
              className: 'hide-sm',
              render: (d) => d.claimed_by || <span className="muted-text">Unclaimed</span>,
            },
            {
              key: 'status',
              label: 'Status',
              className: 'cell-right',
              render: (d) => {
                const info = DEMAND_STATUS[d.status] ?? { label: d.status, tone: 'muted' }
                return <Badge tone={info.tone}>{info.label}</Badge>
              },
            },
          ]}
          empty={<EmptyState icon="plus" title="No student demands yet" text="Student event requests will appear here once posted." />}
        />
      </Card>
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

  const bookings = events.data
    .filter((event) => ['approved', 'pending'].includes(event.status) && new Date(event.ends_at) > new Date())
    .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))

  if (active === 'approvals') return <Approvals pending={pending} tz={tz} notify={notify} reloadEvents={events.reload} />
  if (active === 'venues') return <Venues tz={tz} venues={venues.data} bookings={bookings} notify={notify} reload={events.reload} reloadVenues={venues.reload} />
  if (active === 'clubs') return <Clubs clubs={clubs.data} reload={clubs.reload} notify={notify} />
  if (active === 'coordinators') return <Coordinators notify={notify} />
  if (active === 'demands') return <DemandBoard />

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
