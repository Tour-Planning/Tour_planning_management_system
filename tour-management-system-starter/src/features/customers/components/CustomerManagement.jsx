import { useMemo, useState } from 'react'
import { Eye, Search, SlidersHorizontal, X } from 'lucide-react'
import PageHeading from '../../../components/common/PageHeading'

const demoTravelAgentId = 'TA-101'

const travelAgents = [
  { id: 'TA-101', name: 'Maya Patel' },
  { id: 'TA-102', name: 'Arjun Rao' },
  { id: 'TA-103', name: 'Sara Thomas' },
]

const customers = [
  {
    id: 'CUS-2048',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 98765 43210',
    location: 'Mumbai, Maharashtra',
    memberSince: '2025-01-18',
    bookings: [
      {
        id: 'BK-2048',
        packageId: 'FKG-102',
        packageName: 'Soulful Bali Retreat',
        destination: 'Bali, Indonesia',
        category: 'Wellness',
        duration: '7 Days / 6 Nights',
        amount: 74900,
        bookingDate: '2026-03-12',
        travelDate: '2027-06-18',
        status: 'Confirmed',
        travelAgentId: 'TA-101',
      },
      {
        id: 'BK-2031',
        packageId: 'FKG-103',
        packageName: 'Timeless Japan',
        destination: 'Kyoto, Japan',
        category: 'Culture',
        duration: '9 Days / 8 Nights',
        amount: 159900,
        bookingDate: '2025-11-04',
        travelDate: '2026-04-10',
        status: 'Completed',
        travelAgentId: 'TA-102',
      },
    ],
  },
  {
    id: 'CUS-2047',
    name: 'Maya Chen',
    email: 'maya.chen@example.com',
    phone: '+91 98220 11223',
    location: 'Pune, Maharashtra',
    memberSince: '2025-02-06',
    bookings: [
      {
        id: 'BK-2047',
        packageId: 'FKG-KERALA-2027',
        packageName: 'Kerala Backwater Discovery',
        destination: 'Alleppey, India',
        category: 'Wellness',
        duration: '5 Days / 4 Nights',
        amount: 55900,
        bookingDate: '2026-04-04',
        travelDate: '2027-07-14',
        status: 'Pending',
        travelAgentId: 'TA-101',
      },
    ],
  },
  {
    id: 'CUS-2046',
    name: 'Noah Williams',
    email: 'noah.williams@example.com',
    phone: '+91 98111 22003',
    location: 'New Delhi, India',
    memberSince: '2025-02-24',
    bookings: [
      {
        id: 'BK-2046',
        packageId: 'FKG-104',
        packageName: 'Maldives Blue Horizon',
        destination: 'Maldives',
        category: 'Beach',
        duration: '5 Days / 4 Nights',
        amount: 124900,
        bookingDate: '2026-03-28',
        travelDate: '2027-08-03',
        status: 'Confirmed',
        travelAgentId: 'TA-102',
      },
    ],
  },
  {
    id: 'CUS-2045',
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+91 98470 45678',
    location: 'Kochi, Kerala',
    memberSince: '2025-03-11',
    bookings: [
      {
        id: 'BK-2045',
        packageId: 'FKG-103',
        packageName: 'Timeless Japan',
        destination: 'Kyoto, Japan',
        category: 'Culture',
        duration: '9 Days / 8 Nights',
        amount: 159900,
        bookingDate: '2026-02-16',
        travelDate: '2027-05-21',
        status: 'Confirmed',
        travelAgentId: 'TA-103',
      },
    ],
  },
  {
    id: 'CUS-2044',
    name: 'Sara Khan',
    email: 'sara.khan@example.com',
    phone: '+91 98990 33221',
    location: 'Jaipur, Rajasthan',
    memberSince: '2025-04-02',
    bookings: [
      {
        id: 'BK-2044',
        packageId: 'FKG-101',
        packageName: 'Santorini Sunset Escape',
        destination: 'Santorini, Greece',
        category: 'Romantic',
        duration: '6 Days / 5 Nights',
        amount: 108900,
        bookingDate: '2026-04-18',
        travelDate: '2027-09-06',
        status: 'Confirmed',
        travelAgentId: 'TA-101',
      },
    ],
  },
  {
    id: 'CUS-2043',
    name: 'Rohan Das',
    email: 'rohan.das@example.com',
    phone: '+91 98300 77654',
    location: 'Kolkata, West Bengal',
    memberSince: '2025-05-09',
    bookings: [
      {
        id: 'BK-2043',
        packageId: 'FKG-KERALA-2027',
        packageName: 'Kerala Backwater Discovery',
        destination: 'Alleppey, India',
        category: 'Wellness',
        duration: '5 Days / 4 Nights',
        amount: 55900,
        bookingDate: '2026-01-30',
        travelDate: '2026-04-11',
        status: 'Completed',
        travelAgentId: 'TA-103',
      },
    ],
  },
]

