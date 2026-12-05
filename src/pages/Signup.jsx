import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { roleHome } from '../api/auth'
import { describeError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import PasswordField from '../components/PasswordField'
import { validateConfirm, validateEmail, validateName, validatePassword } from '../lib/validate'

function BrandMark() {
  return <img className="brand-logo" src="/logo.png" alt="" aria-hidden="true" />
}

// Each validator gets its own value and all the values, so "confirm" can compare with "password".
const validators = {
  name: (value) => validateName(value),
  email: (value) => validateEmail(value),
  password: (value) => validatePassword(value),
  confirm: (value, all) => validateConfirm(all.password, value),
}

function Signup() {
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { user, loading: sessionLoading, signup } = useAuth()

  // Signed up (or already signed in): go to this role's dashboard.
  if (!sessionLoading && user) return <Navigate to={roleHome(user.role)} replace />

  function check(field, next = values) {
    setErrors((current) => ({ ...current, [field]: validators[field](next[field], next) }))
  }

  function change(field) {
    return (event) => {
      const next = { ...values, [field]: event.target.value }
      setValues(next)
      if (errors[field]) check(field, next) // refresh a shown error while typing
      if (field === 'password' && next.confirm) check('confirm', next) // keep the match check current
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const found = Object.fromEntries(
      Object.keys(validators).map((field) => [field, validators[field](values[field], values)]),
    )
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setLoading(true)
    try {
      await signup(values.name.trim(), values.email.trim(), values.password)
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
          <p className="eyebrow"><span className="eyebrow-dot" /> Join your campus</p>
          <h1>Your people<br />are waiting.</h1>
          <p>Create a student account to discover clubs, join events and build your campus story.</p>
        </div>
        <span className="login-aside-foot">A little more connected, every day.</span>
      </aside>

      <section className="login-main" aria-label="Create account">
        <form className="login-card" onSubmit={handleSubmit} noValidate>
          <Link className="login-back" to="/">← Back to ClubHive</Link>
          <h2>Create your account</h2>
          <p className="login-intro">Student accounts are free. Club coordinators are added by faculty.</p>

          {error && <p className="error" role="alert">{error}</p>}

          <label>
            Full name
            <input
              type="text"
              autoComplete="name"
              placeholder="Your name"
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
            autoComplete="new-password"
            placeholder="Create a password"
            value={values.password}
            onChange={change('password')}
            onBlur={() => check('password')}
            error={errors.password}
            showRules
          />

          <PasswordField
            label="Confirm password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={values.confirm}
            onChange={change('confirm')}
            onBlur={() => check('confirm')}
            error={errors.confirm}
          />

          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <p style={{ textAlign: 'center', marginTop: 16 }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </section>
    </main>
  )
}

export default Signup
