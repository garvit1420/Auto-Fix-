import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as profileApi from '../services/api/profile'
import { useToast } from '../context/ToastContext'

const CUSTOMER_PROFILE_KEY = ['customer-profile']
const MECHANIC_PROFILE_KEY = ['mechanic-profile']

export function useCustomerProfile() {
  return useQuery({ queryKey: CUSTOMER_PROFILE_KEY, queryFn: profileApi.fetchCustomerProfile })
}

export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: profileApi.updateCustomerProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(CUSTOMER_PROFILE_KEY, data)
      push({ title: 'Profile updated', tone: 'success' })
    },
    onError: () => push({ title: 'Update failed', tone: 'error' }),
  })
}

export function useMechanicProfile() {
  return useQuery({ queryKey: MECHANIC_PROFILE_KEY, queryFn: profileApi.fetchMechanicProfile })
}

export function useUpdateMechanicProfile() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: profileApi.updateMechanicProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(MECHANIC_PROFILE_KEY, data)
      push({ title: 'Profile updated', tone: 'success' })
    },
    onError: (error) => {
      const detail = Object.values(error?.response?.data ?? {})[0]?.[0] || 'Could not update profile.'
      push({ title: 'Update failed', message: detail, tone: 'error' })
    },
  })
}

export function useUploadMechanicDocument() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: profileApi.uploadMechanicDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MECHANIC_PROFILE_KEY })
      push({ title: 'Document uploaded', message: 'Pending admin verification.', tone: 'success' })
    },
    onError: () => push({ title: 'Upload failed', tone: 'error' }),
  })
}
