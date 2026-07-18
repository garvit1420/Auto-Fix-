import apiClient from './client'

export const fetchEarnings = (period) =>
  apiClient.get('/mechanics/earnings/', { params: { period } }).then((r) => r.data)
