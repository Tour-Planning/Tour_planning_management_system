import { useState } from 'react'
import { ArrowRight, Compass, Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import authService from '../../features/authentication/authService'
import './Register.css'

const initialForm = {
  name: '',
  email: '',
  address: '',
  phone: '',
  password: '',
  confirmPassword: '',
}

export default function Register() {
  const [form, setForm] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate()

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (form.password !== form.confirmPassword) {
      setErrorMessage('Your passwords do not match. Please check and try again.')
      return
    }

    setIsSubmitting(true)
    try {
      const { confirmPassword, ...registration } = form
      const savedUser = authService.register(registration)
      navigate('/login', {
        replace: true,
        state: {
          message: 'Your account is ready. Sign in to start planning your next trip.',
          email: savedUser.email,
        },
      })
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || error.message || 'We could not create your account. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="register-page">
      <aside className="register-story" aria-label="Discover your next destination">
        <div className="register-story-content">
          <span className="register-eyebrow">Your journey starts here</span>
          <h1>More places.<br />More stories.<br />One account.</h1>
          <p>Plan, book, and manage extraordinary journeys in one beautiful place.</p>
        </div>
        <p className="register-story-note">Find your place in the world.</p>
      </aside>

      <div className="register-panel">
        <div className="register-form-wrap">
          <Link to="/" className="register-brand" aria-label="TourEase home">
            <span className="register-brand-icon"><Compass size={21} /></span>
            <span>TourEase</span>
          </Link>

          <header className="register-heading">
            <p className="register-kicker">TRAVEL STARTS WITH YOU</p>
            <h2>Create your account</h2>
            <p>Join thousands of curious travelers.</p>
          </header>

          <form className="register-form" onSubmit={submit}>
            <label className="register-field">
              <span>Full name</span>
              <input
                autoComplete="name"
                name="name"
                onChange={updateField}
                placeholder="Your full name"
                required
                value={form.name}
              />
            </label>

            <label className="register-field">
              <span>Email address</span>
              <input
                autoComplete="email"
                name="email"
                onChange={updateField}
                placeholder="you@example.com"
                required
                type="email"
                value={form.email}
              />
            </label>

            <label className="register-field">
              <span>Home address</span>
              <input
                autoComplete="street-address"
                name="address"
                onChange={updateField}
                placeholder="Street, city, and country"
                required
                value={form.address}
              />
            </label>

            <label className="register-field">
              <span>Phone number</span>
              <input
                autoComplete="tel"
                name="phone"
                onChange={updateField}
                placeholder="+1 555 123 4567"
                required
                type="tel"
                value={form.phone}
              />
            </label>

            <label className="register-field">
              <span>Password</span>
              <span className="register-password">
                <input
                  autoComplete="new-password"
                  minLength={8}
                  name="password"
                  onChange={updateField}
                  placeholder="At least 8 characters"
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="register-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            <label className="register-field">
              <span>Confirm password</span>
              <span className="register-password">
                <input
                  autoComplete="new-password"
                  minLength={8}
                  name="confirmPassword"
                  onChange={updateField}
                  placeholder="Repeat your password"
                  required
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                />
                <button
                  aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                  className="register-password-toggle"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  type="button"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {errorMessage && <p className="register-error" role="alert">{errorMessage}</p>}

            <button className="btn-primary register-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Creating your account…' : 'Create account'}
              {!isSubmitting && <ArrowRight aria-hidden="true" size={18} />}
            </button>
          </form>

          <p className="register-signin">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
