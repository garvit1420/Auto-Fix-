import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../services/api/client'
import * as paymentsApi from '../services/api/payments'
import { useToast } from '../context/ToastContext'

export function usePayment(bookingId) {
  return useQuery({
    queryKey: ['payment', bookingId],
    queryFn: () => paymentsApi.fetchPayment(bookingId),
    enabled: Boolean(bookingId),
  })
}

export function usePaymentHistory() {
  return useQuery({ queryKey: ['payments', 'history'], queryFn: paymentsApi.fetchPaymentHistory })
}

export function usePayBooking() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: ({ bookingId, method }) => paymentsApi.payBooking(bookingId, method),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(['payment', variables.bookingId], data)
      push({
        title: 'Payment successful',
        message: `Invoice ${data.invoice.invoice_number} generated.`,
        tone: 'success',
      })
    },
    onError: (error) => {
      const detail = error?.response?.data?.method?.[0] || error?.response?.data?.[0] || 'Payment failed.'
      push({ title: 'Payment failed', message: detail, tone: 'error' })
    },
  })
}

export function useDownloadInvoice() {
  const { push } = useToast()
  return useMutation({
    mutationFn: async (bookingId) => {
      const response = await apiClient.get(`/payments/${bookingId}/invoice/`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice-${bookingId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    },
    onError: () => push({ title: 'Could not download invoice', tone: 'error' }),
  })
}
