import { useState } from 'react'
import { Link } from 'react-router-dom'
import { initials } from '../lib/format'
import { Avatar, BrandMark, Icon } from './ui'
import './AppShell.css'

// The frame around every dashboard page: dark sidebar + white panel with a top bar.
export default function AppShell({
  config,
  role,
  active,
  onNavigate,
  title,
  badges,
  user,
  onSignOut,
  menuOpen,
  setMenuOpen,
  scope,
  children,
}) {
  const [helpVisible, setHelpVisible] = useState(false)

  return (
    <div className="app">
      {menuOpen && <button className="app-scrim" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      <aside className={`app-sidebar${menuOpen ? ' sidebar-open' : ''}`}>
        <Link className="app-brand" to="/"><BrandMark /><span>ClubHive</span></Link>

        <div className="app-workspace">
          <div>
            <small>YOUR CAMPUS</small>
            <strong>{config.name}</strong>
          </div>
          <Icon name="chevron" size={16} />
        </div>

        <nav className="app-nav" aria-label="Dashboard navigation">
          {config.navigation.map(([key, label, icon]) => (
            <button
              type="button"
              key={key}
              className={active === key ? 'app-nav-item active' : 'app-nav-item'}
              onClick={() => onNavigate(key)}
            >
              <Icon name={icon} size={18} />
              <span>{label}</span>
              {badges[key] > 0 && <span className="nav-count">{badges[key]}</span>}
            </button>
          ))}
        </nav>

        <div className="app-sidebar-bottom">
          <div className="help-card">
            <span>{helpVisible ? 'For account help, contact your campus administrator.' : 'Need a hand?'}</span>
            <strong>Your club guide is here</strong>
            <button type="button" onClick={() => setHelpVisible(!helpVisible)}>
              {helpVisible ? 'Got it' : 'Get help'} <Icon name="arrow" size={13} />
            </button>
          </div>
          <div className="user-card">
            <Avatar text={initials(user.name)} tone="blue" small />
            <div>
              <strong>{user.name}</strong>
              <span>{config.name}</span>
            </div>
            <button type="button" aria-label="Sign out" title="Sign out" onClick={onSignOut}>
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <div className="app-frame">
          <header className="app-topbar">
            <button type="button" className="icon-btn mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
              <Icon name="menu" />
            </button>
            <div className="topbar-title">
              <h2>{title}</h2>
              <p>ClubHive <b>/</b> {config.name} <b>/</b> {title}</p>
            </div>
            <div className="topbar-right">
              <span className="pill pill-term">Fall semester <b>2026</b><Icon name="chevron" size={15} /></span>
              {scope}
              <button className="icon-btn has-dot" type="button" aria-label="Notifications">
                <Icon name="bell" size={18} /><i />
              </button>
            </div>
          </header>

          <div className="app-body" data-role={role}>
            {children}
            <footer className="app-footer">
              <span>ClubHive <i>·</i> Made for a more connected campus</span>
              <span>Need help? Contact your campus admin</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  )
}
