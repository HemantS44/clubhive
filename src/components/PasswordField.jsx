import { useId, useState } from 'react'
import { PASSWORD_RULES } from '../lib/validate'

function EyeIcon({ off }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
      {off && <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  )
}

// A password input with a show/hide button, an inline error, and an optional live rules checklist.
export default function PasswordField({
  label,
  value,
  onChange,
  onBlur,
  error,
  autoComplete,
  placeholder,
  showRules = false,
}) {
  const [visible, setVisible] = useState(false)
  const errorId = useId()

  return (
    <label>
      {label}
      <span className="pw-wrap">
        <input
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={error ? 'input-invalid' : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        <button
          type="button"
          className="pw-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          <EyeIcon off={visible} />
        </button>
      </span>
      {error && <span className="field-error" id={errorId} role="alert">{error}</span>}
      {showRules && (
        <span className="pw-rules">
          {PASSWORD_RULES.map((rule) => (
            <span key={rule.key} className={rule.test(value) ? 'pw-rule ok' : 'pw-rule'}>
              {rule.test(value) ? '✓' : '○'} {rule.label}
            </span>
          ))}
        </span>
      )}
    </label>
  )
}
