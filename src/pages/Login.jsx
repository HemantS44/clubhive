import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { roleHome } from '../api/auth'
import { describeError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import PasswordField from '../components/PasswordField'
import { validateEmail } from '../lib/validate'

function BrandMark() {
  return <img className="brand-logo" src="/logo.png" alt="" aria-hidden="true" />
}

// Sign-in only checks that a password was entered. The strength rules apply when an
// account is created, so accounts made before those rules (or seeded ones) can still sign in.
const validators = {
  email: (value) => validateEmail(value),
  password: (value) => (value ? '' : 'Password is required.'),
}

function Login() {
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { user, loading: sessionLoading, login } = useAuth()

  // Already signed in (or just signed in): go to this role's dashboard.
  if (!sessionLoading && user) return <Navigate to={roleHome(user.role)} replace />

  function check(field, next = values) {
    setErrors((current) => ({ ...current, [field]: validators[field](next[field]) }))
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
    setError('')

    const found = Object.fromEntries(Object.keys(validators).map((field) => [field, validators[field](values[field])]))
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setLoading(true)
    try {
      await login(values.email.trim(), values.password)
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
        <form className="login-card" onSubmit={handleSubmit} noValidate>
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
              value={values.email}
              onChange={change('email')}
              onBlur={() => check('email')}
              className={errors.email ? 'input-invalid' : undefined}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <span className="field-error" role="alert">{errors.email}</span>}
          </label>

          <PasswordField
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={values.password}
            onChange={change('password')}
            onBlur={() => check('password')}
            error={errors.password}
          />

          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
            {!loading && (
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <div className="login-demo">
            <strong>Demo accounts</strong>
            student@clubhive.test · coding@clubhive.test · faculty@clubhive.test
            <br />
            Password: student123
          </div>
          <p style={{ textAlign: 'center', marginTop: 16 }}>
            New student? <Link to="/signup">Create an account</Link>
          </p>
        </form>
      </section>
    </main>
  )
}

export default Login
