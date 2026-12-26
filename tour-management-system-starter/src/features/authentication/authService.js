const REGISTERED_USERS_KEY = 'registeredUsers'

function getRegisteredUsers() {
  
  const savedUsers = sessionStorage.getItem(REGISTERED_USERS_KEY)
  if (!savedUsers) return {}

  try {
    const users = JSON.parse(savedUsers)
    if (!users || typeof users !== 'object' || Array.isArray(users)) {
      console.log('Email value:', email)
console.log('Email type:', typeof email)
      throw new Error('Temporary account data is invalid. Clear this site’s session data and try again.')
    }
    return users
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Temporary account data could not be read. Clear this site’s session data and try again.')
    }
    throw error
  }
}

function register({ name, email, address, phone }) {
  const normalizedEmail = email.trim().toLowerCase()
  const users = getRegisteredUsers()

  if (users[normalizedEmail]) {
    throw new Error('An account with this email already exists in this browser session. Please sign in instead.')
  }

  const user = {
    name: name.trim(),
    email: normalizedEmail,
    address: address.trim(),
    phone: phone.trim(),
  }

  users[normalizedEmail] = user
  sessionStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
  return user
}

function getRegisteredUser(email) {
  if (typeof email !== 'string') {
    console.error('Expected email string, received:', email)
    throw new Error('Invalid email format. Please try again.')
  }

  const normalizedEmail = email.trim().toLowerCase()

  if (!normalizedEmail) return null

  return getRegisteredUsers()[normalizedEmail] || null
}

const authService = { register, getRegisteredUser }

export default authService
