import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Eye,
  Package,
  RefreshCw,
  TrendingUp,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import api from '../../services/api'
import API_ENDPOINTS from '../../services/apiEndpoints'

type ChartRange = 'last-six-months' | 'this-year'
type BookingStatus = 'Confirmed' | 'Pending' | 'Cancelled'
type EnquiryStatus = 'New' | 'In Progress' | 'Resolved'

interface DashboardBooking {
  id: string
  status: BookingStatus
  bookedAt: Date
  travelDate?: string
  amount?: number | string
  customer: string
  packageName: string
}

interface DashboardStat {
  label: string
  value: string
  change: string
  context: string
  tone: 'teal' | 'blue' | 'purple' | 'amber'
  icon: LucideIcon
  route: string
}

interface Destination {
  name: string
  country: string
  bookings: number
  symbol: string
  tone: 'coral' | 'ocean' | 'rose' | 'sunset'
}

interface Enquiry {
  subject: string
  customer: string
  date: string
  status: EnquiryStatus
}

interface ChartMonth {
  label: string
  year: number
  month: number
  confirmed: number
  pending: number
  cancelled: number
}

const statCards: Omit<DashboardStat, 'value'>[] = [
  {
    label: 'Total revenue',
    change: '+12.5%',
    context: '₹60.8L last month',
    tone: 'teal',
    icon: TrendingUp,
    route: '/admin/bookings',
  },
  {
    label: 'Total bookings',
    change: '+8.2%',
    context: 'Live booking data',
    tone: 'blue',
    icon: CalendarDays,
    route: '/admin/bookings',
  },
  {
    label: 'Total customers',
    change: '+18.4%',
    context: '126 joined this month',
    tone: 'purple',
    icon: UsersRound,
    route: '/admin/customers',
  },
  {
    label: 'Active packages',
    change: '+4 new',
    context: 'Across 18 destinations',
    tone: 'amber',
    icon: Package,
    route: '/admin/packages',
  },
]

const destinations: Destination[] = [
  { name: 'Santorini', country: 'Greece', bookings: 186, symbol: 'SA', tone: 'coral' },
  { name: 'Bali', country: 'Indonesia', bookings: 164, symbol: 'BA', tone: 'ocean' },
  { name: 'Kyoto', country: 'Japan', bookings: 142, symbol: 'KY', tone: 'rose' },
  { name: 'Maldives', country: 'Maldives', bookings: 118, symbol: 'MA', tone: 'sunset' },
]

const enquiries: Enquiry[] = [
  { subject: 'Group package for Bali', customer: 'Priya Nair', date: 'May 22', status: 'New' },
  { subject: 'Japan visa assistance', customer: 'Rohan Das', date: 'May 21', status: 'In Progress' },
  { subject: 'Maldives meal upgrade', customer: 'Sara Khan', date: 'May 19', status: 'Resolved' },
]

const chartBounds = { left: 36, right: 744, top: 16, bottom: 166 }
const bookingRefreshInterval = 30_000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getOptionalText(value: unknown): string | undefined {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (isRecord(value) && typeof value.name === 'string') return value.name
  return undefined
}

function normalizeBookingStatus(value: string): BookingStatus {
  const status = value.trim().toLowerCase().replace(/[\s-]+/g, '_')
  if (status.includes('confirm') || status.includes('booked') || status.includes('complete') || status === 'paid') {
    return 'Confirmed'
  }
  if (status.includes('pend') || status.includes('await') || status.includes('process') || status.includes('request')) {
    return 'Pending'
  }
  if (status.includes('cancel') || status.includes('reject') || status.includes('fail')) {
    return 'Cancelled'
  }
  throw new Error(`Unsupported booking status "${value}" returned by the bookings API.`)
}

