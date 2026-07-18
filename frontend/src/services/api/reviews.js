import apiClient from './client'

export const fetchBookingReviews = (bookingId) =>
  apiClient.get(`/bookings/${bookingId}/review/`).then((r) => r.data)

export const submitReview = (bookingId, payload) =>
  apiClient.post(`/bookings/${bookingId}/review/`, payload).then((r) => r.data)
