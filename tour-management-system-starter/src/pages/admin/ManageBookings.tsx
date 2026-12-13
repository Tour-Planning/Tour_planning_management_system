import { useMemo, useState, type ChangeEvent } from 'react'
import { ArrowLeft, CalendarDays, Eye, Search, SlidersHorizontal, X } from 'lucide-react'
import PageHeading from '../../components/common/PageHeading'
import DashboardHeader from '../../components/common/DashboardHeader'
import { useAuth } from '../../context/AuthContext'

type BookingStatus = 'Confirmed' | 'Pending' | 'Cancelled' | 'Completed'
type PaymentStatus = 'Paid' | 'Partially paid' | 'Refunded'

interface ItineraryDay {
  dayNumber: number
  title: string
  description: string
  meals: string[]
}

interface BookingRecord {
  id: string
  createdAt: string
  travelDate: string
  returnDate: string
  status: BookingStatus
  travelers: number
  customer: {
    id: string
    fullName: string
    email: string
    phone: string
    address: string
  }
  package: {
    id: string
    name: string
    destination: string
    category: string
    durationDays: number
    durationNights: number
    itinerary: ItineraryDay[]
  }
  payment: {
    currency: 'INR'
    totalAmount: number
    paidAmount: number
    status: PaymentStatus
    method: string
    transactionId: string
  }
}

interface TravelAgentAssignment {
  email: string
  packageIds: string[]
}

function readTravelAgentAssignments(): TravelAgentAssignment[] {
  try {
    const storedAgents: unknown = JSON.parse(localStorage.getItem('tourEaseTravelAgents') || '[]')
    if (!Array.isArray(storedAgents)) return []

    return storedAgents.filter((agent): agent is TravelAgentAssignment => (
      typeof agent === 'object'
      && agent !== null
      && 'email' in agent
      && typeof agent.email === 'string'
      && 'packageIds' in agent
      && Array.isArray(agent.packageIds)
      && agent.packageIds.every((packageId: unknown) => typeof packageId === 'string')
    ))
  } catch (error) {
    console.error('Unable to read travel-agent booking assignments.', error)
    return []
  }
}

function getAssignedPackageId(bookingPackageId: string) {
  return bookingPackageId.replace(/^PKG-/, 'FKG-')
}

