// Add bookings API functions here. Keep HTTP requests out of page components.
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
