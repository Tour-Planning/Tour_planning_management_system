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
