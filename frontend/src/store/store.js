import { configureStore } from '@reduxjs/toolkit'
import authReducer from './redux/authSlice'
import trackingReducer from './redux/trackingSlice'
import uiReducer from './redux/uiSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tracking: trackingReducer,
    ui: uiReducer,
  },
})
