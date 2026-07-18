import apiClient from './client'

export const fetchCustomerProfile = () => apiClient.get('/users/profile/').then((r) => r.data)

export const updateCustomerProfile = (payload) =>
  apiClient.patch('/users/profile/', payload).then((r) => r.data)

export const fetchMechanicProfile = () => apiClient.get('/mechanics/profile/').then((r) => r.data)

export const updateMechanicProfile = (payload) =>
  apiClient.patch('/mechanics/profile/', payload).then((r) => r.data)

export const uploadMechanicDocument = ({ docType, file }) => {
  const form = new FormData()
  form.append('doc_type', docType)
  form.append('file', file)
  return apiClient.post('/mechanics/documents/', form).then((r) => r.data)
}

export const deleteMechanicDocument = (id) => apiClient.delete(`/mechanics/documents/${id}/`)