function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

function getPrimaryBooking(bookings) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const upcomingBookings = bookings.filter((booking) => (
    booking.status !== 'Completed'
    && booking.status !== 'Cancelled'
    && new Date(`${booking.travelDate}T00:00:00`) >= today
  ))
  const candidates = upcomingBookings.length > 0 ? upcomingBookings : bookings

  return [...candidates].sort((a, b) => a.travelDate.localeCompare(b.travelDate))[0]
}

export default function CustomerManagement({ audience = 'admin' }) {
  const isAdmin = audience === 'admin'
  const [search, setSearch] = useState('')
  const [bookingStatus, setBookingStatus] = useState('All statuses')
  const [travelAgentFilter, setTravelAgentFilter] = useState('All travel agents')
  const [packageFilter, setPackageFilter] = useState('All packages')
  const [showMoreFilters, setShowMoreFilters] = useState(false)
  const [selectedCustomerId, setSelectedCustomerId] = useState(null)

  const scopedCustomers = useMemo(() => customers.map((customer) => ({
    ...customer,
    visibleBookings: isAdmin
      ? customer.bookings
      : customer.bookings.filter((booking) => booking.travelAgentId === demoTravelAgentId),
  })).filter((customer) => isAdmin || customer.visibleBookings.length > 0), [isAdmin])

  const packageOptions = useMemo(() => {
    const packages = scopedCustomers.flatMap((customer) => customer.visibleBookings)
      .map((booking) => ({ id: booking.packageId, name: booking.packageName }))
    return [...new Map(packages.map((item) => [item.id, item])).values()]
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [scopedCustomers])

  const visibleCustomers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return scopedCustomers.filter((customer) => {
      const bookingMatches = customer.visibleBookings.filter((booking) => {
        const matchesAgent = !isAdmin
          || travelAgentFilter === 'All travel agents'
          || booking.travelAgentId === travelAgentFilter
        const matchesPackage = packageFilter === 'All packages' || booking.packageId === packageFilter
        const matchesStatus = bookingStatus === 'All statuses' || booking.status === bookingStatus
        return matchesAgent && matchesPackage && matchesStatus
      })

      const matchesSearch = !query
        || [customer.id, customer.name, customer.email, customer.phone]
          .some((value) => value.toLowerCase().includes(query))
        || bookingMatches.some((booking) => (
          booking.packageName.toLowerCase().includes(query)
          || booking.destination.toLowerCase().includes(query)
          || travelAgents.find((agent) => agent.id === booking.travelAgentId)?.name.toLowerCase().includes(query)
        ))

      return matchesSearch && bookingMatches.length > 0
    })
  }, [scopedCustomers, search, isAdmin, travelAgentFilter, packageFilter, bookingStatus])

  const selectedCustomer = scopedCustomers.find((customer) => customer.id === selectedCustomerId)
  const selectedCustomerBookings = selectedCustomer?.visibleBookings ?? []
  const clearFilters = () => {
    setSearch('')
    setBookingStatus('All statuses')
    setTravelAgentFilter('All travel agents')
    setPackageFilter('All packages')
  }

  return (
    <div>
      <PageHeading
        title={isAdmin ? 'Customer management' : 'My customers'}
        description={isAdmin
          ? 'View customers and their bookings across all packages.'
          : 'Customers who booked packages assigned to your travel agency.'}
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" aria-label="Customer list">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search customers</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} aria-hidden="true" />
            <input
              className="input pl-10"
              type="search"
              placeholder="Search customers, packages..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label>
            <span className="sr-only">Filter by booking status</span>
            <select
              className="input min-w-36"
              value={bookingStatus}
              onChange={(event) => setBookingStatus(event.target.value)}
            >
              <option>All statuses</option>
              <option>Confirmed</option>
              <option>Pending</option>
              <option>Completed</option>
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
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
            {isAdmin && (
              <label>
                <span className="sr-only">Filter by assigned travel agent</span>
                <select
                  className="input min-w-48"
                  value={travelAgentFilter}
                  onChange={(event) => setTravelAgentFilter(event.target.value)}
                >
                  <option>All travel agents</option>
                  {travelAgents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                </select>
              </label>
            )}
            <label>
              <span className="sr-only">Filter by package</span>
              <select
                className="input min-w-48"
                value={packageFilter}
                onChange={(event) => setPackageFilter(event.target.value)}
              >
                <option>All packages</option>
                {packageOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <button
              className="self-start px-2 py-2 text-sm font-semibold text-teal-700 hover:text-teal-800 sm:ml-auto"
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
                <th scope="col" className="px-4 py-3">Customer</th>
                <th scope="col" className="px-4 py-3">Package booked</th>
                <th scope="col" className="px-4 py-3">Registered date</th>
                <th scope="col" className="px-4 py-3">Bookings</th>
                <th scope="col" className="px-4 py-3">Next travel date</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleCustomers.map((customer) => {
                const matchingBookings = customer.visibleBookings.filter((booking) => {
                  const matchesAgent = !isAdmin
                    || travelAgentFilter === 'All travel agents'
                    || booking.travelAgentId === travelAgentFilter
                  const matchesPackage = packageFilter === 'All packages' || booking.packageId === packageFilter
                  const matchesStatus = bookingStatus === 'All statuses' || booking.status === bookingStatus
                  return matchesAgent && matchesPackage && matchesStatus
                })
                const nextBooking = getPrimaryBooking(matchingBookings)

                return (
                  <tr className="border-t border-slate-200 text-xs text-slate-600" key={customer.id}>
                    <td className="px-4 py-3">
                      <div className="flex min-w-56 items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-50 text-xs font-bold text-teal-700">
                          {getInitials(customer.name)}
                        </span>
                        <span className="grid gap-0.5">
                          <strong className="text-xs font-semibold text-slate-800">{customer.name}</strong>
                          <small className="text-[10px] text-slate-500">{customer.email}</small>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="grid gap-0.5">
                        <strong className="text-xs font-medium text-slate-700">{nextBooking?.packageName ?? '—'}</strong>
                        {matchingBookings.length > 1 && (
                          <small className="text-[10px] text-slate-500">+{matchingBookings.length - 1} more</small>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(customer.memberSince)}</td>
                    <td className="px-4 py-3">{matchingBookings.length}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(nextBooking?.travelDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        nextBooking?.status === 'Confirmed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : nextBooking?.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}>
                        {nextBooking?.status ?? '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 text-slate-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                        aria-label={`View ${customer.name} profile and bookings`}
                        onClick={() => setSelectedCustomerId(customer.id)}
                      >
                        <Eye size={16} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                )
              })}
              {visibleCustomers.length === 0 && (
                <tr>
                  <td className="px-4 py-12 text-center text-sm text-slate-500" colSpan={7}>
                    No customers match the selected search and filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Showing {visibleCustomers.length} of {scopedCustomers.length} customers
        </div>
      </section>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <section
            className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-details-title"
          >
            <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white p-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900" id="customer-details-title">Customer details</h2>
                <p className="mt-1 text-sm text-slate-500">Profile and package booking information</p>
              </div>
              <button
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close customer details"
                onClick={() => setSelectedCustomerId(null)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-6 p-5">
              <section>
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-700">
                    {getInitials(selectedCustomer.name)}
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-900">{selectedCustomer.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{selectedCustomer.id} · Customer since {formatDate(selectedCustomer.memberSince)}</p>
                  </div>
                </div>
                <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">Email</dt>
                    <dd className="mt-1 break-all font-medium text-slate-800">{selectedCustomer.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Phone</dt>
                    <dd className="mt-1 font-medium text-slate-800">{selectedCustomer.phone}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Location</dt>
                    <dd className="mt-1 font-medium text-slate-800">{selectedCustomer.location}</dd>
                  </div>
                </dl>
              </section>

              <section>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-slate-900">Booked packages</h3>
                  <span className="text-xs text-slate-500">{selectedCustomerBookings.length} booking{selectedCustomerBookings.length === 1 ? '' : 's'}</span>
                </div>
                <div className="space-y-3">
                  {selectedCustomerBookings.map((booking) => {
                    const agent = travelAgents.find((item) => item.id === booking.travelAgentId)

                    return (
                      <article className="rounded-xl border border-slate-200 p-4" key={booking.id}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              {booking.id} · {booking.packageId}
                            </p>
                            <h4 className="mt-1 font-semibold text-slate-900">{booking.packageName}</h4>
                            <p className="mt-1 text-xs text-slate-500">
                              {booking.destination} · {booking.category} · {booking.duration}
                            </p>
                          </div>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            booking.status === 'Confirmed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : booking.status === 'Pending'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs sm:grid-cols-4">
                          <div>
                            <dt className="text-slate-500">Amount</dt>
                            <dd className="mt-1 font-semibold text-slate-800">{formatPrice(booking.amount)}</dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">Booked on</dt>
                            <dd className="mt-1 font-medium text-slate-800">{formatDate(booking.bookingDate)}</dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">Travel date</dt>
                            <dd className="mt-1 font-medium text-slate-800">{formatDate(booking.travelDate)}</dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">Travel agent</dt>
                            <dd className="mt-1 font-medium text-slate-800">{agent?.name ?? '—'}</dd>
                          </div>
                        </dl>
                      </article>
                    )
                  })}
                </div>
              </section>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
