import apiClient from './client'

export const listServices = () => apiClient.get('/services/').then((r) => r.data)
