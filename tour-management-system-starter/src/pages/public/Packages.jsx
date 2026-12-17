import { useEffect, useState } from 'react'
import { CalendarDays, MapPin, Search, SlidersHorizontal, UsersRound } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import alpineVillageImage from '../../../assets/project images/90112658ab815a2766c17738222c840e.jpg'
import PackageBookingDialog from '../../components/common/PackageBookingDialog'
import TourPackageCard from '../../components/common/TourPackageCard'
import { tourPackages } from '../../data/tourPackages'
import '../../components/common/TourPackageCard.css'
import './Packages.css'

const MAX_BUDGET = 250000
const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(price)
const categories = ['All', ...new Set(tourPackages.map((tour) => tour.category))]
const today = new Date().toISOString().slice(0, 10)

export default function Packages() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedTour, setSelectedTour] = useState(() => {
    const bookingTourId = searchParams.get('book')
    return tourPackages.find((tour) => tour.id === bookingTourId) || null
  })
  const [destination, setDestination] = useState(searchParams.get('destination') || '')
  const [category, setCategory] = useState(searchParams.get('category') || 'All')
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('maxPrice') || MAX_BUDGET))
  const [travelDate, setTravelDate] = useState(searchParams.get('date') || '')
  const [travelers, setTravelers] = useState(searchParams.get('travelers') || '1')
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'recommended')

  useEffect(() => {
    setDestination(searchParams.get('destination') || '')
    setCategory(searchParams.get('category') || 'All')
    setMaxPrice(Number(searchParams.get('maxPrice') || MAX_BUDGET))
    setTravelDate(searchParams.get('date') || '')
    setTravelers(searchParams.get('travelers') || '1')
    setSortBy(searchParams.get('sort') || 'recommended')
    const bookingTourId = searchParams.get('book')
    setSelectedTour(tourPackages.find((tour) => tour.id === bookingTourId) || null)
  }, [searchParams])

  const searchTerm = destination.trim().toLowerCase()
  const travelerCount = Number(travelers) || 1
  const selectedMonth = travelDate
    ? new Date(`${travelDate}T00:00:00`).getMonth() + 1
    : null

  const filteredPackages = tourPackages.filter((tour) => {
    const matchesDestination = !searchTerm
      || tour.name.toLowerCase().includes(searchTerm)
      || tour.destination.toLowerCase().includes(searchTerm)
    const matchesCategory = category === 'All' || tour.category === category
    const matchesBudget = tour.price <= maxPrice
    const matchesGroupSize = tour.seatsLeft >= travelerCount
    const matchesDate = !selectedMonth || tour.availableMonths.includes(selectedMonth)
    return matchesDestination && matchesCategory && matchesBudget && matchesGroupSize && matchesDate
  })

  const visiblePackages = [...filteredPackages].sort((first, second) => {
    if (sortBy === 'price-low') return first.price - second.price
    if (sortBy === 'price-high') return second.price - first.price
    if (sortBy === 'rating') return second.rating - first.rating
    return 0
  })

  const resetFilters = () => {
    setDestination('')
    setCategory('All')
    setMaxPrice(MAX_BUDGET)
    setTravelDate('')
    setTravelers('1')
    setSortBy('recommended')
    setSearchParams({}, { replace: true })
  }

  const closeBookingDialog = () => {
    setSelectedTour(null)
    if (searchParams.has('book')) {
      const params = new URLSearchParams(searchParams)
      params.delete('book')
      setSearchParams(params, { replace: true })
    }
  }

  return (
    <div className="packages-page">
      <header
        className="packages-banner"
        style={{
          backgroundImage: `linear-gradient(90deg, rgb(8 35 48 / 80%), rgb(8 35 48 / 35%)), url("${alpineVillageImage}")`,
        }}
      >
        <div className="page-container packages-banner-content">
          <span>Find your next story</span>
          <h1>Explore our travel packages</h1>
          <p>Thoughtfully designed journeys for every kind of traveler.</p>
        </div>
      </header>

      <main className="packages-main">
        <div className="page-container packages-layout">
          <aside className="packages-sidebar">
            <div className="packages-filter-heading">
              <h2><SlidersHorizontal aria-hidden="true" size={18} />Filters</h2>
              <button onClick={resetFilters} type="button">Reset</button>
            </div>

            <label className="packages-filter-field">
              <span>Search destination</span>
              <span className="packages-search-input">
                <Search aria-hidden="true" size={17} />
                <input
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="Where would you like to go?"
                  type="search"
                  value={destination}
                />
              </span>
            </label>

            <label className="packages-filter-field">
              <span>Category</span>
              <select onChange={(event) => setCategory(event.target.value)} value={category}>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>

            <label className="packages-filter-field packages-budget-field">
              <span>Maximum price</span>
              <input
                max={MAX_BUDGET}
                min={25000}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                step={5000}
                type="range"
                value={maxPrice}
              />
              <span className="packages-budget-labels">
                <span>₹25,000</span><strong>₹{formatPrice(maxPrice)}</strong>
              </span>
            </label>

            <label className="packages-filter-field">
              <span>Travel date</span>
              <span className="packages-icon-input">
                <CalendarDays aria-hidden="true" size={16} />
                <input
                  min={today}
                  onChange={(event) => setTravelDate(event.target.value)}
                  type="date"
                  value={travelDate}
                />
              </span>
            </label>

            <label className="packages-filter-field">
              <span>Travelers</span>
              <span className="packages-icon-input">
                <UsersRound aria-hidden="true" size={16} />
                <select onChange={(event) => setTravelers(event.target.value)} value={travelers}>
                  {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>{count} {count === 1 ? 'traveler' : 'travelers'}</option>
                  ))}
                </select>
              </span>
            </label>
          </aside>

          <section className="packages-results" aria-label="Available tour packages">
            <div className="packages-results-heading">
              <div>
                <h2>{visiblePackages.length} {visiblePackages.length === 1 ? 'journey' : 'journeys'} found</h2>
                <p>Handpicked for memorable travel</p>
              </div>
              <label className="packages-sort">
                <span>Sort by</span>
                <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
                  <option value="recommended">Recommended</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="rating">Top rated</option>
                </select>
              </label>
            </div>

            {visiblePackages.length ? (
              <div className="packages-grid">
                {visiblePackages.map((tour) => (
                  <TourPackageCard key={tour.id} onBook={setSelectedTour} tour={tour} />
                ))}
              </div>
            ) : (
              <div className="packages-empty">
                <MapPin aria-hidden="true" size={28} />
                <h2>No trips match these filters</h2>
                <p>Try a different destination, category, date, or group size.</p>
                <button className="btn-primary" onClick={resetFilters} type="button">Reset filters</button>
              </div>
            )}
          </section>
        </div>
      </main>
      {selectedTour && <PackageBookingDialog onClose={closeBookingDialog} tour={selectedTour} />}
    </div>
  )
}
