import { useState } from 'react'
import { ArrowRight, CalendarDays, MapPin, MessageCircle, Search, ShieldCheck, Star, UsersRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import homeBackgroundImage from '../../../assets/project images/f018b88c60412b00e94f3d0e2c459310.jpg'
import { featuredDestinations, tourPackages } from '../../data/tourPackages'
import TourPackageCard from '../../components/common/TourPackageCard'
import './Home.css'
import '../../components/common/TourPackageCard.css'

const today = new Date().toISOString().slice(0, 10)

export default function Home() {
  const [destination, setDestination] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [travelers, setTravelers] = useState('2')
  const navigate = useNavigate()

  const searchTrips = (event) => {
    event.preventDefault()
    const params = new URLSearchParams({
      destination: destination.trim(),
      date: travelDate,
      travelers,
    })
    navigate(`/packages?${params.toString()}`)
  }

  return (
    <div className="home-page">
      <section
        className="home-hero"
        style={{ backgroundImage: `url("${homeBackgroundImage}")` }}
      >
        <div className="page-container home-hero-inner">
          <span className="home-eyebrow">Curated journeys, lasting memories</span>
          <h1>The world is waiting.<br /><em>Go find your story.</em></h1>
          <p className="home-hero-copy">Handpicked escapes, seamless planning, and support at every step.</p>

          <form className="trip-search" onSubmit={searchTrips}>
            <label className="trip-search-field">
              <span>Where to?</span>
              <MapPin aria-hidden="true" size={18} />
              <input
                autoComplete="off"
                onChange={(event) => setDestination(event.target.value)}
                placeholder="Search destinations"
                required
                value={destination}
              />
            </label>
            <label className="trip-search-field">
              <span>Travel dates</span>
              <CalendarDays aria-hidden="true" size={18} />
              <input
                min={today}
                onChange={(event) => setTravelDate(event.target.value)}
                required
                type="date"
                value={travelDate}
              />
            </label>
            <label className="trip-search-field">
              <span>Travelers</span>
              <UsersRound aria-hidden="true" size={18} />
              <select onChange={(event) => setTravelers(event.target.value)} value={travelers}>
                {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>{count} {count === 1 ? 'traveler' : 'travelers'}</option>
                ))}
              </select>
            </label>
            <button className="trip-search-button" type="submit">
              Explore <Search aria-hidden="true" size={17} />
            </button>
          </form>

          <div className="traveler-proof">
            <div className="proof-avatars" aria-hidden="true">
              <span>A</span><span>M</span><span>N</span>
            </div>
            <div>
              <span>4.9/5 from 2,000+ travelers</span>
              <span className="proof-stars" aria-label="Rated five out of five">★★★★★</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section destinations-section">
        <div className="page-container">
          <header className="home-section-heading">
            <span className="section-eyebrow">Explore the extraordinary</span>
            <h2>Places that stay with you</h2>
            <p>A collection of destinations chosen for their beauty, character, and unforgettable experiences.</p>
          </header>
          <div className="destination-grid">
            {featuredDestinations.map((place) => (
              <Link
                className="destination-card"
                key={place.name}
                to={`/packages?destination=${encodeURIComponent(place.name)}`}
              >
                <img alt={place.imageAlt} loading="lazy" src={place.image} />
                <span className="destination-card-content">
                  <span className="destination-card-country">{place.country}</span>
                  <h3>{place.name}</h3>
                  <span className="destination-card-trips">{place.tripCount} curated trips <ArrowRight aria-hidden="true" size={14} /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section favorites-section" id="favorites">
        <div className="page-container">
          <div className="favorites-heading">
            <div>
              <span className="section-eyebrow">Traveler favorites</span>
              <h2>Journeys worth taking</h2>
            </div>
            <Link className="view-packages-link" to="/packages">
              View all packages <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <div className="tour-card-grid">
            {tourPackages.slice(0, 3).map((tour) => <TourPackageCard key={tour.id} tour={tour} />)}
          </div>
        </div>
      </section>

      <section className="home-section benefits-section">
        <div className="page-container benefits-grid">
          <article className="benefit-item">
            <span className="benefit-icon"><ShieldCheck aria-hidden="true" size={23} /></span>
            <h3>Travel with confidence</h3>
            <p>Secure booking, verified partners, and transparent pricing.</p>
          </article>
          <article className="benefit-item">
            <span className="benefit-icon"><Star aria-hidden="true" size={23} /></span>
            <h3>Personally curated</h3>
            <p>Every experience is selected by travelers who know.</p>
          </article>
          <article className="benefit-item">
            <span className="benefit-icon"><MessageCircle aria-hidden="true" size={23} /></span>
            <h3>Here when you need us</h3>
            <p>Friendly travel support before, during, and after your trip.</p>
          </article>
        </div>
      </section>
    </div>
  )
}
