import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
  X,
} from 'lucide-react'
import PageHeading from '../../components/common/PageHeading'

const initialAgents = [
  {
    id: 'AG-001',
    name: 'Priya Sharma',
    email: 'agent@travelease.com',
    phone: '+91 98765 11024',
    specialization: 'Leisure & group travel',
    status: 'Active',
    joinedAt: '2025-02-08',
    packageIds: [],
  },
  {
    id: 'AG-002',
    name: 'Rohan Mehta',
    email: 'rohan@travelease.com',
    phone: '+91 98220 78411',
    specialization: 'International & luxury travel',
    status: 'Active',
    joinedAt: '2025-03-15',
    packageIds: [],
  },
]

const availablePackages = [
  {
    id: 'FKG-KERALA-2027',
    name: 'Kerala Backwater Discovery',
    destination: 'Alleppey',
    price: 55900,
    status: 'Published',
  },
  {
    id: 'FKG-104',
    name: 'Maldives Blue Horizon',
    destination: 'Maldives',
    price: 124900,
    status: 'Published',
  },
  {
    id: 'FKG-103',
    name: 'Timeless Japan',
    destination: 'Kyoto',
    price: 159900,
    status: 'Published',
  },
  {
    id: 'FKG-102',
    name: 'Soulful Bali Retreat',
    destination: 'Bali',
    price: 74900,
    status: 'Published',
  },
  {
    id: 'FKG-101',
    name: 'Santorini Sunset Escape',
    destination: 'Santorini',
    price: 108900,
    status: 'Published',
  },
]

const thumbnailTones = [
  'from-amber-500 to-emerald-700',
  'from-cyan-500 to-blue-700',
  'from-rose-400 to-slate-700',
  'from-teal-400 to-green-800',
  'from-sky-500 to-orange-400',
]

const emptyAgentForm = {
  name: '',
  email: '',
  phone: '',
  specialization: '',
  status: 'Active',
  packageIds: [],
}
const travelAgentsStorageKey = 'tourEaseTravelAgents'

