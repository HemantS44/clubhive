import { useMemo, useState } from 'react'
import { timeRange } from '../lib/format'
import { Btn, Card, Icon } from './ui'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pad = (n) => String(n).padStart(2, '0')

export function dayKey(value, tz) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value))
}

export function currentMonth(tz) {
  const [year, month] = dayKey(Date.now(), tz).split('-').map(Number)
  return { year, month: month - 1 }
}

export function monthRange(year, month) {
  const hour = 60 * 60 * 1000
  return {
    from: new Date(Date.UTC(year, month, 1) - 36 * hour).toISOString(),
    to: new Date(Date.UTC(year, month + 1, 1) + 36 * hour).toISOString(),
  }
}

export default function MonthCalendar({ title, subtitle, year, month, onChange, events, tz, legend }) {
  const [selected, setSelected] = useState(null)
  const todayKey = dayKey(Date.now(), tz)

  const cells = useMemo(() => {
    const lead = new Date(Date.UTC(year, month, 1)).getUTCDay()
    const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
    const days = Array.from({ length: total }, (_, i) => `${year}-${pad(month + 1)}-${pad(i + 1)}`)
    return [...Array(lead).fill(null), ...days]
  }, [year, month])

  const byDay = useMemo(() => {
    const map = new Map()
    const sorted = [...events].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
    for (const event of sorted) {
      const key = dayKey(event.starts_at, tz)
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(event)
    }
    return map
  }, [events, tz])

  const monthTotal = cells.reduce((sum, key) => sum + (key ? (byDay.get(key)?.length ?? 0) : 0), 0)
  const activeKey = selected && cells.includes(selected) ? selected : cells.includes(todayKey) ? todayKey : null
  const activeEvents = activeKey ? (byDay.get(activeKey) ?? []) : []

  const monthLabel = new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const activeLabel = activeKey
    ? new Date(`${activeKey}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })
    : ''

  function go(delta) {
    const next = new Date(Date.UTC(year, month + delta, 1))
    onChange(next.getUTCFullYear(), next.getUTCMonth())
  }

  function goToday() {
    const now = currentMonth(tz)
    onChange(now.year, now.month)
    setSelected(todayKey)
  }

  const nav = (
    <div className="cal-nav">
      <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => go(-1)}>
        <Icon name="back" size={16} />
      </button>
      <strong className="cal-month">{monthLabel}</strong>
      <button type="button" className="icon-btn" aria-label="Next month" onClick={() => go(1)}>
        <Icon name="arrow" size={16} />
      </button>
      <Btn small onClick={goToday}>Today</Btn>
    </div>
  )

  return (
    <Card icon="calendar" title={title} subtitle={subtitle} actions={nav}>
      <div className="cal-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>

      <div className="cal-grid">
        {cells.map((key, index) => {
          if (!key) return <span className="cal-blank" key={`blank-${index}`} />
          const list = byDay.get(key) ?? []
          const classes = ['cal-cell', `heat-${Math.min(list.length, 4)}`]
          if (key === todayKey) classes.push('cal-today')
          if (key === activeKey) classes.push('cal-selected')
          return (
            <button
              type="button"
              key={key}
              className={classes.join(' ')}
              onClick={() => setSelected(key)}
              aria-label={`${key}: ${list.length} ${list.length === 1 ? 'event' : 'events'}`}
              aria-pressed={key === activeKey}
            >
              <span className="cal-day">{Number(key.slice(8))}</span>
              <span className="cal-chips">
                {list.slice(0, 2).map((event) => (
                  <span key={event.id} className={`cal-chip chip-${event.chip.tone}`} title={`${event.title} · ${event.chip.label}`}>
                    {event.title}
                  </span>
                ))}
                {list.length > 2 && <span className="cal-more">+{list.length - 2} more</span>}
              </span>
            </button>
          )
        })}
      </div>

      <div className="cal-legend">
        {legend.map((item) => (
          <span className="cal-legend-item" key={item.tone}>
            <i className={`cal-swatch chip-${item.tone}`} /> {item.label}
          </span>
        ))}
        <span className="cal-legend-item cal-heat-scale">
          Fewer <i className="cal-swatch heat-1" /><i className="cal-swatch heat-2" /><i className="cal-swatch heat-3" /><i className="cal-swatch heat-4" /> More events
        </span>
      </div>

      <div className="cal-detail">
        <p className="kicker">{activeKey ? activeLabel.toUpperCase() : 'PICK A DAY'}</p>
        {!activeKey && <p className="muted-text">Select a day to see its events.</p>}
        {activeKey && activeEvents.length === 0 && <p className="muted-text">No events on this day.</p>}
        {activeEvents.map((event) => (
          <div className="cal-detail-row" key={event.id}>
            <span className="cal-detail-time">{timeRange(event.starts_at, event.ends_at, tz)}</span>
            <div className="cell-stack">
              <strong>{event.title}</strong>
              <span>{[event.venue_name, event.club_name].filter(Boolean).join(' · ')}</span>
            </div>
            <span className={`cal-chip chip-${event.chip.tone}`}>{event.chip.label}</span>
          </div>
        ))}
        <p className="cal-total">{monthTotal} {monthTotal === 1 ? 'event' : 'events'} in {monthLabel}</p>
      </div>
    </Card>
  )
}
