import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Logo from './Logo'
import './Navbar.css'

const linkClass = ({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const dashboardPath = user?.role === 'ADMIN'
    ? '/admin/dashboard'
    : user?.role === 'TRAVEL_ADMIN'
      ? '/travel-admin/dashboard'
      : '/customer/dashboard'

  const signOut = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="navbar-inner page-container">
        <Logo />

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="navbar-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={`navbar-links${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <NavLink end className={linkClass} onClick={() => setMenuOpen(false)} to="/">Home</NavLink>
          <NavLink className={linkClass} onClick={() => setMenuOpen(false)} to="/packages">Packages</NavLink>
          {/* {(!user || user.role === 'CUSTOMER') && (
            <>
              <NavLink className={linkClass} onClick={() => setMenuOpen(false)} to="/customer/bookings">My Bookings</NavLink>
              <NavLink className={linkClass} onClick={() => setMenuOpen(false)} to="/customer/enquiries">Enquiries</NavLink>
            </>
          )} */}
          <NavLink className={linkClass} onClick={() => setMenuOpen(false)} to="/about">About</NavLink>
        </nav>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link className="navbar-account" to={dashboardPath}>{user.name || 'My account'}</Link>
              <button className="navbar-sign-out" onClick={signOut} type="button">Sign out</button>
            </>
          ) : (
            <>
              <Link className="navbar-login" to="/login">Log in</Link>
              <Link className="navbar-register" to="/register">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
