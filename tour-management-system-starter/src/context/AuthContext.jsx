import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('demoUser')) || null
    } catch {
      return null
    }
  })

  // Demo-only login. Replace this with your Spring Boot authentication API.
  const loginAs = (role, email = '') => {
    const normalizedEmail = email.trim().toLowerCase()
    let matchingAgent = null
    if (role === 'TRAVEL_ADMIN' && normalizedEmail) {
      try {
        const agents = JSON.parse(localStorage.getItem('tourEaseTravelAgents') || '[]')
        matchingAgent = Array.isArray(agents)
          ? agents.find((agent) => (
            agent
            && typeof agent.email === 'string'
            && agent.email.trim().toLowerCase() === normalizedEmail
          ))
          : null
      } catch (error) {
        console.error('Unable to match the travel-agent login to an assigned profile.', error)
      }
    }

    const demoUser = {
      name: matchingAgent?.name
        || (role === 'ADMIN' ? 'Super Admin' : role === 'TRAVEL_ADMIN' ? 'Travel Agent' : 'Customer'),
      role,
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      ...(matchingAgent ? { travelAgentId: matchingAgent.id } : {}),
    }
    sessionStorage.setItem('demoUser', JSON.stringify(demoUser))
    sessionStorage.setItem('accessToken', 'demo-token')
    sessionStorage.setItem('role', role)
    setUser(demoUser)
  }

  const logout = () => {
    sessionStorage.removeItem('demoUser')
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('role')
    setUser(null)
  }

  const updateUser = (updates) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser
      const updatedUser = { ...currentUser, ...updates }
      sessionStorage.setItem('demoUser', JSON.stringify(updatedUser))
      return updatedUser
    })
  }

  const value = useMemo(() => ({ user, loginAs, logout, updateUser, isAuthenticated: Boolean(user) }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}