function readStoredAgents() {
  try {
    const storedAgents = JSON.parse(localStorage.getItem(travelAgentsStorageKey) || 'null')
    if (Array.isArray(storedAgents)) {
      return storedAgents.filter((agent) => (
        agent
        && typeof agent.email === 'string'
        && Array.isArray(agent.packageIds)
      ))
    }
  } catch (error) {
    console.error('Unable to load saved travel agents.', error)
  }
  return initialAgents
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

export default function ManageTravelAgents() {
  const [agents, setAgents] = useState(readStoredAgents)
  const packages = availablePackages
  const [screen, setScreen] = useState('list')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [selectedAgentId, setSelectedAgentId] = useState(null)
  const [editingAgentId, setEditingAgentId] = useState(null)
  const [formReturnTo, setFormReturnTo] = useState('list')
  const [form, setForm] = useState(emptyAgentForm)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(travelAgentsStorageKey, JSON.stringify(agents))
    } catch (error) {
      console.error('Unable to save travel-agent assignments.', error)
    }
  }, [agents])

  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId)
  const assignedPackages = selectedAgent
    ? packages.filter((packageItem) => selectedAgent.packageIds.includes(packageItem.id))
    : []
  const activeAgentCount = agents.filter((agent) => agent.status === 'Active').length
  const assignedPackageCount = new Set(agents.flatMap((agent) => agent.packageIds)).size

  const filteredAgents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return agents.filter((agent) => {
      const matchesSearch = !query
        || [agent.name, agent.id, agent.email, agent.phone, agent.specialization]
          .some((value) => value.toLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All statuses' || agent.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [agents, search, statusFilter])

  const openAddForm = () => {
    setEditingAgentId(null)
    setForm(emptyAgentForm)
    setFormError('')
    setFormReturnTo('list')
    setScreen('form')
  }

  const openEditForm = (agent, returnTo) => {
    setEditingAgentId(agent.id)
    setForm({
      name: agent.name,
      email: agent.email,
      phone: agent.phone,
      specialization: agent.specialization,
      status: agent.status,
      packageIds: [...agent.packageIds],
    })
    setFormError('')
    setFormReturnTo(returnTo)
    setScreen('form')
  }

  const closeForm = () => {
    setForm(emptyAgentForm)
    setFormError('')
    setScreen(formReturnTo)
  }

  const updateForm = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFormError('')
  }

  const togglePackageAssignment = (packageId) => {
    setForm((current) => ({
      ...current,
      packageIds: current.packageIds.includes(packageId)
        ? current.packageIds.filter((id) => id !== packageId)
        : [...current.packageIds, packageId],
    }))
  }

  const saveAgent = (event) => {
    event.preventDefault()

    const normalizedEmail = form.email.trim().toLowerCase()
    const duplicateEmail = agents.some((agent) => (
      agent.email.toLowerCase() === normalizedEmail && agent.id !== editingAgentId
    ))

    if (duplicateEmail) {
      setFormError('An agent with this email address already exists.')
      return
    }

    const assignedToOtherAgent = form.packageIds.find((packageId) => (
      agents.some((agent) => agent.id !== editingAgentId && agent.packageIds.includes(packageId))
    ))

    if (assignedToOtherAgent) {
      setFormError('One or more selected packages have already been assigned to another agent.')
      return
    }

    const agentDetails = {
      name: form.name.trim(),
      email: normalizedEmail,
      phone: form.phone.trim(),
      specialization: form.specialization.trim(),
      status: form.status,
      packageIds: [...form.packageIds],
    }

    if (editingAgentId) {
      setAgents((current) => current.map((agent) => (
        agent.id === editingAgentId ? { ...agent, ...agentDetails } : agent
      )))
      setSelectedAgentId(editingAgentId)
      setScreen(formReturnTo)
      setForm(emptyAgentForm)
      return
    }

    const nextAgentNumber = agents.reduce((highest, agent) => {
      const number = Number(agent.id.replace('AG-', ''))
      return Number.isFinite(number) ? Math.max(highest, number) : highest
    }, 0) + 1
    const newAgent = {
      id: `AG-${String(nextAgentNumber).padStart(3, '0')}`,
      joinedAt: new Date().toISOString().slice(0, 10),
      ...agentDetails,
    }

    setAgents((current) => [newAgent, ...current])
    setSelectedAgentId(newAgent.id)
    setForm(emptyAgentForm)
    setScreen('list')
  }

  const toggleAgentStatus = (agentId) => {
    setAgents((current) => current.map((agent) => (
      agent.id === agentId
        ? { ...agent, status: agent.status === 'Active' ? 'Inactive' : 'Active' }
        : agent
    )))
  }

  if (screen === 'detail' && selectedAgent) {
    const locations = [...new Set(assignedPackages.map((packageItem) => packageItem.destination))]

    return (
      <div>
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{selectedAgent.name}</h1>
            <p className="mt-1 text-sm text-slate-500">{selectedAgent.id} · Travel Agent</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => setScreen('list')}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to agents
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
              onClick={() => openEditForm(selectedAgent, 'detail')}
            >
              Edit agent <Pencil size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.4fr)]">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-700">
                  {getInitials(selectedAgent.name)}
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900">{selectedAgent.name}</h2>
                  <p className="mt-1 text-xs text-slate-500">{selectedAgent.specialization}</p>
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                selectedAgent.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
              }`}>
                {selectedAgent.status}
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-slate-100 pt-5 text-xs">
              <div>
                <dt className="text-slate-500">Email</dt>
                <dd className="mt-1 break-all font-semibold text-slate-800">{selectedAgent.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Phone</dt>
                <dd className="mt-1 font-semibold text-slate-800">{selectedAgent.phone}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Joined</dt>
                <dd className="mt-1 font-semibold text-slate-800">{formatDate(selectedAgent.joinedAt)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Agent ID</dt>
                <dd className="mt-1 font-semibold text-slate-800">{selectedAgent.id}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Assigned locations</dt>
                <dd className="mt-1 font-semibold text-slate-800">
                  {locations.length ? locations.join(', ') : 'No locations assigned'}
                </dd>
              </div>
            </dl>

            <button
              className={`mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
                selectedAgent.status === 'Active'
                  ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
              onClick={() => toggleAgentStatus(selectedAgent.id)}
            >
              {selectedAgent.status === 'Active' ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
              {selectedAgent.status === 'Active' ? 'Deactivate agent' : 'Activate agent'}
            </button>
          </section>

          <section className="min-h-80 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h2 className="font-semibold text-slate-900">Assigned packages</h2>
              <p className="mt-1 text-xs text-slate-500">Packages and destinations managed by this agent</p>
            </div>

            {assignedPackages.length > 0 ? (
              <div className="mt-5 space-y-3">
                {assignedPackages.map((packageItem, index) => (
                  <article className="flex items-center gap-3 rounded-lg border border-slate-200 p-3" key={packageItem.id}>
                    <span className={`grid h-11 w-12 shrink-0 place-items-center rounded-md bg-gradient-to-br ${thumbnailTones[index % thumbnailTones.length]}`}>
                      <MapPin size={17} className="text-white" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-sm font-semibold text-slate-800">{packageItem.name}</strong>
                      <small className="mt-1 block text-xs text-slate-500">
                        {packageItem.id} · {packageItem.destination} · {formatPrice(packageItem.price)}
                      </small>
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-700">
                      {packageItem.status}
                    </span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-60 flex-col items-center justify-center text-center">
                <Search size={25} className="text-teal-600" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-800">No assigned packages</p>
                <p className="mt-1 text-xs text-slate-500">Edit this agent to assign packages and destinations.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    )
  }

  if (screen === 'form') {
    const editingAgent = agents.find((agent) => agent.id === editingAgentId)

    return (
      <div>
        <div className="mb-5">
          <button
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-teal-700"
            onClick={closeForm}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            {formReturnTo === 'detail' ? 'Back to agent details' : 'Back to agents'}
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {editingAgent ? 'Edit travel agent' : 'Create travel agent'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {editingAgent ? 'Update agent details and package assignments.' : 'Add an agent and optionally assign packages.'}
          </p>
        </div>

        <form className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" onSubmit={saveAgent}>
          <section className="grid gap-6 p-5 md:grid-cols-[170px_minmax(0,1fr)] md:p-6">
            <div>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-50 text-[10px] font-bold text-teal-700">01</span>
              <h2 className="mt-3 text-sm font-semibold text-slate-900">Agent details</h2>
              <p className="mt-1 text-xs text-slate-500">Contact information and account status.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
                Full name
                <input
                  className="input"
                  name="name"
                  placeholder="Agent full name"
                  required
                  value={form.name}
                  onChange={updateForm}
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
                Email address
                <input
                  className="input"
                  name="email"
                  type="email"
                  placeholder="agent@travelease.com"
                  required
                  value={form.email}
                  onChange={updateForm}
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
                Phone number
                <input
                  className="input"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  required
                  value={form.phone}
                  onChange={updateForm}
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
                Specialization
                <input
                  className="input"
                  name="specialization"
                  placeholder="Leisure, luxury, group travel..."
                  required
                  value={form.specialization}
                  onChange={updateForm}
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-slate-700 sm:max-w-sm">
                Account status
                <select className="input" name="status" value={form.status} onChange={updateForm}>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
            </div>
          </section>

          <section className="grid gap-6 border-t border-slate-200 p-5 md:grid-cols-[170px_minmax(0,1fr)] md:p-6">
            <div>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-50 text-[10px] font-bold text-teal-700">02</span>
              <h2 className="mt-3 text-sm font-semibold text-slate-900">Package assignments</h2>
              <p className="mt-1 text-xs text-slate-500">Select packages this agent should manage.</p>
            </div>

            <div className="space-y-2.5">
              {packages.map((packageItem, index) => {
                const assignedAgent = agents.find((agent) => (
                  agent.id !== editingAgentId && agent.packageIds.includes(packageItem.id)
                ))
                const checked = form.packageIds.includes(packageItem.id)

                return (
                  <label
                    className={`grid grid-cols-[16px_40px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border p-3 ${
                      assignedAgent && !checked
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-70'
                        : 'cursor-pointer border-slate-200 hover:border-teal-200'
                    }`}
                    key={packageItem.id}
                  >
                    <input
                      className="h-4 w-4 accent-teal-600"
                      type="checkbox"
                      checked={checked}
                      disabled={Boolean(assignedAgent && !checked)}
                      onChange={() => togglePackageAssignment(packageItem.id)}
                    />
                    <span className={`grid h-10 w-10 place-items-center rounded-md bg-gradient-to-br ${thumbnailTones[index % thumbnailTones.length]}`}>
                      <MapPin size={16} className="text-white" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-xs font-semibold text-slate-800">{packageItem.name}</strong>
                      <small className="mt-1 block text-[10px] text-slate-500">
                        {packageItem.id} · {formatPrice(packageItem.price)} · {assignedAgent
                          ? `Currently assigned to ${assignedAgent.name}`
                          : 'Currently unassigned'}
                      </small>
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-700">
                      {packageItem.status}
                    </span>
                  </label>
                )
              })}
            </div>
          </section>

          {formError && (
            <p className="mx-5 mb-4 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700 md:mx-6" role="alert">
              {formError}
            </p>
          )}

          <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-200 p-4 sm:flex-row sm:px-6">
            <button
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              type="button"
              onClick={closeForm}
            >
              Cancel
            </button>
            <button className="btn-primary bg-teal-600 hover:bg-teal-700" type="submit">
              {editingAgent ? 'Save changes' : 'Create agent'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <PageHeading
        title="Travel agent management"
        description="Create accounts, manage access, and assign package ownership."
        action={(
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
            onClick={openAddForm}
          >
            Add travel agent 
          </button>
        )}
      />

      <section className="mb-5 grid gap-4 sm:grid-cols-3" aria-label="Travel agent summary">
        {[
          { label: 'Total agents', value: agents.length },
          { label: 'Active agents', value: activeAgentCount },
          { label: 'Assigned packages', value: assignedPackageCount },
        ].map((stat) => (
          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" key={stat.label}>
            <p className="text-xs text-slate-500">{stat.label}</p>
            <strong className="mt-2 block text-2xl font-bold text-slate-900">{stat.value}</strong>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" aria-label="Travel agents">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search travel agents</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} aria-hidden="true" />
            <input
              className="input pl-10"
              type="search"
              placeholder="Search travel agents..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label>
            <span className="sr-only">Filter by agent status</span>
            <select className="input min-w-36" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option>All statuses</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Travel agent</th>
                <th scope="col" className="px-4 py-3">Agent ID</th>
                <th scope="col" className="px-4 py-3">Specialization</th>
                <th scope="col" className="px-4 py-3">Packages</th>
                <th scope="col" className="px-4 py-3">Joined</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAgents.map((agent) => (
                <tr className="border-t border-slate-200 text-xs text-slate-600" key={agent.id}>
                  <td className="px-4 py-3">
                    <div className="flex min-w-56 items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-50 text-[10px] font-bold text-teal-700">
                        {getInitials(agent.name)}
                      </span>
                      <span className="grid gap-0.5">
                        <strong className="text-xs font-semibold text-slate-800">{agent.name}</strong>
                        <small className="text-[10px] text-slate-500">{agent.email} · {agent.phone}</small>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">{agent.id}</td>
                  <td className="px-4 py-3">{agent.specialization}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{agent.packageIds.length}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(agent.joinedAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      agent.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {agent.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 text-slate-500 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                        aria-label={`View ${agent.name}`}
                        onClick={() => {
                          setSelectedAgentId(agent.id)
                          setScreen('detail')
                        }}
                      >
                        <Eye size={15} aria-hidden="true" />
                      </button>
                      <button
                        className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 text-slate-500 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                        aria-label={`Edit ${agent.name}`}
                        onClick={() => openEditForm(agent, 'list')}
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        className={`rounded-md px-3 py-2 text-[10px] font-semibold ${
                          agent.status === 'Active'
                            ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                        onClick={() => toggleAgentStatus(agent.id)}
                      >
                        {agent.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredAgents.length === 0 && (
                <tr>
                  <td className="px-4 py-12 text-center text-sm text-slate-500" colSpan={7}>
                    No travel agents match this search or status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Showing {filteredAgents.length} of {agents.length} travel agents
        </div>
      </section>
    </div>
  )
}
