import axios from 'axios'
import { store } from '../../store/store'
import { setAccessToken, logout } from '../../store/redux/authSlice'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
})

apiClient.interceptors.request.use((config) => {
  const { accessToken } = store.getState().auth
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

let refreshPromise = null

async function refreshAccessToken() {
  const { refreshToken } = store.getState().auth
  if (!refreshToken) throw new Error('No refresh token available')
  const { data } = await axios.post(`${apiClient.defaults.baseURL}/auth/token/refresh/`, {
    refresh: refreshToken,
  })
  store.dispatch(setAccessToken(data.access))
  return data.access
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error
    if (response?.status === 401 && !config._retry && store.getState().auth.refreshToken) {
      config._retry = true
      try {
        refreshPromise = refreshPromise || refreshAccessToken()
        const newToken = await refreshPromise
        refreshPromise = null
        config.headers.Authorization = `Bearer ${newToken}`
        return apiClient(config)
      } catch {
        refreshPromise = null
        store.dispatch(logout())
      }
    }
    return Promise.reject(error)
  },
)

export default apiClient
