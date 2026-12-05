import { api } from './client'

// The API calls the faculty admin role "admin"; the website keeps the /faculty path.
export const ROLE_HOME = {
  student: '/student',
  coordinator: '/coordinator',
  admin: '/faculty',
}

export const roleHome = (role) => ROLE_HOME[role] ?? '/login'

export const loginUser = (email, password) =>
  api('/auth/login', { method: 'POST', body: { email, password } })

export const fetchCurrentUser = () => api('/auth/me')

export const logoutUser = () => api('/auth/logout', { method: 'POST' })

export const fetchConfig = () => api('/config')
