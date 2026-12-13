const TRAVEL_ADMIN_PACKAGES_KEY = 'travelAdminPackages'

function notifyTravelAdminDataChanged() {
  window.dispatchEvent(new Event('travel-admin-data-changed'))
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function getCurrentTravelAgentEmail() {
  const user = JSON.parse(sessionStorage.getItem('demoUser') || 'null')
  return normalizeEmail(user?.email)
}

export function getAllTravelAdminPackages() {
  const storedPackages = localStorage.getItem(TRAVEL_ADMIN_PACKAGES_KEY)
  if (storedPackages === null) return []

  const packages = JSON.parse(storedPackages)
  if (!Array.isArray(packages)) {
    throw new Error('Saved travel packages are not in a valid format.')
  }

  return packages
}

export function getTravelAdminPackages(agentEmail = getCurrentTravelAgentEmail()) {
  const assignedEmail = normalizeEmail(agentEmail)
  if (!assignedEmail) return []

  return getAllTravelAdminPackages().filter(
    (item) => normalizeEmail(item.assignedAgentEmail) === assignedEmail,
  )
}

export function createTravelAdminPackage(packageData) {
  const packages = getAllTravelAdminPackages()
  const newPackage = { ...packageData, id: Date.now() }

  localStorage.setItem(
    TRAVEL_ADMIN_PACKAGES_KEY,
    JSON.stringify([...packages, newPackage]),
  )
  notifyTravelAdminDataChanged()

  return newPackage
}

export function assignTravelAdminPackage(packageId, agentEmail) {
  const packages = getAllTravelAdminPackages()
  const packageExists = packages.some((item) => item.id === packageId)
  if (!packageExists) {
    throw new Error('The selected package could not be found.')
  }

  const assignedAgentEmail = normalizeEmail(agentEmail)
  const updatedPackages = packages.map((item) =>
    item.id === packageId ? { ...item, assignedAgentEmail } : item,
  )

  localStorage.setItem(
    TRAVEL_ADMIN_PACKAGES_KEY,
    JSON.stringify(updatedPackages),
  )
  notifyTravelAdminDataChanged()

  return updatedPackages
}

export function updateTravelAdminPackageImage(packageId, imageUrl) {
  const packages = getAllTravelAdminPackages()
  const packageExists = packages.some((item) => item.id === packageId)
  if (!packageExists) {
    throw new Error('The selected package could not be found.')
  }

  const updatedPackages = packages.map((item) =>
    item.id === packageId ? { ...item, imageUrl } : item,
  )

  localStorage.setItem(
    TRAVEL_ADMIN_PACKAGES_KEY,
    JSON.stringify(updatedPackages),
  )
  notifyTravelAdminDataChanged()

  return updatedPackages
}
