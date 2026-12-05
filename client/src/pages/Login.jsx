import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { roleHome } from '../api/auth'
import { describeError } from '../api/client'
import { useAuth } from '../auth/AuthContext'

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 19V9m0 4c-4.2 0-6.2-2.1-6.2-5.8C9.4 7.2 12 9 12 13Zm0-1c0-4.2 2.2-6.5 6.2-6.5 0 4.1-2.1 6.5-6.2 6.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 19h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { user, loading: sessionLoading, login } = useAuth()

  // Already signed in (or just signed in): go to this role's dashboard.
  if (!sessionLoading && user) return <Navigate to={roleHome(user.role)} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
    } catch (err) {
      setError(describeError(err))
      setLoading(false)
    }
  }

  return (
    <main className="login-shell">
      <aside className="login-aside">
        <Link className="brand" to="/" aria-label="ClubHive home">
          <BrandMark />
          <span>ClubHive</span>
        </Link>
        <div className="login-aside-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> Good to see you again</p>
          <h1>Your people<br />are waiting.</h1>
          <p>Pick up where your campus community left off. Your next great idea starts with showing up.</p>
        </div>
        <span className="login-aside-foot">A little more connected, every day.</span>
      </aside>

      <section className="login-main" aria-label="Sign in">
        <form className="login-card" onSubmit={handleSubmit}>
          <Link className="login-back" to="/">← Back to ClubHive</Link>
          <h2>Welcome back</h2>
          <p className="login-intro">Sign in to find your next event, catch up with your club, and make something happen.</p>

          {error && <p className="error" role="alert">{error}</p>}

          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
            {!loading && (
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <div className="login-demo">
            <strong>Demo student account</strong>
            student@clubhive.com · student123
          </div>
        </form>
      </section>
    </main>
  )
}

export default Login
