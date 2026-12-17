import { ArrowLeft, CalendarDays, Clock3, MapPin, Star, UsersRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { tourPackages } from '../../data/tourPackages'
import './PackageDetails.css'

const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(price)

export default function PackageDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const tour = tourPackages.find((item) => item.id === id)

  if (!tour) {
    return (
      <section className="page-container package-not-found">
        <h1>We couldn’t find that trip</h1>
        <p>Browse our current journeys to find the right escape for you.</p>
        <Link className="btn-primary" to="/packages">Explore packages</Link>
      </section>
    )
  }

  return (
    <section className="page-container package-detail-page">
      <Link className="package-back-link" to="/packages"><ArrowLeft aria-hidden="true" size={16} /> All packages</Link>
      <div className="package-detail-card">
        <div className="package-detail-image">
          <img alt={tour.imageAlt} src={tour.image} />
          <span>{tour.category}</span>
        </div>
        <div className="package-detail-content">
          <p className="package-detail-location"><MapPin aria-hidden="true" size={16} />{tour.destination}</p>
          <h1>{tour.name}</h1>
          <p className="package-detail-description">
            A carefully planned {tour.duration.toLowerCase()} escape with the details taken care of, so you can focus on the moments that matter.
          </p>
          <div className="package-detail-facts">
            <span><Clock3 aria-hidden="true" size={17} />{tour.duration}</span>
            <span><UsersRound aria-hidden="true" size={17} />Up to {tour.seatsLeft} travelers</span>
            <span><Star aria-hidden="true" size={17} />{tour.rating} traveler rating</span>
          </div>
          <div className="package-detail-bottom">
            <p>From <strong>₹{formatPrice(tour.price)}</strong> <span>per person</span></p>
            {user?.role === 'CUSTOMER' ? (
              <Link className="btn-primary" to={`/packages?book=${encodeURIComponent(tour.id)}`}>
                Book this trip <CalendarDays aria-hidden="true" size={17} />
              </Link>
            ) : (
              <Link className="btn-primary" state={{ returnTo: `/packages?book=${encodeURIComponent(tour.id)}` }} to="/login">
                Sign in to book <CalendarDays aria-hidden="true" size={17} />
              </Link>
            )}
          </div>
          <p className="package-demo-note">Choose your travel date and traveler details to request this trip.</p>
        </div>
      </div>
    </section>
  )
}
