import { ArrowRight, Clock3, MapPin, Star, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'

const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(price)

export default function TourPackageCard({ tour, onBook }) {
  return (
    <article className="tour-card">
      <Link className="tour-card-image" to={`/packages/${tour.id}`} aria-label={`View ${tour.name}`}>
        <img src={tour.image} alt={tour.imageAlt} loading="lazy" />
        <span className="tour-card-category">{tour.category}</span>
        <span className="tour-card-rating"><Star aria-hidden="true" size={14} fill="currentColor" /> {tour.rating}</span>
      </Link>
      <div className="tour-card-content">
        <p className="tour-card-location"><MapPin aria-hidden="true" size={15} />{tour.destination}</p>
        <h3><Link to={`/packages/${tour.id}`}>{tour.name}</Link></h3>
        <div className="tour-card-meta">
          <span><Clock3 aria-hidden="true" size={15} />{tour.duration}</span>
          <span><UsersRound aria-hidden="true" size={15} />{tour.seatsLeft} seats left</span>
        </div>
        <div className="tour-card-bottom">
          <p>From <strong>₹{formatPrice(tour.price)}</strong> <span>/ person</span></p>
          <div className="tour-card-actions">
            {onBook && <button className="tour-card-book" onClick={() => onBook(tour)} type="button">Book trip</button>}
            <Link className="tour-card-arrow" to={`/packages/${tour.id}`} aria-label={`Explore ${tour.name}`}>
              <ArrowRight aria-hidden="true" size={19} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
