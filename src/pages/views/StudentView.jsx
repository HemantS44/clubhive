import { useMemo, useState } from 'react'
import * as campus from '../../api/campus'
import { describeError } from '../../api/client'
import { Badge, Btn, Card, DataTable, EmptyState, EventCell, Icon, Modal, StatTile, ViewBar, gate } from '../../components/ui'
import { initials, monthLabel, shortDate, timeRange, toneFor } from '../../lib/format'
import { useApi } from '../../lib/useApi'

function JoinStatus({ membership, onJoin }) {
  if (!membership) return <Btn small onClick={onJoin}>Join club</Btn>
  const states = { pending: ['Requested', 'warn'], approved: ['Member', 'ok'], rejected: ['Declined', 'bad'] }
  const [label, tone] = states[membership.status] ?? ['Requested', 'warn']
  return <Badge tone={tone}>{label}</Badge>
}

function ClubCard({ club, membership, onJoin }) {
  return (
    <article className="club-card">
      <div className={`club-mark tone-${toneFor(club.id)}`}>{initials(club.name)}</div>
      <span className="club-category">{club.category}</span>
      <h3>{club.name}</h3>
      <p>{club.description}</p>
      <div className="club-foot">
        <span><Icon name="users" size={14} /> {membership?.status === 'approved' ? 'You’re a member' : 'Open to join'}</span>
        <JoinStatus membership={membership} onJoin={() => onJoin(club)} />
      </div>
    </article>
  )
}

