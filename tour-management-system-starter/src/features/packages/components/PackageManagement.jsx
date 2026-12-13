import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react'
import PageHeading from '../../../components/common/PageHeading'
import { useAuth } from '../../../context/AuthContext'

const initialPackages = [
  {
    id: 'FKG-KERALA-2027',
    name: 'Kerala Backwater Discovery',
    destination: 'Alleppey',
    category: 'Wellness',
    duration: '5 Days / 4 Nights',
    price: 55900,
    seats: 16,
    status: 'Active',
  },
  {
    id: 'FKG-104',
    name: 'Maldives Blue Horizon',
    destination: 'Maldives',
    category: 'Beach',
    duration: '5 Days / 4 Nights',
    price: 124900,
    seats: 10,
    status: 'Active',
  },
  {
    id: 'FKG-103',
    name: 'Timeless Japan',
    destination: 'Kyoto',
    category: 'Culture',
    duration: '9 Days / 8 Nights',
    price: 159900,
    seats: 6,
    status: 'Active',
  },
  {
    id: 'FKG-102',
    name: 'Soulful Bali Retreat',
    destination: 'Bali',
    category: 'Wellness',
    duration: '7 Days / 6 Nights',
    price: 74900,
    seats: 12,
    status: 'Active',
  },
  {
    id: 'FKG-101',
    name: 'Santorini Sunset Escape',
    destination: 'Santorini',
    category: 'Romantic',
    duration: '6 Days / 5 Nights',
    price: 108900,
    seats: 8,
    status: 'Active',
  },
]

const categories = ['Adventure', 'Beach', 'Culture', 'Romantic', 'Wellness']
const statuses = ['Active', 'Draft', 'Inactive', 'Published']
const destinationOptions = [
  'Kerala, India',
  'Goa, India',
  'Manali, India',
  'Jaipur, India',
  'Santorini, Greece',
  'Bali, Indonesia',
]
const thumbnailTones = [
  'from-amber-500 to-emerald-700',
  'from-cyan-500 to-blue-700',
  'from-rose-400 to-slate-700',
  'from-teal-400 to-green-800',
  'from-sky-500 to-orange-400',
]

const emptyForm = {
  name: '',
  destination: '',
  category: '',
  duration: '',
  price: '',
  seats: '',
  travelDate: '',
  status: 'Draft',
  imageUrl: '',
  description: '',
  itinerary: '',
  inclusions: '',
  exclusions: '',
}

const inputClass = 'input'
const travelAgentsStorageKey = 'tourEaseTravelAgents'

function readTravelAgents() {
  try {
    const storedAgents = JSON.parse(localStorage.getItem(travelAgentsStorageKey) || '[]')
    return Array.isArray(storedAgents)
      ? storedAgents.filter((agent) => (
        agent
        && typeof agent.email === 'string'
        && Array.isArray(agent.packageIds)
      ))
      : []
  } catch (error) {
    console.error('Unable to read travel-agent package assignments.', error)
    return []
  }
}

function Field({ label, children }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  )
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

