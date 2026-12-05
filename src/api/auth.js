import { api } from './client'

export const ROLE_HOME = {
  student: '/student',
  coordinator: '/coordinator',
  admin: '/faculty',
}

export const roleHome = (role) => ROLE_HOME[role] ?? '/login'

export const loginUser = (email, password) =>
  api('/auth/login', { method: 'POST', body: { email, password } })

export const signupUser = (name, email, password) =>
  api('/auth/signup', { method: 'POST', body: { name, email, password } })
export const fetchCurrentUser = () => api('/auth/me')

export const logoutUser = () => api('/auth/logout', { method: 'POST' })

export const fetchConfig = () => api('/config')
