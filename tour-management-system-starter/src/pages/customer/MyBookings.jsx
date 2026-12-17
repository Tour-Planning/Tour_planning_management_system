import { useEffect, useState } from 'react'
import { CalendarCheck, MapPin, TicketCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeading from '../../components/common/PageHeading'
import StatCard from '../../components/common/StatCard'
import { useAuth } from '../../context/AuthContext'
import bookingService from '../../features/bookings/bookingService'

const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(price)

export default function MyBookings() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    try {
      const savedBookings = bookingService.getBookings()
      const userBookings = user?.email
        ? savedBookings.filter((booking) => booking.email === user.email.toLowerCase())
        : savedBookings
      setBookings(userBookings)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(error.message || 'We could not load your bookings from this browser session.')
    }
  }, [user])

  const upcomingCount = bookings.filter((booking) => (
    booking.status !== 'CANCELLED' && booking.travelDate >= new Date().toISOString().slice(0, 10)
  )).length
  const pendingCount = bookings.filter((booking) => booking.status === 'REQUESTED').length
  const stats = [
    { label: 'Total bookings', value: bookings.length, helper: 'Saved in this browser session', icon: TicketCheck },
    { label: 'Upcoming trips', value: upcomingCount, helper: 'Scheduled travel dates', icon: CalendarCheck },
    { label: 'Pending requests', value: pendingCount, helper: 'Awaiting travel confirmation', icon: MapPin },
  ]

  return (
    <div>
      <PageHeading title="My Bookings" description="View and track your tour reservations." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => (
          <StatCard key={item.label} helper={item.helper} icon={item.icon} label={item.label} value={item.value} />
        ))}
      </div>

      {errorMessage && <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700" role="alert">{errorMessage}</p>}

      {bookings.length ? (
        <section aria-label="Your bookings" className="mt-6 grid gap-4">
          {bookings.map((booking) => (
            <article className="panel flex flex-col gap-5 p-5 sm:flex-row sm:items-center" key={booking.id}>
              <img
                alt=""
                className="h-28 w-full rounded-lg object-cover sm:w-40"
                src={booking.image}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">{booking.destination}</p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">{booking.tourName}</h2>
                <p className="mt-2 text-sm text-slate-500">
                  {new Date(`${booking.travelDate}T00:00:00`).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  {' · '}{booking.travelers} {booking.travelers === 1 ? 'traveler' : 'travelers'}
                  {' · '}₹{formatPrice(booking.totalPrice)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Ref {booking.id} · <span className={booking.status === 'CANCELLED' ? 'font-semibold text-red-600' : 'font-semibold text-amber-700'}>
                    {booking.status === 'CANCELLED' ? 'Cancelled' : 'Request pending'}
                  </span>
                </p>
              </div>
              <Link className="btn-secondary shrink-0" to={`/customer/bookings/${booking.id}`}>View details</Link>
            </article>
          ))}
        </section>
      ) : (
        !errorMessage && (
          <div className="panel mt-6 p-7 text-center">
            <h2 className="font-semibold text-slate-900">No trips booked yet</h2>
            <p className="mt-2 text-sm text-slate-500">Find a journey you love and your booking request will appear here.</p>
            <Link className="btn-primary mt-5" to="/packages">Explore packages</Link>
            <p className="mt-4 text-xs text-slate-400">Demo bookings are stored temporarily in this browser tab.</p>
          </div>
        )
      )}
    </div>
  )
}