function EventsTable({ events, regByEvent, tz, onToggle }) {
  const columns = [
    { key: 'event', label: 'Event', render: (event) => <EventCell event={event} tz={tz} /> },
    {
      key: 'when',
      label: 'Date & time',
      className: 'hide-sm',
      render: (event) => (
        <div className="cell-stack">
          <strong>{shortDate(event.starts_at, tz)}</strong>
          <span>{timeRange(event.starts_at, event.ends_at, tz)}</span>
        </div>
      ),
    },
    {
      key: 'venue',
      label: 'Venue',
      className: 'hide-sm',
      render: (event) => <span className="cell-icon"><Icon name="pin" size={14} /> {event.venue_name}</span>,
    },
    {
      key: 'seats',
      label: 'Seats',
      render: (event) => (event.seats_left > 0 ? `${event.seats_left} left` : <Badge tone="warn">Full</Badge>),
    },
    {
      key: 'action',
      label: '',
      className: 'cell-right',
      render: (event) => {
        const registration = regByEvent[event.id]
        if (registration) {
          const waitlisted = registration.status === 'waitlisted'
          return (
            <div className="row-actions">
              <Badge tone={waitlisted ? 'warn' : 'ok'}>{waitlisted ? 'Waitlisted' : 'You’re in'}</Badge>
              <Btn small onClick={() => onToggle(event)}>Cancel</Btn>
            </div>
          )
        }
        return (
          <Btn small variant="primary" onClick={() => onToggle(event)}>
            {event.seats_left > 0 ? 'Register' : 'Join waitlist'}
          </Btn>
        )
      },
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={events}
      empty={<EmptyState icon="calendar" title="No upcoming events yet" text="Approved events will show up here as soon as clubs publish them." />}
    />
  )
}

function Overview({ tz, clubs, memberships, events, membershipByClub, regByEvent, requestJoin, toggleRegistration, navigateTo }) {
  const now = Date.now()
  const inAWeek = now + 7 * 24 * 60 * 60 * 1000
  const thisWeek = events.filter((event) => {
    const start = new Date(event.starts_at).getTime()
    return start >= now && start <= inAWeek
  }).length
  const showingUp = events.reduce((sum, event) => sum + (event.confirmed ?? 0), 0)
  const myClubs = memberships.filter((membership) => membership.status === 'approved').length

  return (
    <section className="view">
      <div className="grid-3">
        <StatTile label="My clubs" value={myClubs} note="Your communities" icon="users" tone="green" />
        <StatTile label="Events this week" value={thisWeek} note="Find your next one" icon="calendar" tone="peach" />
        <StatTile label="People showing up" value={showingUp} note="Across upcoming events" icon="chart" tone="lilac" />
      </div>

      <div className="grid-2">
        <Card
          flush
          icon="calendar"
          title="Coming up for you"
          subtitle="Approved events across your campus."
          actions={<button type="button" className="link-btn" onClick={() => navigateTo('calendar')}>See calendar <Icon name="arrow" size={14} /></button>}
        >
          <EventsTable events={events.slice(0, 3)} regByEvent={regByEvent} tz={tz} onToggle={toggleRegistration} />
        </Card>

        <Card icon="compass" title="Clubs you might love" subtitle="Made for people like you.">
          {clubs.length === 0 && <p className="muted-text">Clubs will appear here once they are created.</p>}
          {clubs.slice(0, 3).map((club) => {
            const requested = Boolean(membershipByClub[club.id])
            return (
              <div className="list-row" key={club.id}>
                <div className={`club-mark small tone-${toneFor(club.id)}`}>{initials(club.name)}</div>
                <div className="list-row-text">
                  <strong>{club.name}</strong>
                  <span>{club.category}</span>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Request to join ${club.name}`}
                  disabled={requested}
                  onClick={() => requestJoin(club)}
                >
                  <Icon name={requested ? 'check' : 'plus'} size={16} />
                </button>
              </div>
            )
          })}
          <button type="button" className="link-btn link-btn-block" onClick={() => navigateTo('discover')}>
            Explore all clubs <Icon name="arrow" size={14} />
          </button>
        </Card>
      </div>

      <div className="tip">
        <span className="tip-spark">✳</span>
        <div>
          <strong>Your next favorite thing might be one click away.</strong>
          <span>New clubs and events are added throughout the semester.</span>
        </div>
        <Icon name="arrow" size={16} />
      </div>
    </section>
  )
}

function Discover({ clubs, membershipByClub, requestJoin }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const categories = ['All categories', ...new Set(clubs.map((club) => club.category))]
  const filtered = clubs.filter(
    (club) =>
      club.name.toLowerCase().includes(query.toLowerCase()) &&
      (category === 'All categories' || club.category === category),
  )

  return (
    <section className="view">
      <ViewBar kicker="MAKE YOURSELF AT HOME" text="There’s a club for the things you love — and the things you haven’t tried yet.">
        <span className="count">{filtered.length} clubs to explore</span>
      </ViewBar>

      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search clubs..." />
        </label>
        <label className="select-input">
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
          <Icon name="chevron" size={15} />
        </label>
      </div>

      <div className="club-grid">
        {filtered.map((club) => (
          <ClubCard key={club.id} club={club} membership={membershipByClub[club.id]} onJoin={requestJoin} />
        ))}
        {filtered.length === 0 && <p className="muted-text">No clubs match that search. Try another name or category.</p>}
      </div>
    </section>
  )
}

function Calendar({ tz, events, regByEvent, toggleRegistration }) {
  return (
    <section className="view">
      <ViewBar kicker="WHAT’S HAPPENING" text="Discover what’s coming up and save a spot for yourself.">
        <span className="pill"><Icon name="calendar" size={15} /> {monthLabel(tz)}</span>
      </ViewBar>
      <Card flush>
        <EventsTable events={events} regByEvent={regByEvent} tz={tz} onToggle={toggleRegistration} />
      </Card>
      <div className="notice">
        <Icon name="check" />
        <span><strong>Open to everyone</strong> Approved campus events are open to all students. Seats are limited, so reserve yours early.</span>
      </div>
    </section>
  )
}

function MyMemberships({ clubs, memberships, navigateTo }) {
  const clubById = Object.fromEntries(clubs.map((club) => [club.id, club]))

  return (
    <section className="view">
      <ViewBar kicker="YOUR COMMUNITIES" text="Keep up with the clubs you’ve asked to join.">
        <span className="count">{memberships.length} requests sent</span>
      </ViewBar>
      {memberships.length > 0 ? (
        <div className="club-grid">
          {memberships.map((membership) => {
            const club = clubById[membership.club_id] ?? { id: membership.club_id, name: membership.club_name, category: '', description: '' }
            return <ClubCard key={membership.id} club={club} membership={membership} onJoin={() => { }} />
          })}
        </div>
      ) : (
        <EmptyState
          icon="users"
          title="Your next community is out there"
          text="Explore clubs and send a membership request to get started."
          action={<Btn variant="primary" onClick={() => navigateTo('discover')}>Discover clubs <Icon name="arrow" size={15} /></Btn>}
        />
      )}
    </section>
  )
}

function Activity({ tz, membershipCount }) {
  const history = useApi(() => campus.getHistory(), [])
  const passport = useApi(() => campus.getPassport(), [])
  const wait = gate(history, passport)
  if (wait) return wait

  const tones = ['green', 'peach', 'lilac', 'blue']

  return (
    <section className="view">
      <ViewBar kicker="YOUR CAMPUS STORY" text="Every event you show up to becomes part of your story.">
        <a className="btn btn-outline" href="/api/me/passport/print" target="_blank" rel="noreferrer">
          <Icon name="arrow" size={15} /> Print passport
        </a>
      </ViewBar>
      <div className="grid-3">
        <StatTile label="Events attended" value={history.data.length} note="All time" icon="check" tone="green" />
        <StatTile label="Clubs explored" value={membershipCount} note="Keep discovering" icon="users" tone="peach" />
        <StatTile label="Clubs attended" value={passport.data.clubs.length} note="This semester" icon="clock" tone="lilac" />
      </div>
      <Card
        icon="check"
        title="Participation passport"
        subtitle={`${passport.data.total ?? passport.data.total_events ?? 0} events attended this half-year`}
      >
        {passport.data.clubs.length === 0 && <p className="muted-text">Attend an event and your first stamp appears here.</p>}
        {passport.data.clubs.map((club) => (
          <div className="list-row" key={club.club_id}>
            <div className={`club-mark small tone-${toneFor(club.club_id)}`}>{initials(club.club_name)}</div>
            <div className="list-row-text">
              <strong>{club.club_name}</strong>
            </div>
            <Badge tone="ok">{club.count ?? club.events_attended} attended</Badge>
          </div>
        ))}
      </Card>
      <Card title="Recent activity" subtitle="A few highlights from your semester.">
        {history.data.length === 0 && <p className="muted-text">Events you attend will appear here.</p>}
        {history.data.slice(0, 6).map((item, index) => (
          <div className="activity-row" key={item.id}>
            <span className={`dot tone-${tones[index % tones.length]}`} />
            <div className="cell-stack">
              <strong>Attended {item.title}</strong>
              <span>{item.club_name} · {shortDate(item.starts_at, tz)}</span>
            </div>
          </div>
        ))}
      </Card>
    </section>
  )
}

const DEMAND_STATUS = {
  open: ['Open', 'muted'],
  claimed: ['Claimed by a club', 'warn'],
  in_review: ['Being planned', 'warn'],
  scheduled: ['Scheduled', 'ok'],
  cancelled: ['Cancelled', 'muted'],
}

function DemandForm({ onClose, onSaved }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setError('')
    try {
      await campus.createDemand({
        title: String(form.get('title')).trim(),
        description: String(form.get('description')).trim(),
      })
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Modal kicker="DEMAND BOARD" title="Request an event" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="modal-text">Tell clubs what you would love to see. Others can vote, and a club can pick it up.</p>
        <label>What would you like to see?<input name="title" required maxLength={160} placeholder="e.g. Beginner photography walk" /></label>
        <label>Details (optional)<textarea name="description" rows="3" maxLength={5000} placeholder="Anything that helps a club plan it" /></label>
        <div className="modal-actions">
          <Btn variant="text" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" type="submit" disabled={saving}>{saving ? 'Posting…' : 'Post request'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

function DemandBoard({ tz, notify }) {
  const demands = useApi(() => campus.listDemands(), [])
  const [showForm, setShowForm] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const wait = gate(demands)

  async function toggleVote(demand) {
    setBusyId(demand.id)
    try {
      if (demand.voted) await campus.unvoteDemand(demand.id)
      else await campus.voteDemand(demand.id)
    } catch (error) {
      notify(describeError(error), 'error')
    }
    setBusyId(null)
    demands.reload()
  }

  const rows = demands.data ?? []

  return (
    <section className="view">
      <ViewBar kicker="YOU ASK, CLUBS ANSWER" text="Vote for the events you want. The most wanted ideas rise to the top.">
        <span className="count">{rows.length} requests</span>
        <Btn variant="primary" onClick={() => setShowForm(true)}><Icon name="plus" size={16} /> Request an event</Btn>
      </ViewBar>

      {wait ?? (
        <Card icon="plus" title="Most wanted" subtitle="Sorted by votes.">
          {rows.length === 0 && <p className="muted-text">No requests yet. Be the first to ask for something.</p>}
          {rows.map((demand) => {
            const [label, tone] = DEMAND_STATUS[demand.status] ?? DEMAND_STATUS.open
            const detail = demand.starts_at
              ? `Happening ${shortDate(demand.starts_at, tz)}`
              : demand.claimed_by
                ? `Picked up by ${demand.claimed_by}`
                : demand.description
            return (
              <div className="list-row" key={demand.id}>
                <div className="list-row-text">
                  <strong>{demand.title}</strong>
                  {detail && <span>{detail}</span>}
                </div>
                <div className="row-actions push-right">
                  <Badge tone={tone}>{label}</Badge>
                  <Btn
                    small
                    variant={demand.voted ? 'primary' : 'outline'}
                    disabled={busyId === demand.id}
                    onClick={() => toggleVote(demand)}
                    aria-pressed={demand.voted}
                  >
                    {demand.voted ? 'Voted' : 'Vote'} · {demand.votes}
                  </Btn>
                </div>
              </div>
            )
          })}
        </Card>
      )}

      {showForm && (
        <DemandForm
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false)
            notify('Your request is on the board.')
            demands.reload()
          }}
        />
      )}
    </section>
  )
}

function ClashModal({ clash, tz, onCancel, onConfirm }) {
  return (
    <Modal kicker="SCHEDULE CLASH" title="You already have plans then" onClose={onCancel}>
      <p className="modal-text">“{clash.event.title}” overlaps with:</p>
      <ul className="clash-list">
        {clash.conflicts.map((conflict) => (
          <li key={conflict.id}>
            <strong>{conflict.title}</strong>
            <span>{shortDate(conflict.starts_at, tz)} · {timeRange(conflict.starts_at, conflict.ends_at, tz)}</span>
          </li>
        ))}
      </ul>
      <div className="modal-actions">
        <Btn variant="text" onClick={onCancel}>Keep my plans</Btn>
        <Btn variant="primary" onClick={onConfirm}>Register anyway</Btn>
      </div>
    </Modal>
  )
}

export default function StudentView({ active, ctx }) {
  const { tz, notify, navigateTo } = ctx
  const clubs = useApi(() => campus.listClubs(), [])
  const memberships = useApi(() => campus.getMyMemberships(), [])
  const events = useApi(() => campus.listEvents(), [])
  const registrations = useApi(() => campus.getMyRegistrations(), [])
  const [clash, setClash] = useState(null)

  const membershipByClub = useMemo(
    () => Object.fromEntries((memberships.data ?? []).map((membership) => [membership.club_id, membership])),
    [memberships.data],
  )
  const regByEvent = useMemo(
    () =>
      Object.fromEntries(
        (registrations.data ?? [])
          .filter((registration) => registration.status !== 'cancelled')
          .map((registration) => [registration.event_id, registration]),
      ),
    [registrations.data],
  )

  async function requestJoin(club) {
    try {
      await campus.requestMembership(club.id)
      notify(`Your request to join ${club.name} was sent.`)
    } catch (error) {
      notify(describeError(error), 'error')
    }
    memberships.reload()
  }

  async function toggleRegistration(event, allowClash = false) {
    try {
      if (regByEvent[event.id]) {
        await campus.cancelRegistration(event.id)
        notify('Your registration was cancelled.')
      } else {
        const registration = await campus.registerForEvent(event.id, allowClash)
        notify(registration.status === 'waitlisted' ? 'You’re on the waitlist for this event.' : 'You’re registered. See you there!')
      }
    } catch (error) {
      if (error.status === 409 && error.details?.conflicts?.length) {
        setClash({ event, conflicts: error.details.conflicts })
        return
      }
      notify(describeError(error), 'error')
    }
    registrations.reload()
    events.reload()
  }

  const wait = gate(clubs, memberships, events, registrations)
  if (wait) return wait

  const shared = {
    tz,
    clubs: clubs.data,
    memberships: memberships.data,
    events: events.data,
    membershipByClub,
    regByEvent,
    requestJoin,
    toggleRegistration,
    navigateTo,
  }

  let view
  if (active === 'discover') view = <Discover {...shared} />
  else if (active === 'calendar') view = <Calendar {...shared} />
  else if (active === 'memberships') view = <MyMemberships {...shared} />
  else if (active === 'activity') view = <Activity tz={tz} membershipCount={memberships.data.length} />
  else if (active === 'demands') view = <DemandBoard tz={tz} notify={notify} />
  else view = <Overview {...shared} />

  return (
    <>
      {view}
      {clash && (
        <ClashModal
          clash={clash}
          tz={tz}
          onCancel={() => setClash(null)}
          onConfirm={() => {
            const pending = clash.event
            setClash(null)
            toggleRegistration(pending, true)
          }}
        />
      )}
    </>
  )
}
