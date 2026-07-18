import apiClient from './client'

export const fetchPayment = (bookingId) =>
  apiClient
    .get(`/payments/${bookingId}/`)
    .then((r) => r.data)
    .catch((error) => {
      if (error.response?.status === 404) return null
      throw error
    })

export const payBooking = (bookingId, method) =>
  apiClient.post(`/payments/${bookingId}/pay/`, { method }).then((r) => r.data)

export const fetchPaymentHistory = () => apiClient.get('/payments/history/').then((r) => r.data.results ?? r.data)
