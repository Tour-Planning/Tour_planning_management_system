import { useState } from 'react'
import { ArrowRight, Facebook, Instagram, Linkedin } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from './Logo'
import './Footer.css'

const NEWSLETTER_KEY = 'tourEaseNewsletterSubscribers'

export default function Footer() {
  const [notice, setNotice] = useState('')

  const subscribe = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim().toLowerCase()

    try {
      const savedSubscribers = sessionStorage.getItem(NEWSLETTER_KEY)
      const subscribers = savedSubscribers ? JSON.parse(savedSubscribers) : []
      if (!Array.isArray(subscribers)) {
        throw new Error('Newsletter signups could not be read from this browser session.')
      }
      if (subscribers.includes(email)) {
        setNotice('You’re already on the list for this session.')
        return
      }
      sessionStorage.setItem(NEWSLETTER_KEY, JSON.stringify([...subscribers, email]))
      setNotice('You’re on the list. Look out for your next travel idea!')
      event.currentTarget.reset()
    } catch (error) {
      setNotice(error.message || 'We could not save your signup in this browser session.')
    }
  }

  return (
    <footer className="site-footer">
      <div className="page-container">
        <div className="footer-columns">
          <div className="footer-brand-column">
            <Logo />
            <p>Thoughtful journeys, beautifully organized. Explore more with confidence.</p>
            <div className="footer-socials" aria-label="Social networks">
              <a href="https://www.linkedin.com/" aria-label="LinkedIn"><Linkedin size={15} /></a>
              <a href="https://www.facebook.com/" aria-label="Facebook"><Facebook size={15} /></a>
              <a href="https://www.instagram.com/" aria-label="Instagram"><Instagram size={15} /></a>
            </div>
          </div>

          <div className="footer-link-column">
            <h2>Explore</h2>
            <Link to="/packages">Travel packages</Link>
            <Link to="/about">About us</Link>
            <Link to="/packages">Travel inspiration</Link>
          </div>

          <div className="footer-link-column">
            <h2>Support</h2>
            <Link to="/customer/enquiries">Help &amp; enquiries</Link>
            <Link to="/customer/bookings">Booking support</Link>
            <Link to="/about">Our travel promise</Link>
          </div>

          <div className="footer-newsletter">
            <h2>Stay inspired</h2>
            <p>Travel ideas and private offers, in your inbox.</p>
            <form onSubmit={subscribe}>
              <label className="sr-only" htmlFor="footer-newsletter-email">Email address</label>
              <input autoComplete="email" id="footer-newsletter-email" name="email" placeholder="Email address" required type="email" />
              <button aria-label="Subscribe to travel updates" type="submit"><ArrowRight aria-hidden="true" size={19} /></button>
            </form>
            {notice && <p className="footer-newsletter-notice" role="status">{notice}</p>}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} TourEase. All rights reserved.</p>
          <div>
            <Link state={{ role: 'TRAVEL_ADMIN' }} to="/login">Travel agent portal</Link>
            <Link state={{ role: 'ADMIN' }} to="/login">Admin portal</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
