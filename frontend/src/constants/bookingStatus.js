export const BOOKING_STATUS = Object.freeze({
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  ON_THE_WAY: 'ON_THE_WAY',
  ARRIVED: 'ARRIVED',
  STARTED: 'STARTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
})

export const BOOKING_STATUS_LABEL = Object.freeze({
  [BOOKING_STATUS.PENDING]: 'Pending',
  [BOOKING_STATUS.ACCEPTED]: 'Accepted',
  [BOOKING_STATUS.ON_THE_WAY]: 'Mechanic on the way',
  [BOOKING_STATUS.ARRIVED]: 'Mechanic arrived',
  [BOOKING_STATUS.STARTED]: 'Service in progress',
  [BOOKING_STATUS.COMPLETED]: 'Completed',
  [BOOKING_STATUS.CANCELLED]: 'Cancelled',
})

// Drives StatusBadge color via the --color-status-* theme tokens
export const BOOKING_STATUS_TONE = Object.freeze({
  [BOOKING_STATUS.PENDING]: 'pending',
  [BOOKING_STATUS.ACCEPTED]: 'active',
  [BOOKING_STATUS.ON_THE_WAY]: 'active',
  [BOOKING_STATUS.ARRIVED]: 'active',
  [BOOKING_STATUS.STARTED]: 'active',
  [BOOKING_STATUS.COMPLETED]: 'done',
  [BOOKING_STATUS.CANCELLED]: 'cancelled',
})
