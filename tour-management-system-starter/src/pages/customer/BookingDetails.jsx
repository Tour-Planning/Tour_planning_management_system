
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  MapPin,
  IndianRupee,
  CreditCard,
  Ticket
} from "lucide-react";

const bookings = [
  {
    id: "1",
    bookingId: "BK-2048",
    destination: "Santorini Sunset Escape",
    location: "Santorini, Greece",
    date: "18 September 2025",
    travelers: 2,
    amount: 217800,
    paymentStatus: "Paid",
    status: "Completed",
    duration: "5 Days / 4 Nights",
    description:
      "Enjoy a beautiful Santorini holiday with scenic sunset views, local sightseeing and a relaxing island experience."
  },
  {
    id: "2",
    bookingId: "BK-2049",
    destination: "Manali Mountain Adventure",
    location: "Manali, India",
    date: "12 January 2027",
    travelers: 3,
    amount: 45000,
    paymentStatus: "Paid",
    status: "Confirmed",
    duration: "6 Days / 5 Nights",
    description:
      "Explore the mountains of Manali, enjoy scenic views and experience an exciting mountain holiday."
  },
  {
    id: "3",
    bookingId: "BK-2050",
    destination: "Goa Beach Vacation",
    location: "Goa, India",
    date: "10 October 2025",
    travelers: 2,
    amount: 32000,
    paymentStatus: "Paid",
    status: "Cancelled",
    duration: "4 Days / 3 Nights",
    description:
      "Enjoy the beaches, local food and relaxing atmosphere of Goa."
  }
];

export default function BookingDetails() {
  const { id } = useParams();

  const booking = bookings.find((item) => item.id === id);

  if (!booking) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <h2 className="text-xl font-bold text-slate-800">
          Booking not found
        </h2>

        <Link
          to="/customer/bookings"
          className="mt-5 inline-block text-teal-700 hover:underline"
        >
          Back to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      <Link
        to="/customer/bookings"
        className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline"
      >
        <ArrowLeft size={18} />
        Back to My Bookings
      </Link>

      <section className="rounded-2xl bg-gradient-to-r from-teal-50 to-cyan-50 p-7">
        <p className="text-xs font-bold tracking-widest text-teal-700">
          BOOKING INFORMATION
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Booking Details
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          View your reservation information and travel details.
        </p>
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <p className="text-sm text-slate-500">Booking ID</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {booking.bookingId}
            </h2>
          </div>

          <span className={`rounded-full px-4 py-2 text-sm font-semibold ${
            booking.status === "Cancelled"
              ? "bg-red-50 text-red-600"
              : booking.status === "Completed"
              ? "bg-blue-50 text-blue-700"
              : "bg-emerald-50 text-emerald-700"
          }`}>
            {booking.status}
          </span>
        </div>

        <h2 className="mt-6 text-2xl font-bold text-slate-900">
          {booking.destination}
        </h2>

        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <MapPin size={17} />
          {booking.location}
        </p>

        <p className="mt-4 text-sm leading-6 text-slate-600">
          {booking.description}
        </p>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">
            <CalendarDays className="text-teal-700" size={22} />
            <p className="mt-3 text-sm text-slate-500">Travel Date</p>
            <p className="mt-1 font-semibold text-slate-900">
              {booking.date}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <Users className="text-teal-700" size={22} />
            <p className="mt-3 text-sm text-slate-500">Travelers</p>
            <p className="mt-1 font-semibold text-slate-900">
              {booking.travelers} Persons
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <Ticket className="text-teal-700" size={22} />
            <p className="mt-3 text-sm text-slate-500">Duration</p>
            <p className="mt-1 font-semibold text-slate-900">
              {booking.duration}
            </p>
          </div>

        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <h3 className="text-lg font-bold text-slate-900">
            Payment Information
          </h3>

          <div className="mt-4 flex flex-wrap justify-between gap-4 rounded-xl bg-slate-50 p-5">
            <div className="flex items-center gap-3">
              <CreditCard className="text-teal-700" size={24} />
              <div>
                <p className="text-sm text-slate-500">Payment Status</p>
                <p className="font-semibold text-emerald-700">
                  {booking.paymentStatus}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm text-slate-500">Total Amount</p>
              <p className="text-xl font-bold text-slate-900">
                <IndianRupee className="inline" size={18} />
                {booking.amount.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