export default function PackageManagement({ audience = 'admin' }) {
  const { user } = useAuth()
  const [packages, setPackages] = useState(initialPackages)
  const [travelAgents] = useState(readTravelAgents)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [destinationFilter, setDestinationFilter] = useState('All destinations')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [showMoreFilters, setShowMoreFilters] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const signedInEmail = user?.email?.trim().toLowerCase()
  const signedInAgent = audience === 'travelAdmin'
    ? travelAgents.find((agent) => agent.email?.trim().toLowerCase() === signedInEmail)
    : null
  const assignedPackageIds = signedInAgent?.packageIds
  const audiencePackages = useMemo(
    () => audience === 'admin'
      ? packages
      : packages.filter((item) => assignedPackageIds?.includes(item.id)),
    [audience, packages, assignedPackageIds],
  )

  const destinations = useMemo(
    () => [...new Set([
      ...(audience === 'admin' ? destinationOptions : []),
      ...audiencePackages.map((item) => item.destination),
    ])].sort(),
    [audience, audiencePackages],
  )
  const categoryOptions = useMemo(
    () => [...new Set([
      ...(audience === 'admin' ? categories : []),
      ...audiencePackages.map((item) => item.category),
    ])].sort(),
    [audience, audiencePackages],
  )

  const visiblePackages = useMemo(() => {
    const query = search.trim().toLowerCase()

    return audiencePackages.filter((item) => {
      const matchesSearch = !query
        || [item.name, item.id, item.destination, item.category].some((value) => value.toLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All statuses' || item.status === statusFilter
      const matchesDestination = destinationFilter === 'All destinations' || item.destination === destinationFilter
      const matchesCategory = categoryFilter === 'All categories' || item.category === categoryFilter

      return matchesSearch && matchesStatus && matchesDestination && matchesCategory
    })
  }, [audiencePackages, search, statusFilter, destinationFilter, categoryFilter])

  const openNewPackageForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setIsFormOpen(true)
  }

  const openEditForm = (item) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      destination: item.destination,
      category: item.category,
      duration: item.duration,
      price: String(item.price),
      seats: String(item.seats),
      travelDate: item.travelDate || '',
      status: item.status,
      imageUrl: item.imageUrl || '',
      description: item.description || '',
      itinerary: (item.itinerary || []).join('\n'),
      inclusions: (item.inclusions || []).join('\n'),
      exclusions: (item.exclusions || []).join('\n'),
    })
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setForm(emptyForm)
    setSubmitError('')
  }

  const updateForm = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setSubmitError('')
  }

  const savePackage = (event) => {
    event.preventDefault()
    const price = Number(form.price)
    const seats = Number(form.seats)
    if (price <= 0 || seats <= 0) {
      setSubmitError('Price and available seats must be greater than zero.')
      return
    }

    const packageData = {
      name: form.name.trim(),
      destination: form.destination.trim(),
      category: form.category.trim(),
      duration: form.duration.trim(),
      price,
      seats,
      travelDate: form.travelDate,
      status: form.status,
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
      itinerary: form.itinerary.split('\n').map((item) => item.trim()).filter(Boolean),
      inclusions: form.inclusions.split('\n').map((item) => item.trim()).filter(Boolean),
      exclusions: form.exclusions.split('\n').map((item) => item.trim()).filter(Boolean),
    }

    if (editingId) {
      setPackages((current) => current.map((item) => (
        item.id === editingId ? { ...item, ...packageData } : item
      )))
    } else {
      const nextCode = String(Date.now()).slice(-6)
      setPackages((current) => [{ id: `FKG-${nextCode}`, ...packageData }, ...current])
    }

    closeForm()
  }

  const deletePackage = () => {
    setPackages((current) => current.filter((item) => item.id !== deletingId))
    setDeletingId(null)
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All statuses')
    setDestinationFilter('All destinations')
    setCategoryFilter('All categories')
  }

  return (
    <div>
      <PageHeading
        title={isFormOpen ? (editingId ? 'Edit package' : 'Add package') : 'Package management'}
        description={isFormOpen
          ? 'Enter the package details and travel experience.'
          : audience === 'admin'
            ? 'Create and manage travel experiences.'
            : 'Create and manage packages for your travel agency.'}
        action={!isFormOpen && audience === 'admin' && (
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
            onClick={openNewPackageForm}
          >
            Add package <Plus size={17} aria-hidden="true" />
          </button>
        )}
      />

      {!isFormOpen && (
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" aria-label="Packages">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search packages</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} aria-hidden="true" />
            <input
              className="input pl-10"
              type="search"
              placeholder="Search packages..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label>
            <span className="sr-only">Filter by status</span>
            <select
              className="input min-w-32"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option>All statuses</option>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>

          <button
            className={`inline-flex items-center justify-center gap-2 self-start rounded-lg border px-3 py-2.5 text-sm font-medium transition sm:ml-auto ${
              showMoreFilters
                ? 'border-teal-200 bg-teal-50 text-teal-700'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
            aria-expanded={showMoreFilters}
            onClick={() => setShowMoreFilters((shown) => !shown)}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            More filters
          </button>
        </div>

        {showMoreFilters && (
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
            <label>
              <span className="sr-only">Filter by destination</span>
              <select
                className="input min-w-44"
                value={destinationFilter}
                onChange={(event) => setDestinationFilter(event.target.value)}
              >
                <option>All destinations</option>
                {destinations.map((destination) => <option key={destination}>{destination}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by category</span>
              <select
                className="input min-w-40"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option>All categories</option>
                {categoryOptions.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <button
              className="self-start px-2 py-2 text-sm font-semibold text-teal-700 hover:text-teal-800 sm:ml-auto"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left text-sm">
            <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Package</th>
                <th scope="col" className="px-4 py-3">Destination</th>
                <th scope="col" className="px-4 py-3">Category</th>
                <th scope="col" className="px-4 py-3">Duration</th>
                <th scope="col" className="px-4 py-3">Price</th>
                <th scope="col" className="px-4 py-3">Seats</th>
                <th scope="col" className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visiblePackages.map((item) => {
                const originalIndex = packages.findIndex((packageItem) => packageItem.id === item.id)
                const tone = thumbnailTones[originalIndex % thumbnailTones.length]

                return (
                  <tr className="border-t border-slate-200 text-xs text-slate-600" key={item.id}>
                    <td className="px-4 py-2.5">
                      <div className="flex min-w-64 items-center gap-3">
                        <span className={`grid h-10 w-11 shrink-0 place-items-center rounded-md bg-gradient-to-br ${tone}`}>
                          <span className="text-[9px] font-bold tracking-wider text-white/90">
                            {item.destination.slice(0, 2).toUpperCase()}
                          </span>
                        </span>
                        <span className="grid gap-0.5">
                          <strong className="text-xs font-semibold text-slate-800">{item.name}</strong>
                          <small className="text-[10px] text-slate-500">{item.id}</small>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">{item.destination}</td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold text-teal-700">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">{item.duration}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap font-semibold text-slate-800">{formatPrice(item.price)}</td>
                    <td className="px-4 py-2.5">{item.seats}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 text-slate-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => openEditForm(item)}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                        <button
                          className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 text-rose-500 transition hover:border-rose-200 hover:bg-rose-50"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => setDeletingId(item.id)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {visiblePackages.length === 0 && (
                <tr>
                  <td className="px-4 py-12 text-center text-sm text-slate-500" colSpan={7}>
                    {audience === 'travelAdmin' && !signedInAgent
                      ? 'No travel-agent profile matches this login.'
                      : audience === 'travelAdmin' && !signedInAgent.packageIds?.length
                        ? 'No packages have been assigned to your travel agent account.'
                        : 'No packages match the selected search and filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      )}

      {isFormOpen && (
        <form onSubmit={savePackage} className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="grid gap-8 p-6 md:grid-cols-[180px_1fr]">
            <div>
              <span className="text-xs font-bold text-teal-600">01</span>
              <h3 className="mt-2 font-semibold text-slate-900">Package basics</h3>
              <p className="mt-1 text-xs text-slate-500">Name, destination, category and pricing.</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Package name">
                <input required name="name" value={form.name} onChange={updateForm} placeholder="e.g. Serene Kerala Escape" className={inputClass} />
              </Field>
              <Field label="Destination">
                <select required name="destination" value={form.destination} onChange={updateForm} className={inputClass}>
                  <option value="">Select destination</option>
                  {destinations.map((destination) => <option key={destination} value={destination}>{destination}</option>)}
                </select>
              </Field>
              <Field label="Category">
                <input required name="category" value={form.category} onChange={updateForm} placeholder="Culture, Beach, Wellness..." className={inputClass} />
              </Field>
              <Field label="Duration">
                <input required name="duration" value={form.duration} onChange={updateForm} placeholder="e.g. 5 Days" className={inputClass} />
              </Field>
              <Field label="Price per person (₹)">
                <input required type="number" min="1" name="price" value={form.price} onChange={updateForm} placeholder="Enter price" className={inputClass} />
              </Field>
              <Field label="Available seats">
                <input required type="number" min="1" name="seats" value={form.seats} onChange={updateForm} placeholder="Number of seats" className={inputClass} />
              </Field>
              <Field label="Travel date">
                <input required type="date" name="travelDate" value={form.travelDate} onChange={updateForm} className={inputClass} />
              </Field>
              <Field label="Publication status">
                <select name="status" value={form.status} onChange={updateForm} className={inputClass}>
                  {!['Draft', 'Published'].includes(form.status) && <option value={form.status}>{form.status}</option>}
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                </select>
              </Field>
              <div className="md:col-span-2">
                <Field label="Image URL">
                  <input type="url" name="imageUrl" value={form.imageUrl} onChange={updateForm} placeholder="https://images.example.com/package.jpg" className={inputClass} />
                </Field>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200" />

          <div className="grid gap-8 p-6 md:grid-cols-[180px_1fr]">
            <div>
              <span className="text-xs font-bold text-teal-600">02</span>
              <h3 className="mt-2 font-semibold text-slate-900">Experience details</h3>
              <p className="mt-1 text-xs text-slate-500">Describe the travel experience.</p>
            </div>

            <div className="space-y-5">
              <Field label="Description">
                <textarea required name="description" value={form.description} onChange={updateForm} rows={3} placeholder="Describe this journey..." className={inputClass} />
              </Field>
              <Field label="Itinerary (one item per line)">
                <textarea required name="itinerary" value={form.itinerary} onChange={updateForm} rows={4} placeholder={'Arrival and hotel transfer\nGuided city tour\nDeparture'} className={inputClass} />
              </Field>
              <Field label="Inclusions (one per line)">
                <textarea name="inclusions" value={form.inclusions} onChange={updateForm} rows={3} placeholder={'Accommodation\nDaily breakfast'} className={inputClass} />
              </Field>
              <Field label="Exclusions (one per line)">
                <textarea name="exclusions" value={form.exclusions} onChange={updateForm} rows={3} placeholder={'Flights\nPersonal expenses'} className={inputClass} />
              </Field>
            </div>
          </div>

          {submitError && (
            <p role="alert" className="border-t border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
              {submitError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 p-5">
            <button type="button" onClick={closeForm} className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
              {editingId ? 'Save changes' : 'Create Package ✓'}
            </button>
          </div>
        </form>
      )}

      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <section
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-package-title"
            aria-describedby="delete-package-description"
          >
            <h2 className="text-lg font-semibold text-slate-900" id="delete-package-title">Delete package?</h2>
            <p className="mt-2 text-sm text-slate-600" id="delete-package-description">
              This removes the package from the current demo list.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => setDeletingId(null)}
              >
                Cancel
              </button>
              <button
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                onClick={deletePackage}
              >
                Delete
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
