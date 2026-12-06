import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as campus from '../api/campus'
import { useAuth } from '../auth/AuthContext'
import AppShell from '../components/AppShell'
import { Btn, EmptyState, ErrorNote, Icon, Loading } from '../components/ui'
import { todayLine } from '../lib/format'
import { RefreshContext } from '../lib/refresh'
import { useApi } from '../lib/useApi'
import { roleContent } from './roleConfig'
import CoordinatorView from './views/CoordinatorView'
import FacultyView from './views/FacultyView'
import StudentView from './views/StudentView'

function Dashboard({ role }) {
  const config = roleContent[role]
  const navigate = useNavigate()
  const { user, timeZone, logout } = useAuth()

  const [active, setActive] = useState('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [badges, setBadges] = useState({})
  const [clubId, setClubId] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  // Coordinators can manage more than one club (GET /api/me/clubs).
  const myClubs = useApi(() => (role === 'coordinator' ? campus.getMyClubs() : Promise.resolve([])), [role])
  const clubs = myClubs.data ?? []
  const club = clubs.find((item) => item.id === clubId) ?? clubs[0] ?? null

  const notify = useCallback((message, tone = 'ok') => setToast({ message, tone, id: Date.now() }), [])
  const setBadge = useCallback(
    (key, count) => setBadges((current) => (current[key] === count ? current : { ...current, [key]: count })),
    [],
  )

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 3400)
    return () => window.clearTimeout(timer)
  }, [toast])

  function navigateTo(page) {
    setActive(page)
    setMenuOpen(false)
  }

  async function signOut() {
    await logout()
    navigate('/login')
  }

  const selected = config.navigation.find(([key]) => key === active)
  const title = selected ? selected[1] : 'Overview'
  const ctx = { tz: timeZone, notify, navigateTo, setBadge }

  const scope =
    role === 'coordinator' && clubs.length > 0 ? (
      <label className="pill pill-select">
        <select value={club?.id ?? ''} onChange={(event) => setClubId(Number(event.target.value))} aria-label="Active club">
          {clubs.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
        <Icon name="chevron" size={15} />
      </label>
    ) : (
      <span className="pill">{config.name}</span>
    )

  let body
  if (role === 'coordinator') {
    if (myClubs.error) body = <ErrorNote message={myClubs.error} onRetry={myClubs.reload} />
    else if (myClubs.loading && myClubs.data === null) body = <Loading />
    else if (!club) {
      body = (
        <EmptyState
          icon="users"
          title="You’re not managing a club yet"
          text="Ask a faculty admin to assign you to a club, then refresh this page."
        />
      )
    } else body = <CoordinatorView key={club.id} active={active} ctx={ctx} club={club} />
  } else if (role === 'student') {
    body = <StudentView active={active} ctx={ctx} />
  } else {
    body = <FacultyView active={active} ctx={ctx} />
  }

  const overview = active === 'overview'

  // Every page loads fresh data once when you open it, and again whenever Refresh is pressed.
  const refreshVersion = `${active}:${refreshTick}`

  return (
    <RefreshContext.Provider value={refreshVersion}>
    <AppShell
      config={config}
      role={role}
      active={active}
      onNavigate={navigateTo}
      title={title}
      badges={badges}
      user={user}
      onSignOut={signOut}
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
      scope={scope}
    >
      <div className="pagehead">
        <div className="pagehead-main">
          {!overview && (
            <button type="button" className="back-btn" onClick={() => navigateTo('overview')} aria-label="Back to overview">
              <Icon name="back" size={18} />
            </button>
          )}
          <div>
            <h1>{overview ? config.greeting : title}</h1>
            <p className="kicker">{todayLine(timeZone).toUpperCase()}</p>
            <p className="pagehead-sub">
              {overview ? config.subtitle : `Everything you need to manage ${title.toLowerCase()} in one place.`}
            </p>
          </div>
        </div>
        <div className="pagehead-actions">
          <Btn onClick={() => setRefreshTick((n) => n + 1)} title="Reload the latest data">↻ Refresh</Btn>
          {overview && role === 'student' && (
            <Btn onClick={() => navigateTo('calendar')}><Icon name="calendar" size={15} /> Browse events</Btn>
          )}
          {overview && role === 'coordinator' && (
            <Btn variant="primary" onClick={() => navigateTo('events')}><Icon name="plus" size={16} /> Plan an event</Btn>
          )}
          {overview && role === 'faculty' && (
            <Btn onClick={() => navigateTo('approvals')}><Icon name="check" size={15} /> Review events</Btn>
          )}
        </div>
      </div>

      {body}

      {toast && (
        <div className={`toast toast-${toast.tone}`} role="status" key={toast.id}>
          {toast.message}
        </div>
      )}
    </AppShell>
    </RefreshContext.Provider>
  )
}

export default Dashboard
