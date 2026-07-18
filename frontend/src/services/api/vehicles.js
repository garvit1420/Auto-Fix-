import apiClient from './client'

export const listVehicles = () => apiClient.get('/users/vehicles/').then((r) => r.data.results ?? r.data)

export const createVehicle = (payload) => apiClient.post('/users/vehicles/', payload).then((r) => r.data)

export const updateVehicle = ({ id, ...payload }) =>
  apiClient.patch(`/users/vehicles/${id}/`, payload).then((r) => r.data)

export const deleteVehicle = (id) => apiClient.delete(`/users/vehicles/${id}/`)
