import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as reviewsApi from '../services/api/reviews'
import { useToast } from '../context/ToastContext'

export function useBookingReviews(bookingId) {
  return useQuery({
    queryKey: ['booking', bookingId, 'reviews'],
    queryFn: () => reviewsApi.fetchBookingReviews(bookingId),
    enabled: Boolean(bookingId),
  })
}

export function useSubmitReview(bookingId) {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: (payload) => reviewsApi.submitReview(bookingId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking', bookingId, 'reviews'] })
      push({ title: 'Review submitted', tone: 'success' })
    },
    onError: (error) => {
      const detail = error?.response?.data?.[0] || 'Could not submit review.'
      push({ title: 'Review failed', message: detail, tone: 'error' })
    },
  })
}