const initialBookings: BookingRecord[] = [
  {
    id: 'BK-2048',
    createdAt: '2025-06-11T09:30:00',
    travelDate: '2025-09-18',
    returnDate: '2025-09-23',
    status: 'Confirmed',
    travelers: 2,
    customer: {
      id: 'CUS-2048',
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@example.com',
      phone: '+91 98765 43210',
      address: 'Mumbai, Maharashtra, India',
    },
    package: {
      id: 'PKG-101',
      name: 'Santorini Sunset Escape',
      destination: 'Santorini, Greece',
      category: 'Romantic',
      durationDays: 6,
      durationNights: 5,
      itinerary: [
        { dayNumber: 1, title: 'Arrival in Santorini', description: 'Airport pickup, hotel check-in, and a relaxed evening in Fira.', meals: ['Dinner'] },
        { dayNumber: 2, title: 'Fira and the caldera', description: 'Explore Fira and enjoy a guided walk along the caldera cliffs.', meals: ['Breakfast'] },
        { dayNumber: 3, title: 'Sailing and hot springs', description: 'Join a catamaran cruise with a stop at the volcanic hot springs.', meals: ['Breakfast', 'Lunch'] },
        { dayNumber: 4, title: 'Oia sunset', description: 'Spend the day at leisure before a sunset visit to Oia.', meals: ['Breakfast'] },
        { dayNumber: 5, title: 'Island day at leisure', description: 'Enjoy a flexible day for the beach, shopping, or optional activities.', meals: ['Breakfast'] },
        { dayNumber: 6, title: 'Departure', description: 'Breakfast and transfer to the airport for your return flight.', meals: ['Breakfast'] },
      ],
    },
    payment: {
      currency: 'INR',
      totalAmount: 217800,
      paidAmount: 217800,
      status: 'Paid',
      method: 'UPI',
      transactionId: 'TXN-928401',
    },
  },
  {
    id: 'BK-2047',
    createdAt: '2025-07-02T14:15:00',
    travelDate: '2025-11-06',
    returnDate: '2025-11-14',
    status: 'Pending',
    travelers: 1,
    customer: {
      id: 'CUS-2047',
      fullName: 'Maya Chen',
      email: 'maya.chen@example.com',
      phone: '+91 98220 11223',
      address: 'Pune, Maharashtra, India',
    },
    package: {
      id: 'PKG-103',
      name: 'Timeless Japan',
      destination: 'Kyoto, Japan',
      category: 'Culture',
      durationDays: 9,
      durationNights: 8,
      itinerary: [
        { dayNumber: 1, title: 'Welcome to Kyoto', description: 'Arrival, hotel transfer, and free time in the city.', meals: ['Dinner'] },
        { dayNumber: 2, title: 'Eastern Kyoto temples', description: 'Visit historic temples and traditional streets in Higashiyama.', meals: ['Breakfast'] },
        { dayNumber: 3, title: 'Arashiyama', description: 'Explore the bamboo grove, riverside, and nearby gardens.', meals: ['Breakfast', 'Lunch'] },
        { dayNumber: 4, title: 'Fushimi Inari', description: 'Walk through the shrine gates and enjoy an afternoon at leisure.', meals: ['Breakfast'] },
        { dayNumber: 5, title: 'Nara day trip', description: 'Discover Nara Park and its historic temple complex.', meals: ['Breakfast'] },
        { dayNumber: 6, title: 'Tea and crafts', description: 'Take part in a tea ceremony and browse local craft shops.', meals: ['Breakfast'] },
        { dayNumber: 7, title: 'Osaka excursion', description: 'Optional day trip to Osaka for food and city sightseeing.', meals: ['Breakfast'] },
        { dayNumber: 8, title: 'Kyoto at leisure', description: 'A flexible final day to revisit favorite neighborhoods.', meals: ['Breakfast'] },
        { dayNumber: 9, title: 'Departure', description: 'Hotel checkout and airport transfer.', meals: ['Breakfast'] },
      ],
    },
    payment: {
      currency: 'INR',
      totalAmount: 159900,
      paidAmount: 50000,
      status: 'Partially paid',
      method: 'Credit card',
      transactionId: 'TXN-928387',
    },
  },
  {
    id: 'BK-2046',
    createdAt: '2025-07-09T11:05:00',
    travelDate: '2025-10-12',
    returnDate: '2025-10-18',
    status: 'Confirmed',
    travelers: 2,
    customer: {
      id: 'CUS-2046',
      fullName: 'Noah Williams',
      email: 'noah.williams@example.com',
      phone: '+91 98111 22003',
      address: 'New Delhi, India',
    },
    package: {
      id: 'PKG-102',
      name: 'Soulful Bali Retreat',
      destination: 'Bali, Indonesia',
      category: 'Wellness',
      durationDays: 7,
      durationNights: 6,
      itinerary: [
        { dayNumber: 1, title: 'Arrival in Bali', description: 'Airport transfer and resort check-in.', meals: ['Dinner'] },
        { dayNumber: 2, title: 'Ubud introduction', description: 'Visit Ubud market and nearby cultural landmarks.', meals: ['Breakfast'] },
        { dayNumber: 3, title: 'Wellness and rice terraces', description: 'Morning yoga followed by a guided rice terrace walk.', meals: ['Breakfast', 'Lunch'] },
        { dayNumber: 4, title: 'Water temple', description: 'Visit a traditional water temple and enjoy a spa session.', meals: ['Breakfast'] },
        { dayNumber: 5, title: 'Coastal day', description: 'Spend a relaxed day by the coast with optional water activities.', meals: ['Breakfast'] },
        { dayNumber: 6, title: 'Free day', description: 'Enjoy the resort or book an optional island excursion.', meals: ['Breakfast'] },
        { dayNumber: 7, title: 'Departure', description: 'Breakfast and transfer to the airport.', meals: ['Breakfast'] },
      ],
    },
    payment: {
      currency: 'INR',
      totalAmount: 149800,
      paidAmount: 149800,
      status: 'Paid',
      method: 'Net banking',
      transactionId: 'TXN-928364',
    },
  },
]

const bookingStatuses: Array<'All statuses' | BookingStatus> = [
  'All statuses',
  'Confirmed',
  'Pending',
  'Cancelled',
  'Completed',
]

