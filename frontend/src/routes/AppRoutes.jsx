import { Routes, Route } from 'react-router-dom'
import { ROLES } from '../constants/roles'

import AuthLayout from '../layouts/AuthLayout'
import CustomerLayout from '../layouts/CustomerLayout'
import MechanicLayout from '../layouts/MechanicLayout'

import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'

import CustomerHomePage from '../pages/customer/HomePage'
import VehiclesPage from '../pages/customer/VehiclesPage'
import BookingsPage from '../pages/customer/BookingsPage'
import BookingTrackingPage from '../pages/customer/BookingTrackingPage'
import CustomerProfilePage from '../pages/customer/ProfilePage'

import MechanicDashboardPage from '../pages/mechanic/DashboardPage'
import MechanicJobPage from '../pages/mechanic/JobPage'
import MechanicHistoryPage from '../pages/mechanic/HistoryPage'
import MechanicEarningsPage from '../pages/mechanic/EarningsPage'
import MechanicProfilePage from '../pages/mechanic/ProfilePage'

import ProtectedRoute from './ProtectedRoute'
import RoleHomeRedirect from './RoleHomeRedirect'
import NotFoundPage from '../pages/NotFoundPage'
import UnauthorizedPage from '../pages/UnauthorizedPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RoleHomeRedirect />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:uid/:token" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={[ROLES.CUSTOMER]} />}>
        <Route element={<CustomerLayout />}>
          <Route path="/customer/home" element={<CustomerHomePage />} />
          <Route path="/customer/vehicles" element={<VehiclesPage />} />
          <Route path="/customer/bookings" element={<BookingsPage />} />
          <Route path="/customer/bookings/:id" element={<BookingTrackingPage />} />
          <Route path="/customer/profile" element={<CustomerProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={[ROLES.MECHANIC]} />}>
        <Route element={<MechanicLayout />}>
          <Route path="/mechanic/dashboard" element={<MechanicDashboardPage />} />
          <Route path="/mechanic/jobs/:id" element={<MechanicJobPage />} />
          <Route path="/mechanic/history" element={<MechanicHistoryPage />} />
          <Route path="/mechanic/earnings" element={<MechanicEarningsPage />} />
          <Route path="/mechanic/profile" element={<MechanicProfilePage />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
