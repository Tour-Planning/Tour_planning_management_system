import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button'
import { useAuth } from '../../context/AuthContext'
import authService from '../../features/authentication/authService'

export default function Login() {
  console.log('Email value:', email)
console.log('Email type:', typeof email)
  const { state } = useLocation()
  const [role, setRole] = useState(state?.role || 'CUSTOMER')
  const [email, setEmail] = useState(state?.email || '')
  const [loginError, setLoginError] = useState('')
  const { loginAs } = useAuth()
  const navigate = useNavigate()

  const submit = (event) => {
    event.preventDefault()
    setLoginError('')
    try {
      console.log('Email value:', email)
console.log('Email type:', typeof email)
      const profile = role === 'CUSTOMER' ? authService.getRegisteredUser(email) : null
      loginAs(role, profile)
      const defaultPath = role === 'ADMIN'
        ? '/admin/dashboard'
        : role === 'TRAVEL_ADMIN'
          ? '/travel-admin/dashboard'
          : '/customer/dashboard'
      const returnToCustomerPage = role === 'CUSTOMER'
        && (state?.returnTo?.startsWith('/packages/')
          || state?.returnTo?.startsWith('/customer/')
          || state?.returnTo?.startsWith('/packages?book='))
      navigate(returnToCustomerPage ? state.returnTo : defaultPath)
    } catch (error) {
      setLoginError(error.message || 'We could not sign you in. Please try again.')
    }
  }

  return (
    <section className="page-container flex justify-center py-12">
      <form className="panel w-full max-w-md p-7" onSubmit={submit}>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to continue to TourEase.</p>
        {state?.message && <p className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-800" role="status">{state.message}</p>}

        <label className="mt-6 block text-sm font-medium" htmlFor="login-email">Email address</label>
        <input
          autoComplete="email"
          className="input mt-2"
          id="login-email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
          
        />

        <label className="mt-4 block text-sm font-medium" htmlFor="login-password">Password</label>
        <input autoComplete="current-password" className="input mt-2" id="login-password" placeholder="Enter password" required type="password" />

        <label className="mt-4 block text-sm font-medium" htmlFor="login-role">Demo role (temporary)</label>
        <select className="input mt-2" id="login-role" onChange={(event) => setRole(event.target.value)} value={role}>
          <option value="CUSTOMER">Customer</option>
          <option value="TRAVEL_ADMIN">Travel Admin</option>
          <option value="ADMIN">Super Admin</option>
        </select>

        {loginError && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{loginError}</p>}
        <Button className="mt-6 w-full" type="submit">Sign in</Button>
        <p className="mt-5 text-center text-sm text-slate-500">
          New here? <Link className="font-semibold text-teal-700" to="/register">Create an account</Link>
        </p>
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
          Demo login only: authentication is not connected to Spring Boot yet. Remove the role selector when real login is implemented.
        </p>
      </form>
    </section>
  )
}