function formatPrice(amount: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

function getStatusTone(status: BookingStatus) {
  if (status === 'Confirmed' || status === 'Completed') return 'bg-emerald-50 text-emerald-700'
  if (status === 'Pending') return 'bg-amber-50 text-amber-700'
  return 'bg-rose-50 text-rose-700'
}

function BookingDetails({ booking, onClose }: { booking: BookingRecord; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
      <section
        className="my-auto max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-details-title"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">{booking.id}</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900" id="booking-details-title">Booking details</h2>
            <p className="mt-1 text-sm text-slate-500">Booked {formatDateTime(booking.createdAt)}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusTone(booking.status)}`}>
              {booking.status}
            </span>
            <button
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              onClick={onClose}
              aria-label="Close booking details"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="font-semibold text-slate-900">Customer</h3>
              <dl className="mt-4 grid gap-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Name · Customer ID</dt>
                  <dd className="mt-1 font-medium text-slate-800">{booking.customer.fullName} · {booking.customer.id}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="mt-1 break-all font-medium text-slate-800">{booking.customer.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Phone</dt>
                  <dd className="mt-1 font-medium text-slate-800">{booking.customer.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Address</dt>
                  <dd className="mt-1 font-medium text-slate-800">{booking.customer.address}</dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="font-semibold text-slate-900">Package and travel</h3>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Package</dt>
                  <dd className="mt-1 font-semibold text-slate-800">{booking.package.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Package ID</dt>
                  <dd className="mt-1 font-medium text-slate-800">{booking.package.id}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Category</dt>
                  <dd className="mt-1 font-medium text-slate-800">{booking.package.category}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Destination</dt>
                  <dd className="mt-1 font-medium text-slate-800">{booking.package.destination}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Duration</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {booking.package.durationDays} days / {booking.package.durationNights} nights
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Travel dates</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {formatDate(booking.travelDate)} – {formatDate(booking.returnDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Travelers</dt>
                  <dd className="mt-1 font-medium text-slate-800">{booking.travelers}</dd>
                </div>
              </dl>
            </section>
          </div>

          <section className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Payment</h3>
                <p className="mt-1 text-xs text-slate-500">Transaction {booking.payment.transactionId}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {booking.payment.status}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-slate-500">Total</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {formatPrice(booking.payment.totalAmount, booking.payment.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Paid</dt>
                <dd className="mt-1 font-semibold text-emerald-700">
                  {formatPrice(booking.payment.paidAmount, booking.payment.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Balance</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {formatPrice(booking.payment.totalAmount - booking.payment.paidAmount, booking.payment.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Payment method</dt>
                <dd className="mt-1 font-medium text-slate-800">{booking.payment.method}</dd>
              </div>
            </dl>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Package itinerary</h3>
                <p className="mt-1 text-xs text-slate-500">Day-by-day plan and included meals</p>
              </div>
              <span className="text-xs text-slate-500">{booking.package.itinerary.length} days</span>
            </div>
            <ol className="space-y-3">
              {booking.package.itinerary.map((day) => (
                <li className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[48px_minmax(0,1fr)_auto]" key={day.dayNumber}>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-teal-50 text-xs font-bold text-teal-700">
                    {String(day.dayNumber).padStart(2, '0')}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800">{day.title}</h4>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{day.description}</p>
                  </div>
                  <div className="flex flex-wrap content-start gap-1">
                    {day.meals.map((meal) => (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-medium text-amber-700" key={meal}>
                        {meal}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button className="btn-secondary" onClick={onClose}>Close details</button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function ManageBookings({ audience = 'admin' }: { audience?: 'admin' | 'travelAdmin' }) {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings)
  const [travelAgentAssignments] = useState(() => (
    audience === 'travelAdmin' ? readTravelAgentAssignments() : []
  ))
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All statuses' | BookingStatus>('All statuses')
  const [showMoreFilters, setShowMoreFilters] = useState(false)
  const [travelDateFilter, setTravelDateFilter] = useState('')
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const userEmail = (user as unknown as { email?: string } | null)?.email
  const signedInEmail = typeof userEmail === 'string' ? userEmail.trim().toLowerCase() : undefined
  const signedInAgent = audience === 'travelAdmin'
    ? travelAgentAssignments.find((agent) => agent.email.trim().toLowerCase() === signedInEmail)
    : null
  const assignedPackageIds = signedInAgent?.packageIds
  const audienceBookings = useMemo(
    () => audience === 'admin'
      ? bookings
      : bookings.filter((booking) => assignedPackageIds?.includes(getAssignedPackageId(booking.package.id))),
    [audience, bookings, assignedPackageIds],
  )

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase()

    return audienceBookings.filter((booking) => {
      const matchesSearch = !query
        || [
          booking.id,
          booking.customer.fullName,
          booking.customer.email,
          booking.package.name,
          booking.package.destination,
        ].some((value) => value.toLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All statuses' || booking.status === statusFilter
      const matchesDate = !travelDateFilter || booking.travelDate === travelDateFilter
      return matchesSearch && matchesStatus && matchesDate
    })
  }, [audienceBookings, search, statusFilter, travelDateFilter])

  const selectedBooking = audienceBookings.find((booking) => booking.id === selectedBookingId) ?? null
  const totalRevenue = audienceBookings.reduce((total, booking) => total + booking.payment.paidAmount, 0)
  const confirmedCount = audienceBookings.filter((booking) => booking.status === 'Confirmed').length
  const pendingCount = audienceBookings.filter((booking) => booking.status === 'Pending').length
  const emptyBookingsMessage = audience !== 'travelAdmin'
    ? 'No bookings match the selected search and filters.'
    : signedInAgent
      ? signedInAgent.packageIds.length
        ? 'No bookings match the selected search and filters.'
        : 'No packages have been assigned to your travel agent account.'
      : 'No travel-agent profile matches this login.'
  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((current) => current.map((booking) => (
      booking.id === bookingId ? { ...booking, status } : booking
    )))
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All statuses')
    setTravelDateFilter('')
  }

  const handleStatusFilter = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.currentTarget.value as 'All statuses' | BookingStatus)
  }

  return (
    <div className="space-y-5">
      <PageHeading
        title={audience === 'admin' ? 'Booking management' : 'My Bookings'}
        description={audience === 'admin'
          ? 'Monitor reservations and update trip status.'
          : 'Review bookings for packages assigned to your travel agent account.'}
      />
      {/* <DashboardHeader
        title="Booking management"
        
      /> */}

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Booking summary">
        {[
          { label: 'Total bookings', value: audienceBookings.length },
          { label: 'Confirmed bookings', value: confirmedCount },
          { label: 'Pending bookings', value: pendingCount },
        ].map((stat) => (
          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" key={stat.label}>
            <p className="text-xs text-slate-500">{stat.label}</p>
            <strong className="mt-2 block text-2xl font-bold text-slate-900">{stat.value}</strong>
          </article>
        ))}
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-3">
          <p className="text-xs text-slate-500">Payments received (demo data)</p>
          <strong className="mt-2 block text-2xl font-bold text-slate-900">{formatPrice(totalRevenue)}</strong>
        </article>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" aria-label="Booking list">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search bookings</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} aria-hidden="true" />
            <input
              className="input pl-10"
              type="search"
              placeholder="Search bookings..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label>
            <span className="sr-only">Filter by booking status</span>
            <select className="input min-w-36" value={statusFilter} onChange={handleStatusFilter}>
              {bookingStatuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>

          <button
            className={`inline-flex items-center justify-center gap-2 self-start rounded-lg border px-3 py-2.5 text-sm font-medium transition sm:ml-auto ${
              showMoreFilters
                ? 'border-teal-200 bg-teal-50 text-teal-700'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
            aria-expanded={showMoreFilters}
            onClick={() => setShowMoreFilters((shown) => !shown)}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            More filters
          </button>
        </div>

        {showMoreFilters && (
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-end">
            <label className="grid gap-1.5 text-xs font-medium text-slate-600">
              Travel date
              <input
                className="input"
                type="date"
                value={travelDateFilter}
                onChange={(event) => setTravelDateFilter(event.target.value)}
              />
            </label>
            <button
              className="self-start px-2 py-2.5 text-sm font-semibold text-teal-700 hover:text-teal-800 sm:ml-auto"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left text-sm">
            <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Booking ID</th>
                <th scope="col" className="px-4 py-3">Customer</th>
                <th scope="col" className="px-4 py-3">Package</th>
                <th scope="col" className="px-4 py-3">Travel date</th>
                <th scope="col" className="px-4 py-3">Amount</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr className="border-t border-slate-200 text-xs text-slate-600" key={booking.id}>
                  <td className="px-4 py-3.5 font-bold text-slate-800">{booking.id}</td>
                  <td className="px-4 py-3.5">{booking.customer.fullName}</td>
                  <td className="px-4 py-3.5">{booking.package.name}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap">{formatDate(booking.travelDate)}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-800">
                    {formatPrice(booking.payment.totalAmount, booking.payment.currency)}
                  </td>
                  <td className="px-4 py-3.5">
                    <label>
                      <span className="sr-only">Status for booking {booking.id}</span>
                      <select
                        className={`cursor-pointer appearance-none rounded-full border-0 px-3 py-1.5 pr-3 text-[10px] font-semibold outline-none focus:ring-2 focus:ring-teal-300 ${getStatusTone(booking.status)}`}
                        value={booking.status}
                        onChange={(event) => updateBookingStatus(booking.id, event.target.value as BookingStatus)}
                      >
                        {bookingStatuses.slice(1).map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </label>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                      aria-label={`View booking ${booking.id} details`}
                      onClick={() => setSelectedBookingId(booking.id)}
                    >
                      <Eye size={16} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td className="px-4 py-12 text-center text-sm text-slate-500" colSpan={7}>
                    {emptyBookingsMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Showing {filteredBookings.length} of {audienceBookings.length} bookings
        </div>
      </section>

      {selectedBooking && (
        <BookingDetails booking={selectedBooking} onClose={() => setSelectedBookingId(null)} />
      )}
    </div>
  )
}
