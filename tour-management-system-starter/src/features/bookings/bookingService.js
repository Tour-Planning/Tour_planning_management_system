const BOOKINGS_KEY = 'tourEaseDemoBookings'

function readBookings() {
  const savedBookings = sessionStorage.getItem(BOOKINGS_KEY)
  if (!savedBookings) return []

  try {
    const bookings = JSON.parse(savedBookings)
    if (!Array.isArray(bookings)) {
      throw new Error('Saved booking data is invalid. Clear this tab’s session data and try again.')
    }
    return bookings
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Saved booking data could not be read. Clear this tab’s session data and try again.')
    }
    throw error
  }
}

function saveBookings(bookings) {
  sessionStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
}

function createBooking(details) {
  const booking = {
    ...details,
    id: `TE-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    status: 'REQUESTED',
    createdAt: new Date().toISOString(),
  }
  saveBookings([booking, ...readBookings()])
  return booking
}

function getBookings() {
  return readBookings()
}

function getBooking(id) {
  return readBookings().find((booking) => booking.id === id) || null
}

function cancelBooking(id) {
  const bookings = readBookings()
  const booking = bookings.find((item) => item.id === id)
  if (!booking) throw new Error('This booking could not be found.')
  if (booking.status === 'CANCELLED') return booking

  const cancelledBooking = { ...booking, status: 'CANCELLED' }
  saveBookings(bookings.map((item) => (item.id === id ? cancelledBooking : item)))
  return cancelledBooking
}

const bookingService = { createBooking, getBookings, getBooking, cancelBooking }

export default bookingService
const TRAVEL_ADMIN_BOOKINGS_KEY = 'travelAdminBookings'

function notifyTravelAdminDataChanged() {
  window.dispatchEvent(new Event('travel-admin-data-changed'))
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function getCurrentTravelAgentEmail() {
  const user = JSON.parse(sessionStorage.getItem('demoUser') || 'null')
  return normalizeEmail(user?.email)
}

export function getAllTravelAdminBookings() {
  const storedBookings = localStorage.getItem(TRAVEL_ADMIN_BOOKINGS_KEY)
  if (storedBookings === null) return []

  const bookings = JSON.parse(storedBookings)
  if (!Array.isArray(bookings)) {
    throw new Error('Saved bookings are not in a valid format.')
  }

  return bookings
}

export function getTravelAdminBookings(agentEmail = getCurrentTravelAgentEmail()) {
  const assignedEmail = normalizeEmail(agentEmail)
  if (!assignedEmail) return []

  return getAllTravelAdminBookings().filter(
    (booking) =>
      normalizeEmail(booking.assignedAgentEmail) === assignedEmail &&
      booking.status === 'Confirmed',
  )
}

export function createTravelAdminBooking(bookingData) {
  const bookings = getAllTravelAdminBookings()
  const newBooking = {
    ...bookingData,
    id: `BK-${Date.now()}`,
    createdAt: new Date().toISOString(),
  }

  localStorage.setItem(
    TRAVEL_ADMIN_BOOKINGS_KEY,
    JSON.stringify([...bookings, newBooking]),
  )
  notifyTravelAdminDataChanged()

  return newBooking
}

export function updateTravelAdminBookingStatus(bookingId, status) {
  const bookings = getAllTravelAdminBookings()
  const bookingExists = bookings.some((booking) => booking.id === bookingId)
  if (!bookingExists) {
    throw new Error('The selected booking could not be found.')
  }

  const updatedBookings = bookings.map((booking) =>
    booking.id === bookingId ? { ...booking, status } : booking,
  )

  localStorage.setItem(
    TRAVEL_ADMIN_BOOKINGS_KEY,
    JSON.stringify(updatedBookings),
  )
  notifyTravelAdminDataChanged()

  return updatedBookings
}

export function updateTravelAdminBookingAssignment(bookingId, agentEmail) {
  const bookings = getAllTravelAdminBookings()
  const bookingExists = bookings.some((booking) => booking.id === bookingId)
  if (!bookingExists) {
    throw new Error('The selected booking could not be found.')
  }

  const assignedAgentEmail = String(agentEmail || '').trim().toLowerCase()
  const updatedBookings = bookings.map((booking) =>
    booking.id === bookingId
      ? { ...booking, assignedAgentEmail }
      : booking,
  )

  localStorage.setItem(
    TRAVEL_ADMIN_BOOKINGS_KEY,
    JSON.stringify(updatedBookings),
  )
  notifyTravelAdminDataChanged()

  return updatedBookings
}