function parseBookingsResponse(payload: unknown): DashboardBooking[] {
  let bookingItems: unknown

  if (Array.isArray(payload)) {
    bookingItems = payload
  } else if (isRecord(payload)) {
    const candidates = [payload.data, payload.content, payload.bookings]
    bookingItems = candidates.find(Array.isArray)
  }

  if (!Array.isArray(bookingItems)) {
    throw new Error('The bookings API must return an array or an object containing a data, content, or bookings array.')
  }

  return bookingItems.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`Booking record ${index + 1} is not a valid object.`)
    }

    const id = item.id ?? item.bookingId
    const status = item.status
    const bookedAt = item.bookingDate ?? item.createdAt
    const customer = getOptionalText(item.customerName ?? item.customer)
    const packageName = getOptionalText(item.packageName ?? item.package)

    if ((typeof id !== 'string' && typeof id !== 'number') || typeof status !== 'string') {
      throw new Error(`Booking record ${index + 1} must include an id (or bookingId) and a status.`)
    }
    if (typeof bookedAt !== 'string' || Number.isNaN(Date.parse(bookedAt))) {
      throw new Error(`Booking ${id} must include a valid bookingDate or createdAt value for live analytics.`)
    }
    if (item.travelDate !== undefined && (typeof item.travelDate !== 'string' || Number.isNaN(Date.parse(item.travelDate)))) {
      throw new Error(`Booking ${id} has an invalid travelDate value.`)
    }

    return {
      id: String(id),
      status: normalizeBookingStatus(status),
      bookedAt: new Date(bookedAt),
      travelDate: typeof item.travelDate === 'string' ? item.travelDate : undefined,
      amount: typeof item.amount === 'string' || typeof item.amount === 'number' ? item.amount : undefined,
      customer: customer ?? '—',
      packageName: packageName ?? '—',
    }
  })
}

function getMonths(range: ChartRange, now = new Date()): ChartMonth[] {
  const monthCount = range === 'this-year' ? 12 : 6
  const startMonth = range === 'this-year' ? 0 : now.getMonth() - monthCount + 1

  return Array.from({ length: monthCount }, (_, index) => {
    const date = new Date(now.getFullYear(), startMonth + index, 1)

    return {
      label: new Intl.DateTimeFormat('en', { month: 'short' }).format(date),
      year: date.getFullYear(),
      month: date.getMonth(),
      confirmed: 0,
      pending: 0,
      cancelled: 0,
    }
  })
}

function buildChartData(bookings: DashboardBooking[], range: ChartRange, now = new Date()): ChartMonth[] {
  const months = getMonths(range, now)

  for (const booking of bookings) {
    const monthIndex = months.findIndex(
      (month) => month.year === booking.bookedAt.getFullYear() && month.month === booking.bookedAt.getMonth(),
    )
    if (monthIndex < 0) continue

    const statusKey = ({
      Confirmed: 'confirmed',
      Pending: 'pending',
      Cancelled: 'cancelled',
    } as const)[booking.status]
    months[monthIndex][statusKey] += 1
  }

  return months
}

function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function formatAmount(value: number | string | undefined): string {
  if (value === undefined || value === '') return '—'
  const amount = typeof value === 'number' ? value : Number(value)

  return Number.isFinite(amount)
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
    : String(value)
}

function makePoints(values: number[], maxValue: number) {
  const width = chartBounds.right - chartBounds.left
  const height = chartBounds.bottom - chartBounds.top
  const denominator = Math.max(values.length - 1, 1)

  return values.map((value, index) => ({
    x: chartBounds.left + (index / denominator) * width,
    y: chartBounds.bottom - (value / maxValue) * height,
  }))
}

function pointsToString(points: { x: number; y: number }[]) {
  return points.map(({ x, y }) => `${x},${y}`).join(' ')
}

function makeAreaPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return ''

  return `M ${points[0].x} ${chartBounds.bottom} L ${points
    .map(({ x, y }) => `${x} ${y}`)
    .join(' L ')} L ${points[points.length - 1].x} ${chartBounds.bottom} Z`
}

