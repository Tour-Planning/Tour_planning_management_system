
import { Link } from "react-router-dom";
import {
  CalendarCheck,
  MapPin,
  Clock,
  ArrowRight,
  UserRound,
  Headset
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  const stats = [
    {
      label: "Total Bookings",
      value: "3",
      icon: CalendarCheck,
      color: "bg-teal-50 text-teal-700"
    },
    {
      label: "Upcoming Trips",
      value: "1",
      icon: MapPin,
      color: "bg-blue-50 text-blue-700"
    },
    {
      label: "Completed Trips",
      value: "1",
      icon: Clock,
      color: "bg-purple-50 text-purple-700"
    }
  ];

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section className="rounded-2xl bg-gradient-to-r from-teal-700 to-cyan-700 p-7 text-white md:p-10">
        <p className="text-sm font-semibold tracking-widest text-teal-100">
          CUSTOMER DASHBOARD
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Welcome back, {user?.name || "Traveler"}!
        </h1>

        <p className="mt-3 max-w-xl text-sm text-teal-50">
          Manage your bookings, explore destinations and plan
          your next memorable journey.
        </p>

        <Link
          to="/packages"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-teal-800 hover:bg-teal-50"
        >
          Explore Packages
          <ArrowRight size={17} />
        </Link>
      </section>

      {/* Statistics */}
      <section>
        <h2 className="mb-5 text-xl font-bold text-slate-900">
          Your Travel Overview
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className={`inline-flex rounded-xl p-3 ${stat.color}`}>
                  <Icon size={24} />
                </div>

                <p className="mt-5 text-sm text-slate-500">
                  {stat.label}
                </p>

                <h3 className="mt-1 text-3xl font-bold text-slate-900">
                  {stat.value}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-5 text-xl font-bold text-slate-900">
          Quick Actions
        </h2>

        <div className="grid gap-5 md:grid-cols-3">

          <Link
            to="/customer/bookings"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
          >
            <CalendarCheck className="text-teal-700" size={28} />
            <h3 className="mt-4 font-bold text-slate-900">
              My Bookings
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              View and manage your reservations.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
              View Bookings <ArrowRight size={16} />
            </span>
          </Link>

          <Link
            to="/customer/profile"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
          >
            <UserRound className="text-teal-700" size={28} />
            <h3 className="mt-4 font-bold text-slate-900">
              My Profile
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Manage your personal information.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
              View Profile <ArrowRight size={16} />
            </span>
          </Link>

          <Link
            to="/customer/enquiries"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
          >
            <Headset className="text-teal-700" size={28} />
            <h3 className="mt-4 font-bold text-slate-900">
              Support & Enquiries
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Contact our support team for help.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
              Get Support <ArrowRight size={16} />
            </span>
          </Link>

        </div>
      </section>

    </div>
  );
}
