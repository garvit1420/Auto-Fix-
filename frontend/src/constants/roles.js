export const ROLES = Object.freeze({
  CUSTOMER: 'CUSTOMER',
  MECHANIC: 'MECHANIC',
  ADMIN: 'ADMIN',
})

export const ROLE_HOME_ROUTE = Object.freeze({
  [ROLES.CUSTOMER]: '/customer/home',
  [ROLES.MECHANIC]: '/mechanic/dashboard',
  [ROLES.ADMIN]: '/admin/',
})
