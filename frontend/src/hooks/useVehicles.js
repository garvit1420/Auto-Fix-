import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as vehiclesApi from '../services/api/vehicles'
import { useToast } from '../context/ToastContext'

const VEHICLES_KEY = ['vehicles']

export function useVehicles() {
  return useQuery({ queryKey: VEHICLES_KEY, queryFn: vehiclesApi.listVehicles })
}

function useInvalidateVehicles() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: VEHICLES_KEY })
}

export function useCreateVehicle() {
  const invalidate = useInvalidateVehicles()
  const { push } = useToast()
  return useMutation({
    mutationFn: vehiclesApi.createVehicle,
    onSuccess: () => {
      invalidate()
      push({ title: 'Vehicle added', tone: 'success' })
    },
    onError: (error) => {
      const detail = Object.values(error?.response?.data ?? {})[0]?.[0] || 'Could not add vehicle.'
      push({ title: 'Failed to add vehicle', message: detail, tone: 'error' })
    },
  })
}

export function useUpdateVehicle() {
  const invalidate = useInvalidateVehicles()
  const { push } = useToast()
  return useMutation({
    mutationFn: vehiclesApi.updateVehicle,
    onSuccess: invalidate,
    onError: () => push({ title: 'Update failed', tone: 'error' }),
  })
}

export function useDeleteVehicle() {
  const invalidate = useInvalidateVehicles()
  const { push } = useToast()
  return useMutation({
    mutationFn: vehiclesApi.deleteVehicle,
    onSuccess: () => {
      invalidate()
      push({ title: 'Vehicle removed', tone: 'success' })
    },
  })
}
