import { useEffect } from 'react'
import { dateParts, initials, toneFor } from '../lib/format'

const ICONS = {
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
  back: <><path d="M19 12H5m6-6-6 6 6 6" /></>,
  chevron: <><path d="m6 9 6 6 6-6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  alert: <><path d="M12 4 3 20h18L12 4Z" /><path d="M12 10v4m0 3h.01" /></>,
  logout: <><path d="M9 20H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 4h4" /><path d="m16 16 4-4-4-4M20 12H9" /></>,
}

export function Icon({ name, size = 18 }) {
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
      {ICONS[name]}
    </svg>
  )
}

export function BrandMark() {
  return <img className="brand-logo" src="/logo.png" alt="" aria-hidden="true" />
}

export function Avatar({ text, tone = 'green', small = false }) {
  return <span className={`u-avatar tone-${tone}${small ? ' u-avatar-sm' : ''}`}>{text}</span>
}

export function UserCell({ name, sub, tone }) {
  return (
    <div className="user-cell">
      <Avatar text={initials(name)} tone={tone ?? toneFor(name.length)} />
      <div className="cell-stack">
        <strong>{name}</strong>
        {sub && <span>{sub}</span>}
      </div>
    </div>
  )
}

export function Badge({ tone = 'muted', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

export function Btn({ variant = 'outline', small = false, className = '', type = 'button', ...props }) {
  return <button type={type} className={`btn btn-${variant}${small ? ' btn-sm' : ''} ${className}`.trim()} {...props} />
}

export function Card({ title, subtitle, icon, actions, flush = false, className = '', children }) {
  return (
    <section className={`card${flush ? ' card-flush' : ''} ${className}`.trim()}>
      {(title || actions) && (
        <header className="card-head">
          {icon && <span className="card-head-icon"><Icon name={icon} size={16} /></span>}
          <div className="card-head-text">
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions && <div className="card-head-actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

export function StatTile({ label, value, note, icon, tone = 'green' }) {
  return (
    <article className="kpi">
      <span className={`kpi-icon tone-${tone}`}><Icon name={icon} size={20} /></span>
      <div className="kpi-body">
        <span className="kpi-label">{label}</span>
        <strong>{value}</strong>
        <span className="kpi-note">{note}</span>
      </div>
    </article>
  )
}

export function ProgressBar({ value, max }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <span style={{ width: `${percent}%` }} />
    </div>
  )
}

export function EmptyState({ icon = 'users', title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name={icon} size={24} /></div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}

export function Loading({ fullscreen = false, label = 'Loading…' }) {
  return (
    <div className={fullscreen ? 'loading loading-full' : 'loading'} role="status">
      <span className="spinner" aria-hidden="true" />
      {label}
    </div>
  )
}

export function ErrorNote({ message, onRetry }) {
  return (
    <div className="error-note" role="alert">
      <Icon name="alert" />
      <div>
        <strong>Something went wrong</strong>
        <span>{message}</span>
      </div>
      {onRetry && <Btn small onClick={onRetry}>Try again</Btn>}
    </div>
  )
}

// Pass several useApi() results. Returns a loading / error element until all are ready.
export function gate(...states) {
  const failed = states.find((state) => state.error)
  if (failed) return <ErrorNote message={failed.error} onRetry={failed.reload} />
  if (states.some((state) => state.loading && state.data === null)) return <Loading />
  return null
}

export function ViewBar({ kicker, text, children }) {
  return (
    <div className="view-bar">
      <div>
        {kicker && <p className="kicker">{kicker}</p>}
        <p className="view-text">{text}</p>
      </div>
      {children && <div className="view-bar-actions">{children}</div>}
    </div>
  )
}

export function Modal({ kicker, title, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            {kicker && <p className="kicker">{kicker}</p>}
            <h3>{title}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  kicker,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Keep it',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal kicker={kicker} title={title} onClose={busy ? () => {} : onCancel}>
      <p className="modal-text">{message}</p>
      <div className="modal-actions">
        <Btn variant="text" onClick={onCancel} disabled={busy}>{cancelLabel}</Btn>
        <Btn variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </Btn>
      </div>
    </Modal>
  )
}

export function DataTable({ columns, rows, rowKey = 'id', empty = null }) {
  if (rows.length === 0) return empty
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.className}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function EventCell({ event, tz, sub }) {
  const parts = dateParts(event.starts_at, tz)
  return (
    <div className="event-cell">
      <div className={`date-tile tone-${toneFor(event.club_id)}`}>
        <span>{parts.weekday}</span>
        <strong>{parts.day}</strong>
      </div>
      <div className="cell-stack">
        <strong>{event.title}</strong>
        <span>{sub ?? event.club_name}</span>
      </div>
    </div>
  )
}
