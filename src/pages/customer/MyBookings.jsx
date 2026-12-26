
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Users,
  IndianRupee,
  MapPin,
  Ticket
} from "lucide-react";

const initialBookings = [
  {
    id: 1,
    bookingId: "BK-2048",
    destination: "Santorini Sunset Escape",
    location: "Santorini, Greece",
    date: "18 September 2025",
    travelers: 2,
    amount: 217800,
    paymentStatus: "Paid",
    status: "Completed",
    image: "🌅"
  },
  {
    id: 2,
    bookingId: "BK-2049",
    destination: "Manali Mountain Adventure",
    location: "Manali, India",
    date: "12 January 2027",
    travelers: 3,
    amount: 45000,
    paymentStatus: "Paid",
    status: "Confirmed",
    image: "🏔️"
  },
  {
    id: 3,
    bookingId: "BK-2050",
    destination: "Goa Beach Vacation",
    location: "Goa, India",
    date: "10 October 2025",
    travelers: 2,
    amount: 32000,
    paymentStatus: "Paid",
    status: "Cancelled",
    image: "🏖️"
  }
];

const tabs = ["All Bookings", "Upcoming", "Cancelled"];

export default function MyBookings() {
  const [bookings, setBookings] = useState(initialBookings);
  const [activeTab, setActiveTab] = useState("All Bookings");

  const filteredBookings = bookings.filter((booking) => {
    if (activeTab === "All Bookings") return true;
    if (activeTab === "Upcoming") {
      return booking.status === "Confirmed";
    }
    if (activeTab === "Cancelled") {
      return booking.status === "Cancelled";
    }
    return true;
  });

  const handleCancel = (id) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === id
          ? { ...booking, status: "Cancelled" }
          : booking
      )
    );
  };

  return (
    <div className="space-y-8">

      {/* Hero Section */}
      <section className="rounded-2xl bg-gradient-to-r from-teal-50 to-cyan-50 px-6 py-10 md:px-10">
        <p className="text-xs font-bold tracking-widest text-teal-700">
          YOUR TRAVEL DASHBOARD
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
          My Bookings
        </h1>

        <p className="mt-3 text-sm text-slate-600">
          All your journeys, including cancellation history,
          in one place.
        </p>
      </section>

      {/* Booking Tabs */}
      <section>
        <h2 className="mb-5 text-xl font-bold text-slate-900">
          Your Reservations
        </h2>

        <div className="mb-6 flex flex-wrap gap-6 border-b border-slate-200">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-2 py-3 text-sm font-semibold ${
                activeTab === tab
                  ? "border-teal-600 text-teal-700"
                  : "border-transparent text-slate-500 hover:text-teal-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Booking Cards */}
        <div className="space-y-5">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="grid md:grid-cols-[220px_1fr]">

                  {/* Image Placeholder */}
                  <div className="flex min-h-48 items-center justify-center bg-gradient-to-br from-teal-100 to-cyan-100 text-7xl">
                    {booking.image}
                  </div>

                  <div className="p-5 md:p-6">

                    <div className="flex flex-wrap justify-between gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        booking.status === "Cancelled"
                          ? "bg-red-50 text-red-600"
                          : booking.status === "Completed"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}>
                        {booking.status}
                      </span>

                      <span className="text-sm text-slate-500">
                        Booking ID: {booking.bookingId}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-slate-900">
                      {booking.destination}
                    </h3>

                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                      <MapPin size={16} />
                      {booking.location}
                    </p>

                    <div className="mt-5 grid gap-4 sm:grid-cols-3">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <CalendarDays size={18} />
                        {booking.date}
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Users size={18} />
                        {booking.travelers} Travelers
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <IndianRupee size={18} />
                        ₹{booking.amount.toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className="text-sm font-medium text-emerald-700">
                        Payment: {booking.paymentStatus}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/customer/bookings/${booking.id}`}
                          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                        >
                          View Details
                        </Link>

                        {booking.status !== "Cancelled" &&
                          booking.status !== "Completed" && (
                            <button
                              onClick={() => handleCancel(booking.id)}
                              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                            >
                              Cancel Booking
                            </button>
                          )}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <Ticket className="mx-auto text-slate-400" size={40} />
              <h3 className="mt-3 text-lg font-semibold text-slate-800">
                No bookings found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                There are no bookings in this category.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Support Section */}
      <section className="flex flex-col items-center justify-between gap-5 rounded-2xl bg-teal-50 p-7 md:flex-row">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Need help with a booking?
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Our support team is here to help you.
          </p>
        </div>

        <Link
          to="/customer/enquiries"
          className="rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Contact Support
        </Link>
      </section>

    </div>
  );
}
