import { useState } from 'react'
import { CalendarDays, CheckCircle2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import bookingService from '../../features/bookings/bookingService'
import './PackageBookingDialog.css'

const today = new Date().toISOString().slice(0, 10)
const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(price)

export default function PackageBookingDialog({ tour, onClose }) {
  const { user } = useAuth()
  const [travelDate, setTravelDate] = useState('')
  const [travelers, setTravelers] = useState('2')
  const [errorMessage, setErrorMessage] = useState('')
  const [booking, setBooking] = useState(null)
  const totalPrice = tour.price * Number(travelers)

  const submitBooking = (event) => {
    event.preventDefault()
    setErrorMessage('')

    const formData = new FormData(event.currentTarget)
    const departureMonth = new Date(`${travelDate}T00:00:00`).getMonth() + 1
    if (!tour.availableMonths.includes(departureMonth)) {
      setErrorMessage('This trip is not available in the selected month. Please choose another date.')
      return
    }

    try {
      const savedBooking = bookingService.createBooking({
        tourId: tour.id,
        tourName: tour.name,
        destination: tour.destination,
        image: tour.image,
        name: String(formData.get('name')).trim(),
        email: String(formData.get('email')).trim().toLowerCase(),
        phone: String(formData.get('phone')).trim(),
        address: String(formData.get('address')).trim(),
        travelDate,
        travelers: Number(travelers),
        pricePerPerson: tour.price,
        totalPrice,
        specialRequests: String(formData.get('specialRequests') || '').trim(),
      })
      setBooking(savedBooking)
    } catch (error) {
      setErrorMessage(error.message || 'We could not save this booking in your browser session.')
    }
  }

  const signInState = {
    email: booking?.email || user?.email || '',
    message: 'Your booking is saved in this browser session. Sign in to view your trips.',
    role: 'CUSTOMER',
  }

  return (
    <div className="booking-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        aria-labelledby="booking-dialog-title"
        aria-modal="true"
        className="booking-dialog"
        onKeyDown={(event) => event.key === 'Escape' && onClose()}
        role="dialog"
      >
        <button aria-label="Close booking form" className="booking-dialog-close" onClick={onClose} type="button">
          <X aria-hidden="true" size={20} />
        </button>

        {booking ? (
          <div className="booking-success">
            <span className="booking-success-icon"><CheckCircle2 aria-hidden="true" size={29} /></span>
            <p className="booking-dialog-kicker">REQUEST RECEIVED</p>
            <h2 id="booking-dialog-title">Your trip is one step closer</h2>
            <p>Your booking request for <strong>{booking.tourName}</strong> has been saved for this browser session.</p>
            <div className="booking-reference">
              <span>Booking reference</span>
              <strong>{booking.id}</strong>
            </div>
            <p className="booking-demo-notice">This is a demo booking. No payment was collected; your information stays in this tab’s session storage.</p>
            <div className="booking-success-actions">
              <Link
                className="btn-primary"
                onClick={onClose}
                state={signInState}
                to={user?.role === 'CUSTOMER' ? '/customer/bookings' : '/login'}
              >
                View my bookings
              </Link>
              <button className="booking-continue" onClick={onClose} type="button">Continue browsing</button>
            </div>
          </div>
        ) : (
          <>
            <p className="booking-dialog-kicker">PLAN YOUR GETAWAY</p>
            <h2 id="booking-dialog-title">Book {tour.name}</h2>
            <p className="booking-dialog-subtitle">{tour.destination} · {tour.duration}</p>

            <form className="booking-form" onSubmit={submitBooking}>
              <div className="booking-form-grid">
                <label>
                  <span>Full name</span>
                  <input autoComplete="name" autoFocus defaultValue={user?.name || ''} name="name" placeholder="Your full name" required />
                </label>
                <label>
                  <span>Email address</span>
                  <input autoComplete="email" defaultValue={user?.email || ''} name="email" placeholder="you@example.com" required type="email" />
                </label>
                <label>
                  <span>Phone number</span>
                  <input autoComplete="tel" defaultValue={user?.phone || ''} name="phone" placeholder="+91 98765 43210" required type="tel" />
                </label>
                <label>
                  <span>Travel date</span>
                  <span className="booking-date-input">
                    <CalendarDays aria-hidden="true" size={17} />
                    <input min={today} onChange={(event) => setTravelDate(event.target.value)} required type="date" value={travelDate} />
                  </span>
                </label>
                <label className="booking-address-field">
                  <span>Home address</span>
                  <input autoComplete="street-address" defaultValue={user?.address || ''} name="address" placeholder="Street, city, and country" required />
                </label>
                <label>
                  <span>Travelers</span>
                  <select onChange={(event) => setTravelers(event.target.value)} value={travelers}>
                    {Array.from({ length: Math.min(8, tour.seatsLeft) }, (_, index) => index + 1).map((count) => (
                      <option key={count} value={count}>{count} {count === 1 ? 'traveler' : 'travelers'}</option>
                    ))}
                  </select>
                </label>
                <label className="booking-address-field">
                  <span>Special requests <small>(optional)</small></span>
                  <textarea name="specialRequests" placeholder="Accessibility needs, room preferences, or other requests" rows="3" />
                </label>
              </div>

              {errorMessage && <p className="booking-form-error" role="alert">{errorMessage}</p>}

              <div className="booking-total">
                <span>Estimated total <small>₹{formatPrice(tour.price)} × {travelers}</small></span>
                <strong>₹{formatPrice(totalPrice)}</strong>
              </div>

              <p className="booking-demo-notice">Demo only: details are kept temporarily in this browser tab. No payment is taken.</p>
              <button className="btn-primary booking-submit" type="submit">Request booking</button>
            </form>
          </>
        )}
      </section>
    </div>
  )
}
