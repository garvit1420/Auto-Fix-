import { useQuery } from '@tanstack/react-query'
import { fetchEarnings } from '../services/api/earnings'

export function useEarnings(period) {
  return useQuery({ queryKey: ['earnings', period], queryFn: () => fetchEarnings(period) })
}
