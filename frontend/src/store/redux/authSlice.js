import { createSlice } from '@reduxjs/toolkit'

const ACCESS_KEY = 'autofix-access-token'
const REFRESH_KEY = 'autofix-refresh-token'
const USER_KEY = 'autofix-user'

function readInitialState() {
  try {
    const accessToken = localStorage.getItem(ACCESS_KEY)
    const refreshToken = localStorage.getItem(REFRESH_KEY)
    const rawUser = localStorage.getItem(USER_KEY)
    const user = rawUser ? JSON.parse(rawUser) : null
    return { user, accessToken, refreshToken, isAuthenticated: Boolean(accessToken && user) }
  } catch {
    return { user: null, accessToken: null, refreshToken: null, isAuthenticated: false }
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: readInitialState(),
  reducers: {
    setCredentials(state, action) {
      const { user, accessToken, refreshToken } = action.payload
      state.user = user
      state.accessToken = accessToken
      state.refreshToken = refreshToken
      state.isAuthenticated = true
      localStorage.setItem(ACCESS_KEY, accessToken)
      if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    },
    setAccessToken(state, action) {
      state.accessToken = action.payload
      localStorage.setItem(ACCESS_KEY, action.payload)
    },
    updateUser(state, action) {
      state.user = { ...state.user, ...action.payload }
      localStorage.setItem(USER_KEY, JSON.stringify(state.user))
    },
    logout(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.isAuthenticated = false
      localStorage.removeItem(ACCESS_KEY)
      localStorage.removeItem(REFRESH_KEY)
      localStorage.removeItem(USER_KEY)
    },
  },
})

export const { setCredentials, setAccessToken, updateUser, logout } = authSlice.actions
export default authSlice.reducer
