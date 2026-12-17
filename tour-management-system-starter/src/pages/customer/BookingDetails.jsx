import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, MapPin, UsersRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import PageHeading from '../../components/common/PageHeading'
import { useAuth } from '../../context/AuthContext'
import bookingService from '../../features/bookings/bookingService'

const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(price)

export default function BookingDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [booking, setBooking] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const loadBooking = () => {
    try {
      const savedBooking = bookingService.getBooking(id)
      const belongsToUser = !user?.email || savedBooking?.email === user.email.toLowerCase()
      setBooking(savedBooking && belongsToUser ? savedBooking : null)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(error.message || 'We could not load this booking from the current browser session.')
    }
  }

  useEffect(loadBooking, [id, user])

  const cancel = () => {
    try {
      setBooking(bookingService.cancelBooking(id))
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(error.message || 'We could not cancel this booking.')
    }
  }

  if (errorMessage && !booking) {
    return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700" role="alert">{errorMessage}</p>
  }

  if (!booking) {
    return (
      <div className="panel p-7 text-center">
        <h1 className="text-xl font-bold text-slate-900">Booking not found</h1>
        <p className="mt-2 text-sm text-slate-500">This booking may have expired with the browser session.</p>
        <Link className="btn-primary mt-5" to="/customer/bookings">Back to my bookings</Link>
      </div>
    )
  }

  return (
    <div>
      <Link className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-teal-700" to="/customer/bookings">
        <ArrowLeft aria-hidden="true" size={16} /> My bookings
      </Link>
      <PageHeading title="Booking details" description={`Reference ${booking.id}`} />

      <div className="panel overflow-hidden">
        <img alt="" className="h-56 w-full object-cover" src={booking.image} />
        <div className="grid gap-7 p-6 md:grid-cols-[1fr_auto] md:p-8">
          <div>
            <p className="text-sm font-semibold text-teal-700">{booking.destination}</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{booking.tourName}</h1>
            <div className="mt-5 grid gap-3 text-sm text-slate-600">
              <p className="flex items-center gap-2"><CalendarDays aria-hidden="true" className="text-teal-700" size={17} />{new Date(`${booking.travelDate}T00:00:00`).toLocaleDateString(undefined, { dateStyle: 'full' })}</p>
              <p className="flex items-center gap-2"><UsersRound aria-hidden="true" className="text-teal-700" size={17} />{booking.travelers} {booking.travelers === 1 ? 'traveler' : 'travelers'}</p>
              <p className="flex items-center gap-2"><MapPin aria-hidden="true" className="text-teal-700" size={17} />{booking.address}</p>
            </div>
            <div className="mt-6 border-t border-slate-200 pt-5">
              <h2 className="font-semibold text-slate-900">Traveler contact</h2>
              <p className="mt-2 text-sm text-slate-600">{booking.name} · {booking.email} · {booking.phone}</p>
              {booking.specialRequests && <p className="mt-3 text-sm text-slate-500">Special requests: {booking.specialRequests}</p>}
            </div>
          </div>

          <aside className="h-fit rounded-xl bg-slate-50 p-5 md:min-w-56">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Booking status</p>
            <p className={`mt-2 text-sm font-bold ${booking.status === 'CANCELLED' ? 'text-red-600' : 'text-amber-700'}`}>
              {booking.status === 'CANCELLED' ? 'Cancelled' : 'Request pending'}
            </p>
            <div className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">
              <p>₹{formatPrice(booking.pricePerPerson)} × {booking.travelers} travelers</p>
              <p className="mt-2 flex justify-between font-semibold text-slate-900">
                <span>Estimated total</span><span>₹{formatPrice(booking.totalPrice)}</span>
              </p>
            </div>
            {booking.status !== 'CANCELLED' && (
              <button className="mt-5 w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" onClick={cancel} type="button">
                Cancel request
              </button>
            )}
            <p className="mt-4 text-xs leading-5 text-slate-500">Demo request only. No payment has been taken; the request is stored for this browser session.</p>
          </aside>
        </div>
      </div>
      {errorMessage && <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700" role="alert">{errorMessage}</p>}
    </div>
  )
}
