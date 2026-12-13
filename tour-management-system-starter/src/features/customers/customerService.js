import { getTravelAdminBookings } from '../bookings/bookingService.js'

export function getTravelAdminCustomers(bookings = getTravelAdminBookings()) {
  const customersByEmail = new Map()

  bookings.forEach((booking) => {
    const email = String(booking.customerEmail || '').trim().toLowerCase()
    if (!email) return

    const existing = customersByEmail.get(email)
    if (existing) {
      existing.bookings += 1
      if (booking.status !== 'Cancelled') existing.status = 'Active'
      return
    }

    customersByEmail.set(email, {
      name: booking.customerName,
      email: booking.customerEmail,
      phone: booking.customerPhone,
      registeredAt: booking.createdAt,
      bookings: 1,
      status: booking.status === 'Cancelled' ? 'Inactive' : 'Active',
    })
  })

  return Array.from(customersByEmail.values()).map((customer, index) => ({
    ...customer,
    id: `CU-${1001 + index}`,
  }))
}