import apiClient from './client'

export const listBookings = () => apiClient.get('/bookings/').then((r) => r.data.results ?? r.data)

export const listIncomingBookings = () => apiClient.get('/bookings/incoming/').then((r) => r.data)

export const fetchBooking = (id) => apiClient.get(`/bookings/${id}/`).then((r) => r.data)

export const fetchBookingHistory = (id) => apiClient.get(`/bookings/${id}/history/`).then((r) => r.data)

export const createBooking = (payload) => apiClient.post('/bookings/', payload).then((r) => r.data)

export const acceptBooking = (id) => apiClient.post(`/bookings/${id}/accept/`).then((r) => r.data)

export const rejectBooking = (id) => apiClient.post(`/bookings/${id}/reject/`).then((r) => r.data)

export const advanceBooking = (id, step) => apiClient.post(`/bookings/${id}/${step}/`).then((r) => r.data)

export const cancelBooking = (id, reason) =>
  apiClient.post(`/bookings/${id}/cancel/`, { reason }).then((r) => r.data)
