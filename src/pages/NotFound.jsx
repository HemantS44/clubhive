import { Link, useLocation } from 'react-router-dom'
import { roleHome } from '../api/auth'
import { useAuth } from '../auth/AuthContext'

function BrandMark() {
  return <img className="brand-logo" src="/logo.png" alt="" aria-hidden="true" />
}

function NotFound() {
  const { user, loading } = useAuth()
  const { pathname } = useLocation()
  const signedIn = !loading && Boolean(user)

  return (
    <main className="login-shell">
      <aside className="login-aside">
        <Link className="brand" to="/" aria-label="ClubHive home">
          <BrandMark />
          <span>ClubHive</span>
        </Link>
        <div className="login-aside-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> Page not found</p>
          <h1>This page<br />wandered off.</h1>
          <p>The link may be old, or the address may have a typo. Let’s get you back to your people.</p>
        </div>
        <span className="login-aside-foot">A little more connected, every day.</span>
      </aside>

      <section className="login-main" aria-label="Page not found">
        <div className="login-card notfound-card">
          <p className="notfound-code" aria-hidden="true">404</p>
          <h2>We couldn’t find that page</h2>
          <p className="login-intro">Nothing lives at this address:</p>
          <code className="notfound-path">{pathname}</code>

          <div className="notfound-actions">
            {signedIn ? (
              <>
                <Link className="button button-primary" to={roleHome(user.role)}>Back to my dashboard</Link>
                <Link className="text-link" to="/">Home page</Link>
              </>
            ) : (
              <>
                <Link className="button button-primary" to="/">Back to ClubHive</Link>
                <Link className="text-link" to="/login">Sign in</Link>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default NotFound
