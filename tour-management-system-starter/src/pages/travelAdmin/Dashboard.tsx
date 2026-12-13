// import PageHeading from '../../components/common/PageHeading'
// import StatCard from '../../components/common/StatCard'
// import { CalendarCheck, MapPin, Clock } from 'lucide-react'

// export default function Page() {
//   const stats = ['My packages', 'Total customers', 'Booking requests']
//   const icons = [CalendarCheck, MapPin, Clock]
//   return <div><PageHeading title="Travel Agent Dashboard" description="Overview of your packages and customers." /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{stats.map((label, index) => <StatCard key={label} label={label} value="0" helper="Connect backend API to load data" icon={icons[index % icons.length]} />)}</div><div className="panel mt-6 p-6"><h2 className="font-semibold text-slate-900">Welcome to Travel Agent Dashboard</h2><p className="mt-2 text-sm text-slate-500">This section is ready for its module-specific UI and API integration.</p></div></div>
// }

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  CalendarDays,
  MapPin,
  Package,
  Users,
} from 'lucide-react'
import PageHeading from '../../components/common/PageHeading'
import StatCard from '../../components/common/StatCard'
import { useAuth } from '../../context/AuthContext'
import { getTravelAdminBookings } from '../../features/bookings/bookingService'
import { getTravelAdminCustomers } from '../../features/customers/customerService'
import { getTravelAdminPackages } from '../../features/packages/packageService'

type TravelPackage = {
  id: number
  name: string
}

type TravelBooking = {
  id: string
  customerName: string
  packageName: string
  travelDate: string
  amount: number
}

function formatDate(value: string) {
  if (!value) return 'Date not set'
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString('en-IN')}`
}

function getLocalDateString() {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 10)
}

export default function Dashboard() {
  const { user } = useAuth()
  const [packages, setPackages] = useState<TravelPackage[]>([])
  const [bookings, setBookings] = useState<TravelBooking[]>([])
  const [customerCount, setCustomerCount] = useState(0)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const loadDashboardData = () => {
      try {
        const assignedPackages = getTravelAdminPackages()
        const assignedBookings = getTravelAdminBookings()
        const assignedCustomers = getTravelAdminCustomers(assignedBookings)
        setPackages(assignedPackages)
        setBookings(assignedBookings)
        setCustomerCount(assignedCustomers.length)
        setLoadError('')
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Unable to load travel dashboard data.',
        )
      }
    }

    loadDashboardData()
    window.addEventListener('storage', loadDashboardData)
    window.addEventListener('travel-admin-data-changed', loadDashboardData)
    return () => {
      window.removeEventListener('storage', loadDashboardData)
      window.removeEventListener('travel-admin-data-changed', loadDashboardData)
    }
  }, [])

  const confirmedValue = bookings.reduce(
    (total, booking) => total + Number(booking.amount || 0),
    0,
  )
  const upcomingDepartures = bookings
    .filter((booking) => booking.travelDate >= getLocalDateString())
    .sort((left, right) => left.travelDate.localeCompare(right.travelDate))
    .slice(0, 4)
  const recentBookings = [...bookings]
    .sort((left, right) => right.id.localeCompare(left.id))
    .slice(0, 5)
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div>
      <PageHeading
        title={`${greeting}, ${(user as { name?: string } | null)?.name || 'Travel Agent'}`}
        description="A snapshot of the packages and confirmed bookings assigned to your account."
        action={null}
      />

      {loadError && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {loadError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned packages"
          value={packages.length}
          helper="Managed by your admin"
          icon={Package}
        />
        <StatCard
          label="Confirmed bookings"
          value={bookings.length}
          helper="Assigned to your account"
          icon={CalendarCheck}
        />
        <StatCard
          label="Assigned customers"
          value={customerCount}
          helper="Customers from your confirmed bookings"
          icon={Users}
        />
        <StatCard
          label="Confirmed value"
          value={formatCurrency(confirmedValue)}
          helper="Total value of assigned bookings"
          icon={MapPin}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="min-h-64 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-semibold text-slate-900">Upcoming departures</h2>
              <p className="mt-1 text-xs text-slate-500">
                Upcoming trips from your confirmed bookings
              </p>
            </div>
            <Link
              to="/travel-admin/bookings"
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              View bookings
            </Link>
          </div>
          {upcomingDepartures.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {upcomingDepartures.map((booking) => (
                <li key={booking.id} className="flex items-center gap-3 py-3">
                  <span className="rounded-lg bg-blue-50 p-2 text-blue-700">
                    <CalendarDays size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {booking.packageName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {booking.customerName} · {formatDate(booking.travelDate)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-40 flex-col items-center justify-center text-center">
              <CalendarCheck size={26} className="text-teal-600" />
              <p className="mt-3 text-sm font-medium text-slate-800">
                No upcoming departures
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Upcoming assigned bookings will appear here.
              </p>
            </div>
          )}
        </section>

        <section className="min-h-64 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-semibold text-slate-900">Assigned packages</h2>
              <p className="mt-1 text-xs text-slate-500">
                Packages selected for your account by an administrator
              </p>
            </div>
            <Link
              to="/travel-admin/packages"
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              View packages
            </Link>
          </div>
          {packages.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {packages.slice(0, 4).map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <span className="rounded-lg bg-teal-50 p-2 text-teal-700">
                    <Package size={17} />
                  </span>
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {item.name}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              No packages have been assigned to your account yet.
            </p>
          )}
        </section>
      </div>

      <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">Recent confirmed bookings</h2>
            <p className="mt-1 text-xs text-slate-500">
              Confirmed reservations assigned by your administrator
            </p>
          </div>
          <Link
            to="/travel-admin/bookings"
            className="shrink-0 text-xs font-semibold text-teal-700 hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="border-y border-slate-100 bg-slate-50">
              <tr>
                {['Booking ID', 'Customer', 'Package', 'Travel date', 'Amount'].map(
                  (column) => (
                    <th
                      key={column}
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:px-5"
                    >
                      {column}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700 sm:px-5">
                    {booking.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700 sm:px-5">
                    {booking.customerName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700 sm:px-5">
                    {booking.packageName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700 sm:px-5">
                    {formatDate(booking.travelDate)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700 sm:px-5">
                    {formatCurrency(Number(booking.amount || 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentBookings.length === 0 && (
            <p className="px-5 py-4 text-sm text-slate-500">
              No confirmed bookings have been assigned to your account yet.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
