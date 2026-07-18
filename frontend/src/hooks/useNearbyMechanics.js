import { useQuery } from '@tanstack/react-query'
import { fetchNearbyMechanics } from '../services/api/mechanics'

export function useNearbyMechanics({ lat, lng, radius, serviceId }) {
  return useQuery({
    queryKey: ['nearby-mechanics', lat, lng, radius, serviceId],
    queryFn: () => fetchNearbyMechanics({ lat, lng, radius, serviceId }),
    enabled: lat != null && lng != null,
    refetchInterval: 15_000,
  })
}
