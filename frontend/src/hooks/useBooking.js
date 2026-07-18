import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as bookingsApi from '../services/api/bookings'
import { useToast } from '../context/ToastContext'

export function useBookings() {
  return useQuery({ queryKey: ['bookings'], queryFn: bookingsApi.listBookings })
}

export function useIncomingBookings() {
  return useQuery({
    queryKey: ['bookings', 'incoming'],
    queryFn: bookingsApi.listIncomingBookings,
    refetchInterval: 10_000,
  })
}

export function useBooking(id) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.fetchBooking(id),
    enabled: Boolean(id),
    refetchInterval: 10_000,
  })
}

export function useBookingHistory(id) {
  return useQuery({
    queryKey: ['booking', id, 'history'],
    queryFn: () => bookingsApi.fetchBookingHistory(id),
    enabled: Boolean(id),
    refetchInterval: 10_000,
  })
}

function useInvalidateBookings() {
  const queryClient = useQueryClient()
  return (id) => {
    queryClient.invalidateQueries({ queryKey: ['bookings'] })
    if (id) {
      queryClient.invalidateQueries({ queryKey: ['booking', id] })
      queryClient.invalidateQueries({ queryKey: ['booking', id, 'history'] })
    }
  }
}

export function useCreateBooking() {
  const invalidate = useInvalidateBookings()
  const { push } = useToast()
  return useMutation({
    mutationFn: bookingsApi.createBooking,
    onSuccess: () => {
      invalidate()
      push({ title: 'Request sent', message: 'Nearby mechanics have been notified.', tone: 'success' })
    },
    onError: (error) => {
      const detail = Object.values(error?.response?.data ?? {})[0]?.[0] || 'Could not create the request.'
      push({ title: 'Request failed', message: detail, tone: 'error' })
    },
  })
}

function useBookingAction(mutationFn) {
  const invalidate = useInvalidateBookings()
  const { push } = useToast()
  return useMutation({
    mutationFn,
    onSuccess: (_data, variables) => invalidate(typeof variables === 'object' ? variables.id : variables),
    onError: (error) => {
      const detail = error?.response?.data?.[0] || error?.response?.data?.detail || 'Action failed.'
      push({ title: 'Action failed', message: detail, tone: 'error' })
    },
  })
}

export function useAcceptBooking() {
  return useBookingAction((id) => bookingsApi.acceptBooking(id))
}

export function useRejectBooking() {
  return useBookingAction((id) => bookingsApi.rejectBooking(id))
}

export function useAdvanceBooking() {
  return useBookingAction(({ id, step }) => bookingsApi.advanceBooking(id, step))
}

export function useCancelBooking() {
  return useBookingAction(({ id, reason }) => bookingsApi.cancelBooking(id, reason))
}
