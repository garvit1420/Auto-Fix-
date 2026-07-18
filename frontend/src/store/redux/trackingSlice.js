import { createSlice } from '@reduxjs/toolkit'

const trackingSlice = createSlice({
  name: 'tracking',
  initialState: {
    activeBookingId: null,
    status: null,
    mechanicLocation: null, // { lat, lng, recordedAt }
    wsStatus: 'idle', // idle | connecting | open | closed
  },
  reducers: {
    setActiveBooking(state, action) {
      state.activeBookingId = action.payload
      state.mechanicLocation = null
    },
    setBookingStatus(state, action) {
      state.status = action.payload
    },
    updateMechanicLocation(state, action) {
      state.mechanicLocation = action.payload
    },
    setWsStatus(state, action) {
      state.wsStatus = action.payload
    },
    clearTracking(state) {
      state.activeBookingId = null
      state.status = null
      state.mechanicLocation = null
      state.wsStatus = 'idle'
    },
  },
})

export const { setActiveBooking, setBookingStatus, updateMechanicLocation, setWsStatus, clearTracking } =
  trackingSlice.actions
export default trackingSlice.reducer
