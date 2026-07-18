import apiClient from './client'

export const fetchNearbyMechanics = ({ lat, lng, radius, serviceId }) =>
  apiClient
    .get('/mechanics/nearby/', { params: { lat, lng, radius, service_id: serviceId } })
    .then((r) => r.data)

export const fetchMechanicDetail = (id) => apiClient.get(`/mechanics/${id}/`).then((r) => r.data)
