import { useQuery } from '@tanstack/react-query'
import * as servicesApi from '../services/api/services'

export function useServiceCatalog() {
  return useQuery({ queryKey: ['services'], queryFn: servicesApi.listServices, staleTime: 5 * 60_000 })
}