function BookingAnalytics({
  data,
  loading,
  error,
  lastUpdated,
  onRefresh,
}: {
  data: ChartMonth[]
  loading: boolean
  error: string | null
  lastUpdated: Date | null
  onRefresh: () => void
}) {
  const hasChartBookings = data.some(({ confirmed, pending }) => confirmed > 0 || pending > 0)
  const hasAnyBookings = data.some(({ confirmed, pending, cancelled }) => confirmed + pending + cancelled > 0)
  const maxCount = Math.max(100, ...data.flatMap(({ confirmed, pending }) => [confirmed, pending]))
  const maxValue = Math.ceil(maxCount / 100) * 100
  const confirmedPoints = makePoints(data.map(({ confirmed }) => confirmed), maxValue)
  const pendingPoints = makePoints(data.map(({ pending }) => pending), maxValue)
  const ticks = Array.from({ length: 5 }, (_, index) => (maxValue / 4) * index)

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div>
          <p className="text-[11px] text-slate-400">Confirmed bookings</p>
          <p className="mt-1 text-xl font-bold text-slate-800">{data.reduce((sum, month) => sum + month.confirmed, 0)}</p>
        </div>
        <div>
          <p className="text-[11px] text-slate-400">Pending bookings</p>
          <p className="mt-1 text-xl font-bold text-slate-800">{data.reduce((sum, month) => sum + month.pending, 0)}</p>
        </div>
        <span className="rounded-full bg-teal-50 px-3 py-1.5 text-[10px] font-semibold text-teal-700">
          {lastUpdated ? `Live · updated ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Live updates every 30 sec'}
        </span>
      </div>

      <div className="relative mt-4 border-t border-slate-100 pt-3">
        <svg
          className="block h-auto w-full"
          viewBox="0 0 760 205"
          role="img"
          aria-label="Live confirmed and pending bookings by month"
        >
          <defs>
            <linearGradient id="admin-booking-chart-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#109b8e" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#109b8e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((tick) => {
            const y = chartBounds.bottom - (tick / maxValue) * (chartBounds.bottom - chartBounds.top)

            return (
              <g key={tick}>
                <text x="0" y={y + 4} fill="#91a0ad" fontSize="9">{Math.round(tick)}</text>
                <line x1={chartBounds.left} x2={chartBounds.right} y1={y} y2={y} stroke="#edf1f4" />
              </g>
            )
          })}
          {hasChartBookings && (
            <>
              <path d={makeAreaPath(confirmedPoints)} fill="url(#admin-booking-chart-fill)" />
              <polyline
                points={pointsToString(pendingPoints)}
                fill="none"
                stroke="#97aab7"
                strokeDasharray="4 6"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              <polyline
                points={pointsToString(confirmedPoints)}
                fill="none"
                stroke="#109b8e"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
              {confirmedPoints.map(({ x, y }, index) => (
                <circle key={`${data[index].label}-${x}`} cx={x} cy={y} r="5" fill="#fff" stroke="#109b8e" strokeWidth="2" />
              ))}
            </>
          )}
          {data.map(({ label }, index) => {
            const x = chartBounds.left + (index / Math.max(data.length - 1, 1)) * (chartBounds.right - chartBounds.left)

            return <text key={`${label}-${index}`} x={x} y="194" fill="#91a0ad" fontSize="9" textAnchor="middle">{label}</text>
          })}
        </svg>

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/90 px-4 text-center">
            <p className="max-w-lg text-sm text-rose-700">{error}</p>
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              onClick={onRefresh}
            >
              <RefreshCw size={14} aria-hidden="true" />
              Retry
            </button>
          </div>
        )}
        {!error && loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm text-slate-500">
            Loading live booking data…
          </div>
        )}
        {!error && !loading && !hasChartBookings && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm text-slate-500">
            {hasAnyBookings ? 'No confirmed or pending bookings in this time range.' : 'No bookings found for this time range.'}
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [chartRange, setChartRange] = useState<ChartRange>('last-six-months')
  const [bookings, setBookings] = useState<DashboardBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    const loadBookings = async () => {
      try {
        const response = await api.get<unknown>(API_ENDPOINTS.bookings, { signal: controller.signal })
        const liveBookings = parseBookingsResponse(response.data)
        setBookings(liveBookings)
        setLastUpdated(new Date())
        setError(null)
      } catch (requestError: unknown) {
        if (controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? `Live booking data is unavailable: ${requestError.message}`
            : 'Live booking data is unavailable. Check the GET /bookings endpoint.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
          timer = setTimeout(() => void loadBookings(), bookingRefreshInterval)
        }
      }
    }

    setLoading(true)
    void loadBookings()

    return () => {
      if (timer) clearTimeout(timer)
      controller.abort()
    }
  }, [refreshKey])

  const chartData = useMemo(() => buildChartData(bookings, chartRange), [bookings, chartRange])
  const confirmedCount = bookings.filter((booking) => booking.status === 'Confirmed').length
  const pendingCount = bookings.filter((booking) => booking.status === 'Pending').length
  const cancelledCount = bookings.filter((booking) => booking.status === 'Cancelled').length
  const totalCategorizedBookings = confirmedCount + pendingCount + cancelledCount
  const confirmedDegrees = totalCategorizedBookings ? (confirmedCount / totalCategorizedBookings) * 360 : 0
  const pendingDegrees = totalCategorizedBookings
    ? confirmedDegrees + (pendingCount / totalCategorizedBookings) * 360
    : 0
  const recentBookings = [...bookings].sort((a, b) => b.bookedAt.getTime() - a.bookedAt.getTime()).slice(0, 3)
  const stats: DashboardStat[] = statCards.map((stat) => ({
    ...stat,
    value: stat.label === 'Total bookings'
      ? loading || error ? '—' : bookings.length.toLocaleString('en-IN')
      : stat.label === 'Total revenue'
        ? '₹68.4L'
        : stat.label === 'Total customers'
          ? '3,642'
          : '42',
  }))

  return (
    <div className="space-y-6 text-slate-800">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Performance overview">
        {stats.map(({ label, value, change, context, tone, icon: Icon, route }) => {
          const iconTone = {
            teal: 'bg-teal-50 text-teal-600',
            blue: 'bg-blue-50 text-blue-600',
            purple: 'bg-violet-50 text-violet-600',
            amber: 'bg-amber-50 text-amber-600',
          }[tone]

          return (
            <button
              className="grid min-w-0 grid-cols-[52px_minmax(0,1fr)] grid-rows-3 items-center gap-x-3.5 gap-y-1.5 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
              key={label}
              onClick={() => navigate(route)}
              aria-label={`${label}: ${value}. Open related admin page.`}
            >
              <span className={`row-span-3 grid h-[50px] w-[50px] place-items-center rounded-xl ${iconTone}`}>
                <Icon size={22} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="flex items-center justify-between gap-2 text-[13px] text-slate-500">
                {label}
                <ChevronRight size={16} aria-hidden="true" />
              </span>
              <strong className="text-[29px] font-bold leading-tight tracking-tight text-slate-900">{value}</strong>
              <span className="flex flex-wrap gap-x-1.5 text-[11px] leading-5 text-slate-500">
                <b className="text-emerald-600">{change}</b>
                {context}
              </span>
            </button>
          )
        })}
      </section>

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1.85fr)_minmax(320px,0.95fr)]">
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-800">Booking analytics</h2>
              <p className="mt-1 text-xs text-slate-500">Confirmed and pending bookings over time</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <i className="h-2 w-2 rounded-full bg-teal-600" />Confirmed
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <i className="h-2 w-2 rounded-full bg-slate-400" />Pending
              </span>
              <label>
                <span className="sr-only">Booking chart date range</span>
                <select
                  className="min-h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                  value={chartRange}
                  onChange={(event) => setChartRange(event.target.value as ChartRange)}
                >
                  <option value="last-six-months">Last 6 months</option>
                  <option value="this-year">This year</option>
                </select>
              </label>
            </div>
          </div>

          <BookingAnalytics
            data={chartData}
            loading={loading}
            error={error}
            lastUpdated={lastUpdated}
            onRefresh={() => setRefreshKey((key) => key + 1)}
          />
        </section>

        <section className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-800">Booking status</h2>
              <p className="mt-1 text-xs text-slate-500">Live distribution</p>
            </div>
            <button
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
              onClick={() => navigate('/admin/bookings')}
            >
              Details <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div
            className="mx-auto my-6 grid aspect-square w-48 max-w-[70%] place-items-center rounded-full"
            role="img"
            aria-label={`${totalCategorizedBookings} live bookings: ${confirmedCount} confirmed, ${pendingCount} pending, ${cancelledCount} cancelled`}
            style={{
              background: totalCategorizedBookings
                ? `conic-gradient(#109b8e 0deg ${confirmedDegrees}deg, #f6a20a ${confirmedDegrees}deg ${pendingDegrees}deg, #e34f63 ${pendingDegrees}deg 360deg)`
                : 'conic-gradient(#e2e8f0 0deg 360deg)',
            }}
          >
            <div className="flex aspect-square w-[62%] flex-col items-center justify-center rounded-full bg-white">
              <strong className="text-3xl font-bold text-slate-800">{totalCategorizedBookings.toLocaleString('en-IN')}</strong>
              <span className="text-[10px] text-slate-500">Total bookings</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Confirmed', value: confirmedCount, color: 'bg-teal-600' },
              { label: 'Pending', value: pendingCount, color: 'bg-amber-500' },
              { label: 'Cancelled', value: cancelledCount, color: 'bg-rose-500' },
            ].map((item) => (
              <div className="grid justify-items-center gap-1" key={item.label}>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                  <i className={`h-2 w-2 rounded-full ${item.color}`} />
                  {item.label}
                </span>
                <b className="text-xs text-slate-700">{item.value}</b>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-800">Recent bookings</h2>
            <p className="mt-1 text-xs text-slate-500">Latest reservations across all packages</p>
          </div>
          <button
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
            onClick={() => navigate('/admin/bookings')}
          >
            View all bookings <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs text-slate-500">
            <thead>
              <tr className="bg-slate-50 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-3">Booking ID</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Package</th>
                <th className="px-3 py-3">Travel date</th>
                <th className="px-3 py-3">Amount</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((booking) => (
                <tr className="border-t border-slate-100" key={booking.id}>
                  <td className="px-3 py-3.5 font-bold text-slate-800">{booking.id}</td>
                  <td className="px-3 py-3.5">{booking.customer}</td>
                  <td className="px-3 py-3.5">{booking.packageName}</td>
                  <td className="px-3 py-3.5">{booking.travelDate ? formatDate(booking.travelDate) : '—'}</td>
                  <td className="px-3 py-3.5 font-bold text-slate-800">{formatAmount(booking.amount)}</td>
                  <td className="px-3 py-3.5">
                    <span className={`inline-flex min-h-7 items-center rounded-full px-3 text-[10px] font-bold ${
                      booking.status === 'Confirmed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : booking.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                    }`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <button
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-teal-200 hover:text-teal-700"
                      aria-label={`View booking ${booking.id}`}
                      onClick={() => navigate('/admin/bookings')}
                    >
                      <Eye size={16} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
              {recentBookings.length === 0 && (
                <tr>
                  <td className="px-3 py-8 text-center text-sm text-slate-500" colSpan={7}>
                    {loading ? 'Loading live bookings…' : error ? 'Bookings could not be loaded.' : 'No bookings available yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-800">Popular destinations</h2>
              <p className="mt-1 text-xs text-slate-500">Ranked by confirmed bookings this month</p>
            </div>
            <button
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
              onClick={() => navigate('/admin/packages')}
            >
              View packages <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4">
            {destinations.map((destination, index) => {
              const tileTone = {
                coral: 'bg-gradient-to-br from-cyan-500 to-orange-300',
                ocean: 'bg-gradient-to-br from-cyan-700 to-teal-300',
                rose: 'bg-gradient-to-br from-rose-400 to-amber-200',
                sunset: 'bg-gradient-to-br from-amber-500 to-rose-500',
              }[destination.tone]

              return (
                <button
                  className="grid min-h-[62px] w-full grid-cols-[24px_42px_minmax(0,1fr)_auto_18px] items-center gap-3 border-t border-slate-100 px-1 py-2 text-left hover:bg-slate-50"
                  key={destination.name}
                  onClick={() => navigate('/admin/packages')}
                >
                  <span className="text-[10px] text-slate-500">{`0${index + 1}`}</span>
                  <span className={`grid h-[42px] w-[42px] place-items-center rounded-lg text-[10px] font-extrabold tracking-wider text-white ${tileTone}`}>
                    {destination.symbol}
                  </span>
                  <span className="grid gap-0.5">
                    <strong className="text-xs text-slate-800">{destination.name}</strong>
                    <small className="text-[10px] text-slate-500">{destination.country}</small>
                  </span>
                  <span className="grid justify-items-end gap-0.5">
                    <b className="text-[11px] text-slate-800">{destination.bookings}</b>
                    <small className="text-[10px] text-slate-500">bookings</small>
                  </span>
                  <ChevronRight size={16} className="text-slate-400" aria-hidden="true" />
                </button>
              )
            })}
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-800">Pending enquiries</h2>
              <p className="mt-1 text-xs text-slate-500">Customer requests needing attention</p>
            </div>
            <span className="inline-flex min-h-7 items-center rounded-full bg-rose-50 px-3 text-[10px] font-bold text-rose-600">5 new</span>
          </div>
          <div className="mt-4">
            {enquiries.map((enquiry) => (
              <div className="grid min-h-[62px] grid-cols-[36px_minmax(0,1fr)_auto_16px] items-center gap-2.5 border-t border-slate-100 px-0.5 py-2" key={enquiry.subject}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                  {enquiry.customer.split(' ').map((part) => part[0]).join('')}
                </span>
                <span className="grid min-w-0 gap-1">
                  <strong className="truncate text-[11px] text-slate-800">{enquiry.subject}</strong>
                  <small className="text-[9px] text-slate-500">{enquiry.customer} · {enquiry.date}</small>
                </span>
                <span className={`inline-flex min-h-6 items-center rounded-full px-2 text-[9px] font-bold ${
                  enquiry.status === 'New'
                    ? 'bg-rose-50 text-rose-600'
                    : enquiry.status === 'Resolved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                }`}>
                  {enquiry.status}
                </span>
                <ChevronRight size={16} className="text-slate-400" aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
