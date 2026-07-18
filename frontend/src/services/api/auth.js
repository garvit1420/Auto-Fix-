import apiClient from './client'

export const login = (payload) => apiClient.post('/auth/login/', payload).then((r) => r.data)

export const registerCustomer = (payload) =>
  apiClient.post('/auth/register/customer/', payload).then((r) => r.data)

export const registerMechanic = (payload) =>
  apiClient.post('/auth/register/mechanic/', payload).then((r) => r.data)

export const requestPasswordReset = (email) =>
  apiClient.post('/auth/password-reset/request/', { email }).then((r) => r.data)

export const confirmPasswordReset = (payload) =>
  apiClient.post('/auth/password-reset/confirm/', payload).then((r) => r.data)

export const fetchMe = () => apiClient.get('/auth/me/').then((r) => r.data)

export const logoutRequest = (refresh) => apiClient.post('/auth/logout/', { refresh })
